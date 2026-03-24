"use client";

import { useTranslations } from "next-intl";

interface Departure {
  date: string;
  tourTitle: string;
  booked: number;
  capacity: number;
  status: "full" | "almost" | "open";
}

interface UpcomingDeparturesProps {
  departures: Departure[];
  title: string;
  subtitle: string;
  noneLabel: string;
}

export function UpcomingDepartures({
  departures,
  title,
  subtitle,
  noneLabel,
}: UpcomingDeparturesProps) {
  const t = useTranslations("operator.table");

  const statusConfig = {
    full: {
      label: t("statusFull"),
      className: "bg-red-950/60 text-red-300 border border-red-800/40",
    },
    almost: {
      label: t("statusAlmostFull"),
      className: "bg-amber-950/60 text-amber-300 border border-amber-800/40",
    },
    open: {
      label: t("statusOpen"),
      className: "bg-emerald-950/60 text-emerald-300 border border-emerald-800/40",
    },
  };

  if (departures.length === 0) {
    return (
      <div className="bg-secondary border border-border p-6">
        <h3 className="font-display font-bold text-sm uppercase tracking-widest mb-4">
          {title}
        </h3>
        <p className="text-muted-foreground text-sm">{noneLabel}</p>
      </div>
    );
  }

  return (
    <div className="bg-secondary border border-border p-6">
      <h3 className="font-display font-bold text-sm uppercase tracking-widest mb-4">
        {title} ({subtitle})
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="pb-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                {t("date")}
              </th>
              <th className="pb-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                {t("tour")}
              </th>
              <th className="pb-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                {t("capacity")}
              </th>
              <th className="pb-3 text-xs uppercase tracking-widest text-muted-foreground font-medium">
                {t("status")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {departures.map((dep, i) => {
              const cfg = statusConfig[dep.status];
              const fillPct = Math.round((dep.booked / dep.capacity) * 100);
              return (
                <tr key={i} className="hover:bg-background/40 transition-colors">
                  <td className="py-3 text-foreground font-medium">{dep.date}</td>
                  <td className="py-3 text-foreground">{dep.tourTitle}</td>
                  <td className="py-3 text-muted-foreground">
                    {dep.booked}/{dep.capacity}
                    <span className="text-xs ml-2 text-muted-foreground/60">
                      ({fillPct}%)
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={`inline-block px-2 py-0.5 text-xs font-medium ${cfg.className}`}>
                      {cfg.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
