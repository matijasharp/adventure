"use client";

import { MapPin, Clock, CloudSun, AlertCircle, Navigation } from "lucide-react";
import { useTranslations } from "next-intl";
import { clientConfig } from "@/config/client.config";

export function PracticalInfo() {
  const t = useTranslations("info");

  const infoItems = [
    { icon: <MapPin size={24} className="text-primary" />, title: t("item1_title"), desc: t("item1_desc") },
    { icon: <Clock size={24} className="text-primary" />, title: t("item2_title"), desc: t("item2_desc") },
    { icon: <CloudSun size={24} className="text-primary" />, title: t("item3_title"), desc: t("item3_desc") },
    { icon: <AlertCircle size={24} className="text-primary" />, title: t("item4_title"), desc: t("item4_desc") },
  ];

  const { lat, lng } = clientConfig.googleMapsCoordinates;
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const embedSrc = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    ? `https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${lat},${lng}&zoom=14`
    : `https://maps.google.com/maps?q=${lat},${lng}&z=14&output=embed`;

  return (
    <section id="info" className="py-24 bg-background relative border-y border-border">
      <div className="container mx-auto px-6 md:px-12">
        <div className="max-w-4xl mx-auto bg-secondary/30 border border-border">
          <div className="p-8 border-b border-border bg-secondary/80 flex items-center gap-4">
            <h2 className="font-display font-bold text-2xl text-foreground uppercase tracking-widest">
              {t("headline1")} <span className="text-primary">{t("headline2")}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
            {infoItems.map((item, i) => (
              <div key={i} className="p-8 hover:bg-secondary/50 transition-colors">
                <div className="flex gap-4">
                  <div className="mt-1">{item.icon}</div>
                  <div>
                    <h3 className="font-display font-bold text-lg uppercase tracking-wider text-foreground mb-2">{item.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-8 border-t border-border bg-background/50 text-center">
            <p className="text-sm text-muted-foreground uppercase tracking-widest">
              {t("callUs")}
            </p>
          </div>
        </div>

        {/* Google Maps Embed */}
        <div className="max-w-4xl mx-auto mt-6 border border-border overflow-hidden">
          <div className="bg-secondary/80 border-b border-border px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MapPin size={18} className="text-primary" />
              <span className="font-display font-bold text-sm uppercase tracking-widest text-foreground">
                {t("meetingPoint")}
              </span>
            </div>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary hover:text-primary/80 transition-colors"
            >
              <Navigation size={14} />
              {t("getDirections")}
            </a>
          </div>
          <div className="h-72 md:h-96 w-full">
            <iframe
              src={embedSrc}
              width="100%"
              height="100%"
              style={{ border: 0, filter: "invert(90%) hue-rotate(180deg)" }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={`Meeting point — ${clientConfig.address}`}
            />
          </div>
          <div className="bg-secondary/50 border-t border-border px-8 py-4">
            <p className="text-xs text-muted-foreground uppercase tracking-widest text-center">
              {clientConfig.address}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
