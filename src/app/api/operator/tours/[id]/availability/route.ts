import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getAvailabilityRange } from "@/lib/bokun";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  // Fetch tour from Supabase to get the Bókun product ID
  const admin = createAdminClient();
  const { data: tour, error } = await admin
    .from("tours")
    .select("bokun_product_id, slug")
    .eq("id", id)
    .single();

  if (error || !tour) {
    return NextResponse.json({ error: "Tour not found" }, { status: 404 });
  }

  // We bypass Bókun logic globally for now
  /*
  const today = new Date().toISOString().slice(0, 10);
  const thirtyDaysLater = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().slice(0, 10);

  try {
    const availability = await getAvailabilityRange(tour.bokun_product_id, today, thirtyDaysLater);
    return NextResponse.json({ availability, bokunProductId: tour.bokun_product_id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch availability";
    return NextResponse.json({ error: message }, { status: 502 });
  }
  */

  // 1. Local-first Availability GET
  // Fetch from the local tour_availabilities table for future dates
  const todayDate = new Date().toISOString().slice(0, 10);
  const { data: slots, error: slotsError } = await admin
    .from("tour_availabilities")
    .select("id, date, time_slot, remaining_capacity, total_capacity")
    .eq("tour_id", id)
    .gte("date", todayDate)
    .order("date", { ascending: true })
    .order("time_slot", { ascending: true });

  if (slotsError) {
    return NextResponse.json({ error: slotsError.message }, { status: 500 });
  }

  // Group slots by date for the frontend:
  // type AvailabilityDay = { date: string; slots: { id: string, time: string, remainingCapacity: number, totalCapacity: number }[] }
  const availabilityMap = new Map<string, any>();
  for (const slot of (slots || [])) {
    if (!availabilityMap.has(slot.date)) {
      availabilityMap.set(slot.date, { date: slot.date, slots: [] });
    }
    availabilityMap.get(slot.date).slots.push({
      id: slot.id,
      time: slot.time_slot,
      remainingCapacity: slot.remaining_capacity,
      totalCapacity: slot.total_capacity
    });
  }

  return NextResponse.json({ availability: Array.from(availabilityMap.values()) });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { date, time, capacity } = body;
  if (!date || !time || !capacity || isNaN(Number(capacity))) {
    return NextResponse.json({ error: "Missing or invalid fields: date, time, capacity" }, { status: 400 });
  }

  const admin = createAdminClient();
  
  // Basic format validation
  const cap = Number(capacity);
  
  const { data, error } = await admin
    .from("tour_availabilities")
    .insert({
      tour_id: id,
      date: String(date),
      time_slot: String(time),
      total_capacity: cap,
      remaining_capacity: cap,
    })
    .select()
    .single();

  if (error) {
    // Check for unique conflict error roughly
    if (error.code === '23505') {
       return NextResponse.json({ error: "A slot for this date and time already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ slot: data }, { status: 201 });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const slotId = req.nextUrl.searchParams.get("slotId");
  if (!slotId) return NextResponse.json({ error: "slotId parameter is required" }, { status: 400 });

  const admin = createAdminClient();
  const { error } = await admin
    .from("tour_availabilities")
    .delete()
    .eq("id", slotId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  
  return NextResponse.json({ success: true });
}
