import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";

async function isAuthenticated(): Promise<boolean> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return true; // dev mode

  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return !!session;
}

/**
 * GET /api/dashboard/bookings?status=confirmed&limit=50
 * Returns filtered booking list.
 *
 * POST /api/dashboard/bookings
 * Manually create a booking (writes to Supabase).
 */
export async function GET(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const status = searchParams.get("status");
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "100", 10), 500);

  try {
    const supabase = createAdminClient();
    let query = supabase
      .from("bookings")
      .select("*")
      .order("booking_date", { ascending: false })
      .limit(limit);

    if (status && status !== "all") {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json({ bookings: data ?? [] });
  } catch (err) {
    console.error("[dashboard/bookings GET]", err);
    return NextResponse.json({ error: "Failed to load bookings." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const { customerName, customerEmail, tourSlug, bookingDate, timeSlot, guests } = body;

  if (!customerName || !customerEmail || !tourSlug || !bookingDate || !timeSlot || !guests) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .insert({
        customer_name: customerName,
        customer_email: String(customerEmail).toLowerCase(),
        tour_id: tourSlug,
        booking_date: bookingDate,
        time_slot: timeSlot,
        guests: Number(guests),
        total_price: 0,
        source: "manual",
        status: "confirmed",
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    console.error("[dashboard/bookings POST]", err);
    return NextResponse.json({ error: "Failed to create booking." }, { status: 500 });
  }
}
