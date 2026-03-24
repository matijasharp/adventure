import { getTranslations } from "next-intl/server";
import { createAdminClient } from "@/lib/supabase/server";
import { BookingCalendar } from "@/components/dashboard/BookingCalendar";
import { clientConfig } from "@/config/client.config";

export default async function CalendarPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "operator.calendarPage" });

  type DayData = {
    date: string;
    departures: number;
    booked: number;
    capacity: number;
  };

  let calendarData: DayData[] = [];

  try {
    const supabase = createAdminClient();
    const today = new Date();
    const threeMonthsLater = new Date(
      today.getFullYear(),
      today.getMonth() + 3,
      0
    );

    const { data } = await supabase
      .from("bookings")
      .select("booking_date, guests, tour_id, time_slot")
      .gte("booking_date", today.toISOString().slice(0, 10))
      .lte("booking_date", threeMonthsLater.toISOString().slice(0, 10))
      .neq("status", "cancelled");

    const byDate = new Map<
      string,
      { departures: Set<string>; booked: number; capacity: number }
    >();

    for (const row of data ?? []) {
      const entry = byDate.get(row.booking_date) ?? {
        departures: new Set<string>(),
        booked: 0,
        capacity: 0,
      };

      entry.departures.add(row.time_slot);
      entry.booked += row.guests;

      const tourMaxGuests =
        clientConfig.tours.find((t) => t.slug === row.tour_id)?.maxGuests ?? 6;
      entry.capacity += tourMaxGuests;

      byDate.set(row.booking_date, entry);
    }

    calendarData = Array.from(byDate.entries()).map(([date, d]) => ({
      date,
      departures: d.departures.size,
      booked: d.booked,
      capacity: d.capacity,
    }));
  } catch {
    // Supabase not configured
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl uppercase tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{t("subtitle")}</p>
      </div>
      <BookingCalendar data={calendarData} locale={locale} />
    </div>
  );
}
