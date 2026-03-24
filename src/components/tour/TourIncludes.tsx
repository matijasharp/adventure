"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CheckCircle2, Backpack } from "lucide-react";
import { useTranslations } from "next-intl";

interface TourIncludesProps {
  included: string[]
  whatToBring: string[]
}

export function TourIncludes({ included, whatToBring }: TourIncludesProps) {
  const ref = useRef<HTMLDivElement>(null);
  const t = useTranslations("tourDetail");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".tour-includes-card",
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: "power2.out",
          scrollTrigger: { trigger: ref.current, start: "top 80%" },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* What's Included */}
      <div className="tour-includes-card bg-secondary border border-border p-8">
        <div className="flex items-center gap-3 mb-6">
          <CheckCircle2 size={20} className="text-primary" />
          <h3 className="font-display font-bold text-lg uppercase tracking-widest text-foreground">
            {t("included")}
          </h3>
        </div>
        <ul className="space-y-3">
          {included.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-foreground/80">
              <CheckCircle2 size={16} className="text-primary mt-0.5 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* What to Bring */}
      <div className="tour-includes-card bg-secondary border border-border p-8">
        <div className="flex items-center gap-3 mb-6">
          <Backpack size={20} className="text-primary" />
          <h3 className="font-display font-bold text-lg uppercase tracking-widest text-foreground">
            {t("whatToBring")}
          </h3>
        </div>
        <ul className="space-y-3">
          {whatToBring.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-foreground/80">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
