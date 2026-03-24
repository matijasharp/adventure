import { NextRequest, NextResponse } from "next/server";
import { getAvailability, BokunApiError, isValidFutureDate } from "@/lib/bokun";
import { getTourBySlug } from "@/config/client.config";

/**
 * GET /api/bokun/availability?tourId={slug}&date={YYYY-MM-DD}
 *
 * Returns available time slots for a given tour and date.
 * Bókun credentials are read from server-side env vars only.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tourId = searchParams.get("tourId");
  const date = searchParams.get("date");

  if (!tourId || !date) {
    return NextResponse.json(
      { error: "Missing required params: tourId, date" },
      { status: 400 }
    );
  }

  // Validate date: correct format, real calendar date, not in the past
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isValidFutureDate(date)) {
    return NextResponse.json(
      { error: "Invalid or past date. Use YYYY-MM-DD and a future date." },
      { status: 400 }
    );
  }

  const tour = getTourBySlug(tourId);
  if (!tour) {
    return NextResponse.json({ error: "Tour not found." }, { status: 404 });
  }

  try {
    const slots = await getAvailability(tour.bokunProductId, date);
    return NextResponse.json({ slots });
  } catch (err) {
    if (err instanceof BokunApiError) {
      const status = err.status >= 500 ? 502 : err.status;
      return NextResponse.json({ error: err.message }, { status });
    }
    console.error("[bokun/availability]", err);
    return NextResponse.json(
      { error: "Failed to load availability." },
      { status: 500 }
    );
  }
}
