"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

interface RecentBooking {
  id: string;
  customerName: string;
  tourTitle: string;
  date: string;
  guests: number;
  status: "confirmed" | "pending" | "cancelled";
}

interface RecentBookingsProps {
  bookings: RecentBooking[];
  title: string;
  viewAllLabel: string;
  noneLabel: string;
  locale: string;
}

const statusStyle = {
  confirmed: "bg-emerald-950/60 text-emerald-300 border border-emerald-800/40",
  pending: "bg-amber-950/60 text-amber-300 border border-amber-800/40",
  cancelled: "bg-red-950/60 text-red-300 border border-red-800/40",
};

export function RecentBookings({
  bookings,
  title,
  viewAllLabel,
  noneLabel,
  locale,
}: RecentBookingsProps) {
  const t = useTranslations("operator.table");

  return (
    <div className="bg-secondary border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-sm uppercase tracking-widest">
          {title}
        </h3>
        <Link
          href={`/${locale}/operator/bookings`}
          className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors uppercase tracking-wider"
        >
          {viewAllLabel} <ArrowRight size={12} />
        </Link>
      </div>

      {bookings.length === 0 ? (
        <p className="text-muted-foreground text-sm">{noneLabel}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="pb-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("customer")}
                </th>
                <th className="pb-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("tour")}
                </th>
                <th className="pb-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("date")}
                </th>
                <th className="pb-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("guests")}
                </th>
                <th className="pb-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("status")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-background/40 transition-colors">
                  <td className="py-3 text-foreground font-medium">{b.customerName}</td>
                  <td className="py-3 text-muted-foreground">{b.tourTitle}</td>
                  <td className="py-3 text-muted-foreground">{b.date}</td>
                  <td className="py-3 text-muted-foreground">{b.guests}</td>
                  <td className="py-3">
                    <span
                      className={`inline-block px-2 py-0.5 text-xs font-medium capitalize ${statusStyle[b.status]}`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
