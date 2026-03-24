"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Star, Quote } from "lucide-react";
import { useTranslations } from "next-intl";

const reviews = [
  {
    name: "Kent Heatwole",
    country: "United States",
    time: "1 year ago",
    text: "Absolutely worth doing! Our 3-hour quad tour in Istria was a wonderful way to explore the area's beautiful scenery. The hosts were friendly and welcoming, guiding us through well-chosen spots with scenic photo opportunities along the way.",
  },
  {
    name: "Louise Canniere",
    country: "Belgium",
    time: "1 year ago",
    text: "The guides were amazing and the tour was super nice! Strongly recommended!",
  },
  {
    name: "Norbert Mangold",
    country: "Germany",
    time: "8 months ago",
    text: "A few days ago we set off on a three-hour tour through the beautiful interior of Istria. Completely spontaneous booking and the experience was totally uncomplicated. The two guides were super friendly and took us to some truly beautiful spots.",
  },
  {
    name: "Ugo Sbriglio",
    country: "Italy",
    time: "2 years ago",
    text: "Very cool experience. The drive is fun, the views are amazing and the hosts are super nice and welcoming.",
  },
];

export function TourReviews() {
  const ref = useRef<HTMLDivElement>(null);
  const t = useTranslations("reviews");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".tour-review-card",
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: "power2.out",
          scrollTrigger: { trigger: ref.current, start: "top 80%" },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref}>
      <div className="flex items-center gap-4 mb-8">
        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={20} className="fill-primary text-primary" />
          ))}
        </div>
        <span className="font-display font-bold text-xl">5.0</span>
        <span className="text-muted-foreground text-sm uppercase tracking-widest border-l border-border pl-4">
          {t("averageRating")}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reviews.map((review, i) => (
          <div
            key={i}
            className="tour-review-card p-7 bg-secondary/50 border border-border hover:border-primary/50 transition-colors group relative"
          >
            <Quote size={32} className="absolute top-5 right-5 text-primary/10 group-hover:text-primary/20 transition-colors" />
            <div className="flex gap-1 mb-5">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} size={14} className="fill-primary text-primary" />
              ))}
            </div>
            <p className="text-foreground/90 leading-relaxed mb-6 italic text-sm">
              &ldquo;{review.text}&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 text-primary font-display font-bold text-lg flex items-center justify-center uppercase">
                {review.name.charAt(0)}
              </div>
              <div>
                <div className="font-display font-bold uppercase tracking-widest text-xs text-foreground">
                  {review.name}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">
                  {review.country} · {review.time}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
