import { NextRequest, NextResponse } from "next/server";
import { createBooking, BokunApiError, isValidFutureDate } from "@/lib/bokun";
import { getTourBySlug } from "@/config/client.config";
import { createAdminClient } from "@/lib/supabase/server";
import type { BookingRequest } from "@/types/tour";

/**
 * POST /api/bokun/bookings
 *
 * Body: BookingRequest
 * Creates a booking in Bókun and persists it to Supabase.
 * Returns BookingConfirmation.
 */
export async function POST(request: NextRequest) {
  let body: BookingRequest;
  try {
    body = (await request.json()) as BookingRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Destructure required fields.
  // bokunProductId is renamed with underscore: checked for presence only —
  // the actual booking always uses tour.bokunProductId from server config (SECURITY).
  const {
    tourSlug,
    bokunProductId: _clientProductId,
    date,
    timeSlot,
    bokunSessionId,
    guests,
    customerName,
    customerEmail,
  } = body;

  if (!tourSlug || !_clientProductId || !date || !timeSlot || !bokunSessionId || !guests || !customerName || !customerEmail) {
    return NextResponse.json(
      { error: "Missing required booking fields." },
      { status: 400 }
    );
  }

  // Validate date: real calendar date, not in the past
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isValidFutureDate(date)) {
    return NextResponse.json(
      { error: "Invalid or past date. Use YYYY-MM-DD and a future date." },
      { status: 400 }
    );
  }

  // Basic email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
  }

  // Resolve tour FIRST — we need maxGuests and the authoritative bokunProductId
  const tour = getTourBySlug(tourSlug);
  if (!tour) {
    return NextResponse.json({ error: "Tour not found." }, { status: 404 });
  }

  // Validate guest count against the tour's actual capacity
  if (guests < 1 || guests > tour.maxGuests) {
    return NextResponse.json(
      { error: `Guest count must be between 1 and ${tour.maxGuests} for this tour.` },
      { status: 400 }
    );
  }

  const totalPrice = tour.pricePerPerson * guests;

  try {
    // 1. Create booking in Bókun
    // SECURITY: Override client-supplied bokunProductId with the server-side config value.
    // Also inject the correct participant band from config (never trust the client for these).
    const secureBookingParams: BookingRequest = {
      ...body,
      bokunProductId: tour.bokunProductId,
      bokunParticipantBand: tour.bokunParticipantBand ?? "DEFAULT",
    };
    const confirmation = await createBooking(secureBookingParams);
    confirmation.totalPrice = totalPrice;

    // 2. Persist to Supabase (best-effort — don't fail the booking if DB write fails)
    try {
      const supabase = createAdminClient();

      // Upsert customer
      const { data: customer } = await supabase
        .from("customers")
        .upsert(
          {
            email: customerEmail.toLowerCase(),
            name: customerName,
            phone: body.customerPhone || null,
            last_booking_at: new Date().toISOString(),
          },
          { onConflict: "email", ignoreDuplicates: false }
        )
        .select("id")
        .single();

      // Find tour row in DB (may not exist if migrations haven't run yet)
      const { data: tourRow } = await supabase
        .from("tours")
        .select("id")
        .eq("slug", tourSlug)
        .maybeSingle();

      // Insert booking
      await supabase.from("bookings").insert({
        bokun_booking_id: confirmation.bokunBookingId,
        tour_id: tourRow?.id ?? null,
        customer_name: customerName,
        customer_email: customerEmail.toLowerCase(),
        customer_phone: body.customerPhone || null,
        booking_date: date,
        time_slot: timeSlot,
        guests,
        total_price: totalPrice * 100, // store in cents
        source: "direct",
        status: "confirmed",
      });

      // Update customer aggregates
      if (customer?.id) {
        await supabase.rpc("increment_customer_stats", {
          p_customer_id: customer.id,
          p_amount: totalPrice * 100,
        });
      }
    } catch (dbErr) {
      // Non-fatal: log but don't block the booking response
      console.error("[bokun/bookings] Supabase write failed:", dbErr);
    }

    return NextResponse.json(confirmation, { status: 201 });
  } catch (err) {
    if (err instanceof BokunApiError) {
      const status = err.status >= 500 ? 502 : err.status;
      return NextResponse.json({ error: err.message }, { status });
    }
    console.error("[bokun/bookings]", err);
    return NextResponse.json(
      { error: "Booking failed. Please try again or contact us." },
      { status: 500 }
    );
  }
}
