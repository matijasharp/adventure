"use client";

import { MapPin, Navigation, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import { clientConfig } from "@/config/client.config";

export function TourMeetingPoint() {
  const t = useTranslations("tourDetail");

  const { lat, lng } = clientConfig.googleMapsCoordinates;
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const googleMapsLink = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const embedSrc = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    ? `https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${lat},${lng}&zoom=14`
    : `https://maps.google.com/maps?q=${lat},${lng}&z=14&output=embed`;

  return (
    <div className="bg-secondary/30 border border-border overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-border bg-secondary/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MapPin size={18} className="text-primary" />
          <h3 className="font-display font-bold text-lg uppercase tracking-widest text-foreground">
            {t("meetingPointTitle")}
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary hover:text-primary/80 transition-colors border border-primary/30 hover:border-primary/60 px-3 py-2"
          >
            <Navigation size={12} />
            {t("getDirections")}
          </a>
          <a
            href={googleMapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
          >
            <ExternalLink size={12} />
            {t("openInMaps")}
          </a>
        </div>
      </div>

      {/* Map embed */}
      <div className="h-80 md:h-96 w-full relative">
        <iframe
          src={embedSrc}
          width="100%"
          height="100%"
          style={{ border: 0, filter: "invert(90%) hue-rotate(180deg)" }}
          allowFullScreen={false}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={`Tour meeting point — ${clientConfig.address}`}
        />
      </div>

      {/* Address bar */}
      <div className="p-4 border-t border-border bg-background/50">
        <p className="text-xs text-muted-foreground uppercase tracking-widest text-center flex items-center justify-center gap-2">
          <MapPin size={12} className="text-primary" />
          {clientConfig.address}
        </p>
      </div>
    </div>
  );
}
