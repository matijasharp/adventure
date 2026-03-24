"use client";

import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";

/**
 * StickyMobileCta
 * Appears on mobile after scrolling 300px.
 * Hidden on md+ screens (desktop has the floating booking widget).
 */
export function StickyMobileCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 300);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`
        fixed bottom-0 left-0 right-0 z-50 md:hidden
        transition-transform duration-300
        ${visible ? "translate-y-0" : "translate-y-full"}
      `}
    >
      <div className="bg-background/95 backdrop-blur-md border-t border-border px-4 py-3 flex items-center justify-between gap-3 safe-bottom">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground uppercase tracking-widest">Direct booking</span>
          <span className="text-sm font-display font-bold text-foreground uppercase tracking-wide">Reserve Your Ride</span>
        </div>
        <a
          href="#booking"
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-background font-bold text-sm uppercase tracking-widest px-6 py-3 transition-colors duration-200"
        >
          <CalendarCheck size={16} />
          Book Now
        </a>
      </div>
    </div>
  );
}
