"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { useTranslations } from "next-intl";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  totalBookings: number;
  lastBookingAt: string | null;
  totalSpent: number; // in cents
  bookingHistory?: {
    tourTitle: string;
    date: string;
    guests: number;
    status: string;
  }[];
}

interface CustomersTableProps {
  customers: Customer[];
}

export function CustomersTable({ customers }: CustomersTableProps) {
  const t = useTranslations("operator.table");
  const tc = useTranslations("operator.customersPage");

  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = search.trim()
    ? customers.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.email.toLowerCase().includes(search.toLowerCase())
      )
    : customers;

  return (
    <div className="bg-secondary border border-border">
      {/* Search */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <Search size={14} className="text-muted-foreground" />
        <input
          type="text"
          placeholder={tc("search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <span className="text-xs text-muted-foreground">
          {tc("count", { count: filtered.length })}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center text-muted-foreground text-sm">
          {search ? tc("noResults") : tc("noCustomers")}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left bg-background/20">
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("name")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("email")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("phone")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("bookings")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("lastBooking")}
                </th>
                <th className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {t("totalSpent")}
                </th>
                <th className="px-4 py-3 w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((c) => (
                <>
                  <tr
                    key={c.id}
                    className="hover:bg-background/40 transition-colors cursor-pointer"
                    onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                  >
                    <td className="px-4 py-3 text-foreground font-medium">{c.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.email}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.phone ?? "—"}</td>
                    <td className="px-4 py-3 text-primary font-medium">{c.totalBookings}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {c.lastBookingAt
                        ? new Date(c.lastBookingAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-foreground font-medium">
                      €{(c.totalSpent / 100).toFixed(0)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {expandedId === c.id ? (
                        <ChevronUp size={14} />
                      ) : (
                        <ChevronDown size={14} />
                      )}
                    </td>
                  </tr>
                  {expandedId === c.id && c.bookingHistory && c.bookingHistory.length > 0 && (
                    <tr key={`${c.id}-detail`} className="bg-background/30">
                      <td colSpan={7} className="px-4 py-4">
                        <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
                          {tc("bookingHistory")}
                        </div>
                        <div className="space-y-1">
                          {c.bookingHistory.map((bh, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-4 text-xs text-muted-foreground"
                            >
                              <span className="text-foreground">{bh.tourTitle}</span>
                              <span>{bh.date}</span>
                              <span>
                                {bh.guests} guest{bh.guests > 1 ? "s" : ""}
                              </span>
                              <span className="capitalize">{bh.status}</span>
                            </div>
                          ))}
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
