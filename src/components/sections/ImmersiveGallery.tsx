"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";

export function ImmersiveGallery() {
  const containerRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("gallery");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const images = gsap.utils.toArray<HTMLElement>(".gallery-img-container");
      images.forEach((img) => {
        gsap.fromTo(
          img,
          { y: 60, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 1, ease: "power2.out",
            scrollTrigger: { trigger: img, start: "top 85%" },
          }
        );
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const galleryImages = [
    { src: "/assets/Screenshot_11.png", alt: "Rider in dust", className: "col-span-2 row-span-2 h-[500px]" },
    { src: "/assets/Screenshot_12.png", alt: "Sunset coastal view", className: "col-span-1 row-span-1 h-[240px]" },
    { src: "/assets/Screenshot_13.png", alt: "Helmet close-up", className: "col-span-1 row-span-1 h-[240px]" },
    { src: "/assets/Screenshot_14.png", alt: "Group quad tour", className: "col-span-2 row-span-1 h-[300px]" },
  ];

  return (
    <section id="gallery" ref={containerRef} className="py-24 bg-background relative overflow-hidden">
      <div className="container mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16">
          <div className="max-w-xl">
            <h2 className="font-display font-bold text-4xl md:text-5xl text-foreground uppercase tracking-tight mb-4">
              {t("headline1")} <span className="text-muted-foreground italic">&nbsp;{t("headline2")}</span>
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              {t("subtitle")}
            </p>
          </div>
          <div className="hidden md:block text-primary text-sm font-bold uppercase tracking-widest mt-6 md:mt-0">
            {t("cta")}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
          {galleryImages.map((img, i) => (
            <div
              key={i}
              className={`gallery-img-container relative group overflow-hidden border border-border/50 bg-secondary ${img.className}`}
            >
              <div className="absolute inset-0 bg-background/20 group-hover:bg-transparent transition-colors duration-500 z-10" />
              <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-10 transition-opacity duration-500 z-10 mix-blend-overlay" />
              <img
                src={img.src}
                alt={img.alt}
                className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-[1.5s] ease-out"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
