import { NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";

async function isAuthenticated(): Promise<boolean> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return true; // dev mode

  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return !!session;
}

/**
 * GET /api/dashboard/overview
 * Returns KPI aggregates for the operator dashboard.
 */
export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const weekLater = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const monthStart = today.slice(0, 7) + "-01";

  try {
    const supabase = createAdminClient();

    const [
      { count: bookingsToday },
      { count: bookingsWeek },
      { data: todayRev },
      { data: monthRev },
      { data: channelRows },
    ] = await Promise.all([
      supabase.from("bookings").select("*", { count: "exact", head: true }).eq("booking_date", today).neq("status", "cancelled"),
      supabase.from("bookings").select("*", { count: "exact", head: true }).gte("booking_date", today).lte("booking_date", weekLater).neq("status", "cancelled"),
      supabase.from("bookings").select("total_price").eq("booking_date", today).eq("status", "confirmed"),
      supabase.from("bookings").select("total_price").gte("booking_date", monthStart).eq("status", "confirmed"),
      supabase.from("bookings").select("source").neq("status", "cancelled"),
    ]);

    // Aggregate bookings by channel source
    const channelCounts: Record<string, number> = {};
    for (const row of channelRows ?? []) {
      const src = (row as { source?: string }).source ?? "direct";
      channelCounts[src] = (channelCounts[src] ?? 0) + 1;
    }
    const channelStats = Object.entries(channelCounts)
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({
      bookingsToday: bookingsToday ?? 0,
      bookingsWeek: bookingsWeek ?? 0,
      revenueToday: (todayRev ?? []).reduce((s: number, r: { total_price?: number }) => s + (r.total_price ?? 0), 0) / 100,
      revenueMonth: (monthRev ?? []).reduce((s: number, r: { total_price?: number }) => s + (r.total_price ?? 0), 0) / 100,
      channelStats,
    });
  } catch (err) {
    console.error("[dashboard/overview]", err);
    return NextResponse.json({ error: "Failed to load overview." }, { status: 500 });
  }
}
