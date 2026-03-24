"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Star, ShieldCheck, CheckCircle, RefreshCcw, ChevronDown } from "lucide-react";
import { FloatingBookingWidget } from "@/components/ui/booking-widget";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const badgesRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("hero");

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(titleRef.current, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, delay: 0.2 })
        .fromTo(subtitleRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, "-=0.8")
        .fromTo(badgesRef.current?.children ?? [], { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.12 }, "-=0.6")
        .fromTo(ctaRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, "-=0.4")
        .fromTo(formRef.current, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 1 }, "-=1.2");
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center pt-20 pb-16 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src="/assets/Screenshot_8.png"
          alt="Quad Tour Sunset in Croatia"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-background/30" />
      </div>

      <div className="container mx-auto px-6 md:px-12 relative z-10 w-full">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">
          <div className="flex-1 max-w-2xl">
            {/* Trust badges — 4 total */}
            <div ref={badgesRef} className="flex flex-wrap items-center gap-3 mb-8">
              <div className="flex items-center gap-2 bg-background/50 backdrop-blur-md border border-border/50 px-4 py-2 text-sm font-medium uppercase tracking-widest text-primary">
                <Star size={14} className="fill-primary" />
                <span>{t("badge_reviews")}</span>
              </div>
              <div className="flex items-center gap-2 bg-background/50 backdrop-blur-md border border-border/50 px-4 py-2 text-sm font-medium uppercase tracking-widest text-foreground">
                <ShieldCheck size={14} className="text-emerald-500" />
                <span>{t("badge_guides")}</span>
              </div>
              <div className="flex items-center gap-2 bg-background/50 backdrop-blur-md border border-border/50 px-4 py-2 text-sm font-medium uppercase tracking-widest text-foreground">
                <CheckCircle size={14} className="text-emerald-500" />
                <span>{t("badge_confirmation")}</span>
              </div>
              <div className="flex items-center gap-2 bg-background/50 backdrop-blur-md border border-border/50 px-4 py-2 text-sm font-medium uppercase tracking-widest text-foreground">
                <RefreshCcw size={14} className="text-primary" />
                <span>{t("badge_cancellation")}</span>
              </div>
            </div>

            <h1 ref={titleRef} className="font-display font-bold text-5xl md:text-6xl lg:text-7xl xl:text-8xl leading-[1.05] text-foreground uppercase tracking-tight mb-8">
              {t("headline1")} <span className="text-primary italic pr-2">{t("headline2")}</span><br/>
              {t("headline3")} <br/>
              <span className="text-muted-foreground text-3xl md:text-4xl lg:text-5xl">{t("location")}</span>
            </h1>

            <p ref={subtitleRef} className="text-lg md:text-xl text-foreground/80 max-w-xl leading-relaxed border-l-2 border-primary pl-6 mb-8">
              {t("subtitle")}
            </p>

            {/* Standalone CTA button */}
            <div ref={ctaRef} className="flex items-center gap-4 flex-wrap">
              <a href="#booking">
                <Button
                  className="h-14 px-10 text-sm font-bold tracking-widest uppercase bg-primary hover:bg-primary/90 text-background shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all duration-300"
                >
                  {t("ctaButton")}
                </Button>
              </a>
              <a
                href="#tours"
                className="flex items-center gap-2 text-sm font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors duration-300"
              >
                <ChevronDown size={16} className="text-primary" />
                {t("seeRoutes")}
              </a>
            </div>
          </div>

          <div ref={formRef} id="booking" className="w-full lg:w-auto lg:min-w-[400px] xl:min-w-[440px]">
            <FloatingBookingWidget />
          </div>
        </div>
      </div>
    </section>
  );
}
