import { getTranslations } from "next-intl/server";
import { createAdminClient } from "@/lib/supabase/server";
import { BookingsTable } from "@/components/dashboard/BookingsTable";
import { clientConfig } from "@/config/client.config";

export default async function BookingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "operator.bookingsPage" });

  const toursT = await getTranslations({ locale, namespace: "tours" });
  const tourTitleKeys = ["pkg1_title", "pkg2_title", "pkg3_title"] as const;
  const tourMap = new Map<string, string>(
    clientConfig.tours.map((tour, i) => [
      tour.slug,
      toursT(tourTitleKeys[i] ?? "pkg1_title"),
    ])
  );

  type BookingRow = {
    id: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string | null;
    tour_id: string | null;
    booking_date: string;
    time_slot: string;
    guests: number;
    total_price: number;
    source: string;
    status: string;
    created_at: string;
  };

  let bookings: BookingRow[] = [];

  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("bookings")
      .select("*")
      .order("booking_date", { ascending: false })
      .limit(200);
    bookings = (data ?? []) as BookingRow[];
  } catch {
    // Supabase not configured
  }

  const formatted = bookings.map((b) => ({
    id: b.id,
    customerName: b.customer_name,
    customerEmail: b.customer_email,
    customerPhone: b.customer_phone,
    tourTitle: tourMap.get(b.tour_id ?? "") ?? "Tour",
    date: b.booking_date,
    timeSlot: b.time_slot,
    guests: b.guests,
    totalPrice: b.total_price,
    source: b.source,
    status: b.status as "confirmed" | "pending" | "cancelled",
    createdAt: b.created_at,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl uppercase tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{t("subtitle")}</p>
      </div>
      <BookingsTable bookings={formatted} />
    </div>
  );
}
