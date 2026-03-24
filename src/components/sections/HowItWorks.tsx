"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Map, CalendarPlus, CheckCircle } from "lucide-react";
import { useTranslations } from "next-intl";

export function HowItWorks() {
  const containerRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("howItWorks");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".step-item",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.3, ease: "power2.out",
          scrollTrigger: { trigger: containerRef.current, start: "top 75%" } }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const steps = [
    { num: "01", icon: <Map size={24} className="text-primary" />, title: t("step1_title"), desc: t("step1_desc") },
    { num: "02", icon: <CalendarPlus size={24} className="text-primary" />, title: t("step2_title"), desc: t("step2_desc") },
    { num: "03", icon: <CheckCircle size={24} className="text-primary" />, title: t("step3_title"), desc: t("step3_desc") },
  ];

  return (
    <section ref={containerRef} className="py-24 bg-secondary border-y border-border relative">
      <div className="container mx-auto px-6 md:px-12">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <h2 className="font-display font-bold text-3xl md:text-4xl text-foreground uppercase tracking-tight mb-4">
            {t("headline1")} <span className="text-primary">{t("headline2")}</span>
          </h2>
          <div className="w-16 h-px bg-primary mx-auto"></div>
        </div>
        <div className="relative">
          <div className="hidden md:block absolute top-[44px] left-[15%] right-[15%] h-[1px] bg-border z-0" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
            {steps.map((step, i) => (
              <div key={i} className="step-item flex flex-col items-center text-center group">
                <div className="w-24 h-24 bg-background border border-primary/30 flex items-center justify-center mb-8 relative transform group-hover:-translate-y-2 transition-transform duration-300">
                  <div className="absolute -top-3 -left-3 text-muted-foreground/30 font-display font-bold text-4xl">{step.num}</div>
                  {step.icon}
                </div>
                <h3 className="font-display font-bold text-xl uppercase tracking-widest text-foreground mb-3">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
