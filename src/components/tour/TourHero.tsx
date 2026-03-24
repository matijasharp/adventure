"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ChevronRight, Clock, Gauge, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import type { TourConfig } from "@/config/client.config";

interface TourHeroProps {
  tour: TourConfig
  title: string
  summary: string
  locale: string
}

export function TourHero({ tour, title, summary, locale }: TourHeroProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("tourDetail");

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(titleRef.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, delay: 0.1 })
        .fromTo(metaRef.current?.children ?? [], { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.1 }, "-=0.5");
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const heroImage = tour.images[0] ?? "/assets/Screenshot_8.png";

  return (
    <section ref={heroRef} className="relative h-[70vh] min-h-[500px] max-h-[700px] flex items-end overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/70 via-background/30 to-transparent" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 md:px-12 relative z-10 pb-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest mb-6 font-medium">
          <Link href={`/${locale}`} className="hover:text-foreground transition-colors">
            {t("home")}
          </Link>
          <ChevronRight size={12} />
          <Link href={`/${locale}#tours`} className="hover:text-foreground transition-colors">
            {t("toursLabel")}
          </Link>
          <ChevronRight size={12} />
          <span className="text-foreground">{title}</span>
        </nav>

        <h1 ref={titleRef} className="font-display font-bold text-4xl md:text-5xl lg:text-6xl xl:text-7xl text-foreground uppercase tracking-tight mb-6 max-w-3xl">
          {title}
        </h1>

        {/* Tour meta badges */}
        <div ref={metaRef} className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 bg-background/60 backdrop-blur-md border border-border/60 px-4 py-2 text-sm font-medium uppercase tracking-widest text-foreground">
            <Clock size={14} className="text-primary" />
            <span>{tour.durationHours}h</span>
          </div>
          <div className="flex items-center gap-2 bg-background/60 backdrop-blur-md border border-border/60 px-4 py-2 text-sm font-medium uppercase tracking-widest text-foreground">
            <Gauge size={14} className="text-primary" />
            <span>{tour.difficulty}</span>
          </div>
          <div className="flex items-center gap-2 bg-background/60 backdrop-blur-md border border-border/60 px-4 py-2 text-sm font-medium uppercase tracking-widest text-foreground">
            <Users size={14} className="text-primary" />
            <span>{t("maxGuests", { count: tour.maxGuests })}</span>
          </div>
          <div className="flex items-center gap-2 bg-primary/90 backdrop-blur-md border border-primary px-4 py-2 text-sm font-bold uppercase tracking-widest text-background">
            {t("fromPrice", { price: tour.pricePerPerson })}
          </div>
        </div>
      </div>
    </section>
  );
}
