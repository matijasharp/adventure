import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/bokun";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * POST /api/bokun/webhook
 *
 * Receives Bókun webhook events and updates Supabase accordingly.
 * Validates HMAC-SHA256 signature before processing.
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();

  // Validate signature only if BOKUN_WEBHOOK_SECRET is configured.
  // Bókun Push notifications don't include a signature header, so this is
  // skipped until Bókun adds signing support or a proxy adds it.
  if (process.env.BOKUN_WEBHOOK_SECRET) {
    const receivedSig = request.headers.get("X-Bokun-Signature") ?? "";
    if (!verifyWebhookSignature(rawBody, receivedSig)) {
      console.warn("[bokun/webhook] Invalid signature — request rejected.");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  } else {
    console.warn("[bokun/webhook] BOKUN_WEBHOOK_SECRET not set — skipping signature check.");
  }

  // Return 200 immediately, process asynchronously
  processWebhook(rawBody).catch((err) => {
    console.error("[bokun/webhook] Processing error:", err);
  });

  return NextResponse.json({ received: true }, { status: 200 });
}

type BokunWebhookPayload = {
  eventType?: string;
  type?: string;
  booking?: {
    id?: string | number;
    confirmationCode?: string;
    status?: string;
  };
  // Channel/source fields — may vary by Bókun version.
  // Check bokun_sync_log.payload after first OTA booking to verify exact field names.
  salesChannel?: string;
  channelTitle?: string;
  bookingSource?: string;
  agent?: { title?: string; id?: number };
};

/**
 * Extract booking source from Bókun webhook payload.
 * Maps OTA channel names to our bookings.source enum values.
 * Returns: "direct" | "getyourguide" | "viator" | "expedia" | "airbnb" | "klook" | "bokun"
 */
function extractSource(payload: BokunWebhookPayload): string {
  const raw = String(
    payload.salesChannel ??
    payload.channelTitle ??
    payload.bookingSource ??
    payload.agent?.title ??
    ""
  ).toLowerCase();

  if (raw.includes("getyourguide") || raw.includes("gyg")) return "getyourguide";
  if (raw.includes("viator")) return "viator";
  if (raw.includes("expedia")) return "expedia";
  if (raw.includes("airbnb")) return "airbnb";
  if (raw.includes("klook")) return "klook";
  if (raw === "" || raw === "direct") return "direct";
  return "bokun"; // known Bókun channel but not a recognised OTA
}

async function processWebhook(rawBody: string) {
  let payload: BokunWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as BokunWebhookPayload;
  } catch {
    console.error("[bokun/webhook] Failed to parse payload.");
    return;
  }

  const eventType = payload.eventType ?? payload.type ?? "unknown";
  const bokunBookingId = String(payload.booking?.id ?? "");
  const source = extractSource(payload);

  const supabase = createAdminClient();

  const ALLOWED_STATUSES = ["confirmed", "cancelled", "pending", "completed"] as const;
  type AllowedStatus = typeof ALLOWED_STATUSES[number];
  const isAllowedStatus = (s: string): s is AllowedStatus =>
    ALLOWED_STATUSES.includes(s as AllowedStatus);

  // Write to sync log
  await supabase.from("bokun_sync_log").insert({
    event_type: eventType,
    bokun_booking_id: bokunBookingId || null,
    payload,
    status: "processed",
  });

  if (!bokunBookingId) return;

  // Handle event types — include source on all status updates
  switch (eventType) {
    case "booking.confirmed":
      await supabase
        .from("bookings")
        .update({ status: "confirmed", source, updated_at: new Date().toISOString() })
        .eq("bokun_booking_id", bokunBookingId);
      break;

    case "booking.cancelled":
      await supabase
        .from("bookings")
        .update({ status: "cancelled", source, updated_at: new Date().toISOString() })
        .eq("bokun_booking_id", bokunBookingId);
      break;

    case "booking.updated": {
      const rawStatus = payload.booking?.status?.toLowerCase();
      if (rawStatus && isAllowedStatus(rawStatus)) {
        await supabase
          .from("bookings")
          .update({ status: rawStatus, source, updated_at: new Date().toISOString() })
          .eq("bokun_booking_id", bokunBookingId);
      } else if (rawStatus) {
        console.warn(`[bokun/webhook] Unrecognised status "${rawStatus}" — ignored.`);
      }
      break;
    }

    default:
      // Unknown event — already logged, nothing more to do
      break;
  }
}
