"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Clock, Mountain, GaugeCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import type { LandingTourCard } from "@/lib/tour-data";

export function TourPackages({ cards }: { cards: LandingTourCard[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("tours");
  const locale = useLocale();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".package-card",
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: "power2.out",
          scrollTrigger: { trigger: containerRef.current, start: "top 75%" },
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="tours" ref={containerRef} className="py-24 bg-[#0A0D10] relative">
      <div className="container mx-auto px-6 md:px-12">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="flex items-center justify-center gap-2 text-primary font-medium tracking-widest uppercase text-xs mb-3">
            <span className="w-8 h-px bg-primary"></span>
            {t("sectionLabel")}
            <span className="w-8 h-px bg-primary"></span>
          </div>
          <h2 className="font-display font-bold text-4xl md:text-5xl text-foreground uppercase tracking-tight mb-4">
            {t("headline1")} <span className="text-primary">{t("headline2")}</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          {cards.map((card) => (
            <div
              key={card.slug}
              className={`package-card flex flex-col bg-secondary border transition-all duration-300 hover:border-primary/50 relative overflow-hidden group ${
                card.highlight
                  ? "border-primary/80 lg:scale-105 z-10 shadow-2xl shadow-primary/10"
                  : "border-border"
              }`}
            >
              {card.highlight && (
                <div className="absolute top-0 right-0 bg-primary text-background font-bold text-xs uppercase tracking-widest py-1 px-4 z-20 shadow-md">
                  {t("mostPopular")}
                </div>
              )}

              <div className="relative h-64 overflow-hidden">
                <div className="absolute inset-0 bg-background/20 group-hover:bg-transparent transition-colors duration-500 z-10" />
                <img
                  src={card.image}
                  alt={card.title}
                  className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-in-out"
                />
              </div>

              <div className="p-8 flex flex-col flex-1">
                <h3 className="font-display font-bold text-2xl uppercase tracking-wider text-foreground mb-4">
                  {card.title}
                </h3>

                <div className="grid grid-cols-2 gap-y-3 mb-6 text-sm text-foreground/80">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-primary" />
                    {card.durationHours}h
                  </div>
                  <div className="flex items-center gap-2">
                    <Mountain size={16} className="text-primary" />
                    {card.difficulty}
                  </div>
                  {card.tagline && (
                    <div className="flex items-center gap-2 col-span-2">
                      <GaugeCircle size={16} className="text-primary" />
                      {card.tagline}
                    </div>
                  )}
                </div>

                {card.features.length > 0 && (
                  <div className="space-y-2 mb-8 flex-1">
                    {card.features.map((feature, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 size={16} className="text-primary/70 shrink-0 mt-0.5" />
                        {feature}
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-6 border-t border-border flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                      {t("from")}
                    </div>
                    <div className="font-display font-bold text-3xl">€{card.price}</div>
                  </div>
                  <Link href={`/${locale}/tours/${card.slug}`}>
                    <Button
                      variant={card.highlight ? "default" : "outline"}
                      className={`font-bold uppercase tracking-widest ${
                        card.highlight
                          ? "bg-primary text-background hover:bg-primary/90"
                          : "border-border hover:bg-secondary-foreground hover:text-background"
                      }`}
                    >
                      {t("select")}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
