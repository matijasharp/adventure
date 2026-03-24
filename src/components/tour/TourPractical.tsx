"use client";

import { MapPin, RefreshCcw, Thermometer, Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import type { TourConfig } from "@/config/client.config";
import { clientConfig } from "@/config/client.config";

interface TourPracticalProps {
  tour: TourConfig
  cancellationPolicy: string
  meetingInstructions: string
}

export function TourPractical({ tour, cancellationPolicy, meetingInstructions }: TourPracticalProps) {
  const t = useTranslations("tourDetail");

  const items = [
    {
      icon: <MapPin size={20} className="text-primary" />,
      title: t("meetingPoint"),
      content: (
        <div>
          <p className="text-sm text-foreground/80 mb-1">{clientConfig.address}</p>
          <p className="text-sm text-muted-foreground">{meetingInstructions}</p>
        </div>
      ),
    },
    {
      icon: <Clock size={20} className="text-primary" />,
      title: t("duration"),
      content: (
        <p className="text-sm text-foreground/80">
          {tour.durationHours} {t("hours")} · {t("arriveEarly")}
        </p>
      ),
    },
    {
      icon: <RefreshCcw size={20} className="text-primary" />,
      title: t("cancellation"),
      content: <p className="text-sm text-foreground/80">{cancellationPolicy}</p>,
    },
    {
      icon: <Thermometer size={20} className="text-primary" />,
      title: t("weatherPolicy"),
      content: <p className="text-sm text-foreground/80">{t("weatherPolicyDesc")}</p>,
    },
  ];

  return (
    <div className="bg-secondary/30 border border-border">
      <div className="p-6 border-b border-border bg-secondary/60">
        <h3 className="font-display font-bold text-lg uppercase tracking-widest text-foreground">
          {t("practicalInfo")}
        </h3>
      </div>
      <div className="divide-y divide-border">
        {items.map((item, i) => (
          <div key={i} className="p-6 flex gap-4 hover:bg-secondary/40 transition-colors">
            <div className="mt-0.5 shrink-0">{item.icon}</div>
            <div>
              <h4 className="font-display font-bold text-sm uppercase tracking-wider text-foreground mb-2">
                {item.title}
              </h4>
              {item.content}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
