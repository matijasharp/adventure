"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function FinalCTA() {
  const containerRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("finalCta");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cta-content",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power2.out",
          scrollTrigger: { trigger: containerRef.current, start: "top 80%" } }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="booking" ref={containerRef} className="py-32 relative overflow-hidden bg-[#0A0D10]">
      <div className="absolute inset-0 z-0 flex items-center justify-center">
        <div className="w-[800px] h-[400px] bg-primary/20 blur-[150px] rounded-[100%] opacity-50 absolute mix-blend-screen transform -rotate-12" />
      </div>
      <div className="container mx-auto px-6 md:px-12 relative z-10 text-center">
        <div className="max-w-3xl mx-auto cta-content">
          <h2 className="font-display font-bold text-5xl md:text-7xl text-foreground uppercase tracking-tight mb-8">
            {t("headline1")} <span className="text-primary italic">{t("headline2")}</span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            {t("subtitle")}
          </p>
          <Button size="lg" className="h-16 px-12 text-base font-bold tracking-widest uppercase shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all">
            {t("cta")}
          </Button>
          <p className="mt-6 text-sm text-foreground/50 uppercase tracking-widest">
            {t("microcopy")}
          </p>
        </div>
      </div>
    </section>
  );
}
