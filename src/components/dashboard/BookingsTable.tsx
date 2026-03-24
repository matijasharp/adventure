"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Filter } from "lucide-react";
import { useTranslations } from "next-intl";

interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  tourTitle: string;
  date: string;
  timeSlot: string;
  guests: number;
  totalPrice: number;
  source: string;
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
}

interface BookingsTableProps {
  bookings: Booking[];
}

const statusStyle = {
  confirmed: "bg-emerald-950/60 text-emerald-300 border border-emerald-800/40",
  pending: "bg-amber-950/60 text-amber-300 border border-amber-800/40",
  cancelled: "bg-red-950/60 text-red-300 border border-red-800/40",
};

const sourceStyle: Record<string, string> = {
  direct: "text-foreground",
  bokun: "text-blue-400",
  getyourguide: "text-orange-400",
  viator: "text-green-400",
  expedia: "text-yellow-400",
  airbnb: "text-rose-400",
  klook: "text-red-400",
  manual: "text-muted-foreground",
};

const sourceLabel: Record<string, string> = {
  direct: "Direct",
  bokun: "Bókun",
  getyourguide: "GetYourGuide",
  viator: "Viator",
  expedia: "Expedia",
  airbnb: "Airbnb",
  klook: "Klook",
  manual: "Manual",
};

export function BookingsTable({ bookings }: BookingsTableProps) {
  const t = useTranslations("operator.table");
  const tb = useTranslations("operator.bookingsPage");

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const statusFilters = [
    { key: "all", label: t("statusAll") },
    { key: "confirmed", label: t("statusConfirmed") },
    { key: "pending", label: t("statusPending") },
    { key: "cancelled", label: t("statusCancelled") },
  ];

  const filtered =
    statusFilter === "all"
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  return (
    <div className="bg-secondary border border-border">
      {/* Filters */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <Filter size={14} className="text-muted-foreground" />
        <span className="text-xs uppercase tracking-widest text-muted-foreground">
          {t("statusFilter")}
        </span>
        {statusFilters.map((s) => (
          <button
            key={s.key}
            onClick={() => setStatusFilter(s.key)}
            className={`text-xs px-3 py-1 uppercase tracking-wider transition-colors ${
              statusFilter === s.key
                ? "bg-primary text-background font-bold"
                : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {s.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">
          {tb("count", { count: filtered.length })}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center text-muted-foreground text-sm">
          {tb("noFound")}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left bg-background/20">
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("customer")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("tour")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("date")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("time")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("guests")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("total")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("source")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("status")}
                </th>
                <th className="px-4 py-3 w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((b) => (
                <>
                  <tr
                    key={b.id}
                    className="hover:bg-background/40 transition-colors cursor-pointer"
                    onClick={() => setExpandedId(expandedId === b.id ? null : b.id)}
                  >
                    <td className="px-4 py-3 text-foreground font-medium">
                      {b.customerName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{b.tourTitle}</td>
                    <td className="px-4 py-3 text-muted-foreground">{b.date}</td>
                    <td className="px-4 py-3 text-muted-foreground">{b.timeSlot}</td>
                    <td className="px-4 py-3 text-muted-foreground">{b.guests}</td>
                    <td className="px-4 py-3 text-foreground font-medium">
                      €{(b.totalPrice / 100).toFixed(0)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium capitalize ${
                          sourceStyle[b.source] ?? "text-muted-foreground"
                        }`}
                      >
                        {b.source}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 text-xs font-medium capitalize ${statusStyle[b.status]}`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {expandedId === b.id ? (
                        <ChevronUp size={14} />
                      ) : (
                        <ChevronDown size={14} />
                      )}
                    </td>
                  </tr>
                  {expandedId === b.id && (
                    <tr key={`${b.id}-detail`} className="bg-background/30">
                      <td colSpan={9} className="px-4 py-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                              {t("email")}
                            </div>
                            <div className="text-foreground">{b.customerEmail}</div>
                          </div>
                          <div>
                            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                              {t("phone")}
                            </div>
                            <div className="text-foreground">
                              {b.customerPhone ?? "—"}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                              {t("bookedOn")}
                            </div>
                            <div className="text-foreground">
                              {new Date(b.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                              {t("bookingId")}
                            </div>
                            <div className="text-muted-foreground font-mono text-xs">
                              {b.id.slice(0, 8)}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
