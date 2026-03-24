"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShieldCheck, HardHat, Umbrella, Users, Navigation } from "lucide-react";
import { useTranslations } from "next-intl";

export function SafetyAndTrust() {
  const containerRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("safety");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".trust-item",
        { x: -30, opacity: 0 },
        {
          x: 0, opacity: 1, duration: 0.6, stagger: 0.15, ease: "power2.out",
          scrollTrigger: { trigger: containerRef.current, start: "top 75%" },
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const trustItems = [
    { icon: <HardHat size={20} className="text-primary" />, title: t("item1_title"), desc: t("item1_desc") },
    { icon: <Navigation size={20} className="text-primary" />, title: t("item2_title"), desc: t("item2_desc") },
    { icon: <Umbrella size={20} className="text-primary" />, title: t("item3_title"), desc: t("item3_desc") },
    { icon: <Users size={20} className="text-primary" />, title: t("item4_title"), desc: t("item4_desc") },
  ];

  return (
    <section ref={containerRef} className="py-24 bg-[#0A0D10] relative overflow-hidden">
      <div className="container mx-auto px-6 md:px-12">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          
          <div className="lg:w-1/2 relative">
            <div className="absolute top-0 right-0 w-3/4 h-3/4 bg-primary/20 blur-[100px] rounded-full mix-blend-screen" />
            <div className="relative h-[600px] w-full border border-border/50 bg-secondary overflow-hidden group">
              <div className="absolute inset-0 bg-background/30 group-hover:bg-transparent transition-colors duration-500 z-10" />
              <img
                src="/assets/Screenshot_14.png"
                alt="Guide showing directions"
                className="absolute inset-0 w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-[2s] ease-in-out scale-105"
              />
            </div>
            {/* Floating Badge */}
            <div className="absolute -bottom-8 -right-8 bg-background border border-border p-6 shadow-2xl z-20 hidden md:block">
              <ShieldCheck size={40} className="text-emerald-500 mb-2" />
              <div className="font-display font-bold uppercase tracking-wider text-xl">{t("badge_title")}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest mt-1">{t("badge_sub")}</div>
            </div>
          </div>

          <div className="lg:w-1/2">
            <div className="flex items-center gap-2 text-primary font-medium tracking-widest uppercase text-xs mb-4">
              <span className="w-8 h-px bg-primary"></span>
              {t("sectionLabel")}
            </div>
            <h2 className="font-display font-bold text-4xl md:text-5xl text-foreground uppercase tracking-tight mb-6">
              {t("headline1")} <span className="text-primary">{t("headline2")}</span>
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-12 max-w-lg">
              {t("subtitle")}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10">
              {trustItems.map((item, i) => (
                <div key={i} className="trust-item flex gap-4">
                  <div className="mt-1 bg-secondary/50 p-3 border border-border/50 h-min">{item.icon}</div>
                  <div>
                    <h3 className="font-display font-bold uppercase tracking-wider text-sm text-foreground mb-2">{item.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
