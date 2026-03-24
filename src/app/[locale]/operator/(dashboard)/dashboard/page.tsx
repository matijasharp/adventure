import { getTranslations } from "next-intl/server";
import { createAdminClient } from "@/lib/supabase/server";
import { KpiCards } from "@/components/dashboard/KpiCards";
import { UpcomingDepartures } from "@/components/dashboard/UpcomingDepartures";
import { RecentBookings } from "@/components/dashboard/RecentBookings";
import { clientConfig } from "@/config/client.config";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "operator.overview" });

  const today = new Date().toISOString().slice(0, 10);
  const weekLater = new Date(Date.now() + 7 * 24 * 3600 * 1000)
    .toISOString()
    .slice(0, 10);
  const monthStart = today.slice(0, 7) + "-01";

  let kpiData = {
    bookingsToday: 0,
    bookingsWeek: 0,
    revenueToday: 0,
    revenueMonth: 0,
  };

  type BookingRow = {
    id: string;
    customer_name: string;
    tour_id: string | null;
    booking_date: string;
    time_slot: string;
    guests: number;
    total_price: number;
    source: string;
    status: string;
    created_at: string;
    customer_email: string;
    customer_phone: string | null;
  };

  let recentBookings: BookingRow[] = [];

  try {
    const supabase = createAdminClient();

    const { count: todayCount } = await supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("booking_date", today)
      .neq("status", "cancelled");

    const { count: weekCount } = await supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .gte("booking_date", today)
      .lte("booking_date", weekLater)
      .neq("status", "cancelled");

    const { data: todayRevData } = await supabase
      .from("bookings")
      .select("total_price")
      .eq("booking_date", today)
      .eq("status", "confirmed");

    const { data: monthRevData } = await supabase
      .from("bookings")
      .select("total_price")
      .gte("booking_date", monthStart)
      .eq("status", "confirmed");

    const { data: recentData } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);

    kpiData = {
      bookingsToday: todayCount ?? 0,
      bookingsWeek: weekCount ?? 0,
      revenueToday:
        (todayRevData ?? []).reduce(
          (s: number, r: { total_price?: number }) => s + (r.total_price ?? 0),
          0
        ) / 100,
      revenueMonth:
        (monthRevData ?? []).reduce(
          (s: number, r: { total_price?: number }) => s + (r.total_price ?? 0),
          0
        ) / 100,
    };

    recentBookings = (recentData ?? []) as BookingRow[];
  } catch {
    // Supabase not configured — show zeros
  }

  const toursT = await getTranslations({ locale, namespace: "tours" });
  const tourTitleKeys = ["pkg1_title", "pkg2_title", "pkg3_title"] as const;
  const tourMap = new Map(
    clientConfig.tours.map((tour, i) => [
      tour.slug,
      toursT(tourTitleKeys[i] ?? "pkg1_title"),
    ])
  );

  const upcomingDepartures = recentBookings
    .filter((b) => b.booking_date >= today && b.booking_date <= weekLater)
    .map((b) => {
      const cap =
        clientConfig.tours.find((t) => t.slug === b.tour_id)?.maxGuests ?? 6;
      const fill = b.guests;
      const pct = fill / cap;
      return {
        date: b.booking_date,
        tourTitle: tourMap.get(b.tour_id ?? "") ?? "Tour",
        booked: fill,
        capacity: cap,
        status: (pct >= 1
          ? "full"
          : pct >= 0.7
          ? "almost"
          : "open") as "full" | "almost" | "open",
      };
    });

  const formattedRecent = recentBookings.map((b) => ({
    id: b.id,
    customerName: b.customer_name,
    tourTitle: tourMap.get(b.tour_id ?? "") ?? "Tour",
    date: b.booking_date,
    guests: b.guests,
    status: b.status as "confirmed" | "pending" | "cancelled",
  }));

  const kpiLabels = {
    bookingsToday: t("bookingsToday"),
    bookingsWeek: t("bookingsWeek"),
    revenueToday: t("revenueToday"),
    revenueMonth: t("revenueMonth"),
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-bold text-2xl uppercase tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {new Date().toLocaleDateString(locale, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      <KpiCards data={kpiData} labels={kpiLabels} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <UpcomingDepartures
          departures={upcomingDepartures}
          title={t("upcomingTitle")}
          subtitle={t("upcomingSubtitle")}
          noneLabel={t("noDepartures")}
        />
        <RecentBookings
          bookings={formattedRecent}
          title={t("recentTitle")}
          viewAllLabel={t("viewAll")}
          noneLabel={t("noBookings")}
          locale={locale}
        />
      </div>
    </div>
  );
}
