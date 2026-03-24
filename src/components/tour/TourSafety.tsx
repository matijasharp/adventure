"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Shield, HardHat, HeartPulse, BadgeCheck, Users } from "lucide-react";
import { useTranslations } from "next-intl";

export function TourSafety() {
  const ref = useRef<HTMLDivElement>(null);
  const t = useTranslations("safety");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".tour-safety-item",
        { x: -30, opacity: 0 },
        {
          x: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: "power2.out",
          scrollTrigger: { trigger: ref.current, start: "top 80%" },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  const items = [
    { icon: <HardHat size={20} className="text-primary" />, title: t("item1_title"), desc: t("item1_desc") },
    { icon: <BadgeCheck size={20} className="text-primary" />, title: t("item2_title"), desc: t("item2_desc") },
    { icon: <Shield size={20} className="text-primary" />, title: t("item3_title"), desc: t("item3_desc") },
    { icon: <Users size={20} className="text-primary" />, title: t("item4_title"), desc: t("item4_desc") },
  ];

  return (
    <div ref={ref} className="bg-secondary/30 border border-border p-8">
      <div className="flex items-center gap-3 mb-6">
        <HeartPulse size={20} className="text-primary" />
        <h3 className="font-display font-bold text-lg uppercase tracking-widest text-foreground">
          {t("headline1")} {t("headline2")}
        </h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {items.map((item, i) => (
          <div key={i} className="tour-safety-item flex gap-4">
            <div className="mt-0.5 bg-secondary/50 p-3 border border-border/50 shrink-0">
              {item.icon}
            </div>
            <div>
              <h4 className="font-display font-bold text-sm uppercase tracking-wider text-foreground mb-1">
                {item.title}
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
