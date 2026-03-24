"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Coins, CalendarCheck, Compass } from "lucide-react";
import { useTranslations } from "next-intl";

export function WhyBookDirect() {
  const containerRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("whyDirect");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".benefit-card",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: "power2.out",
          scrollTrigger: { trigger: containerRef.current, start: "top 80%" } }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const benefits = [
    { icon: <Coins size={32} className="text-primary mb-4" />, title: t("item1_title"), description: t("item1_desc") },
    { icon: <CalendarCheck size={32} className="text-primary mb-4" />, title: t("item2_title"), description: t("item2_desc") },
    { icon: <Compass size={32} className="text-primary mb-4" />, title: t("item3_title"), description: t("item3_desc") },
  ];

  return (
    <section ref={containerRef} className="py-24 bg-background relative border-t border-border">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <div className="container mx-auto px-6 md:px-12">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-display font-bold text-3xl md:text-4xl text-foreground uppercase tracking-wider mb-4">
            {t("headline1")} <span className="text-primary">{t("headline2")}</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => (
            <div key={index} className="benefit-card bg-secondary/50 border border-border p-8 hover:bg-secondary transition-colors duration-300 group">
              <div className="transform group-hover:scale-110 transition-transform duration-300 origin-left">{benefit.icon}</div>
              <h3 className="font-display font-bold text-xl uppercase tracking-widest text-foreground mb-3">{benefit.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
