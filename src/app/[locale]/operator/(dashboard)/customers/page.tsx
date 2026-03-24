import { getTranslations } from "next-intl/server";
import { createAdminClient } from "@/lib/supabase/server";
import { CustomersTable } from "@/components/dashboard/CustomersTable";
import { clientConfig } from "@/config/client.config";

export default async function CustomersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "operator.customersPage" });

  const toursT = await getTranslations({ locale, namespace: "tours" });
  const tourTitleKeys = ["pkg1_title", "pkg2_title", "pkg3_title"] as const;
  const tourMap = new Map<string, string>(
    clientConfig.tours.map((tour, i) => [
      tour.slug,
      toursT(tourTitleKeys[i] ?? "pkg1_title"),
    ])
  );

  type CustomerRow = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    total_bookings: number;
    total_spent: number;
    last_booking_at: string | null;
  };

  type BookingRow = {
    customer_email: string;
    tour_id: string | null;
    booking_date: string;
    guests: number;
    status: string;
  };

  let customers: CustomerRow[] = [];
  let bookingsByEmail = new Map<string, BookingRow[]>();

  try {
    const supabase = createAdminClient();

    const { data: cData } = await supabase
      .from("customers")
      .select("*")
      .order("last_booking_at", { ascending: false })
      .limit(200);

    customers = (cData ?? []) as CustomerRow[];

    if (customers.length > 0) {
      const emails = customers.map((c) => c.email);
      const { data: bData } = await supabase
        .from("bookings")
        .select("customer_email, tour_id, booking_date, guests, status")
        .in("customer_email", emails)
        .order("booking_date", { ascending: false });

      for (const b of (bData ?? []) as BookingRow[]) {
        const list = bookingsByEmail.get(b.customer_email) ?? [];
        list.push(b);
        bookingsByEmail.set(b.customer_email, list);
      }
    }
  } catch {
    // Supabase not configured
  }

  const formatted = customers.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    totalBookings: c.total_bookings,
    lastBookingAt: c.last_booking_at,
    totalSpent: c.total_spent,
    bookingHistory: (bookingsByEmail.get(c.email) ?? []).map((b) => ({
      tourTitle: tourMap.get(b.tour_id ?? "") ?? "Tour",
      date: b.booking_date,
      guests: b.guests,
      status: b.status,
    })),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl uppercase tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{t("subtitle")}</p>
      </div>
      <CustomersTable customers={formatted} />
    </div>
  );
}
