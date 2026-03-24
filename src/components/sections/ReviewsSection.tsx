"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Star, Quote } from "lucide-react";
import { useTranslations } from "next-intl";

export function ReviewsSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("reviews");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".review-card",
        { y: 40, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.8, stagger: 0.12, ease: "power2.out",
          scrollTrigger: { trigger: containerRef.current, start: "top 80%" },
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  // All 8 real verified Google reviews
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
      name: "Denis Salopek",
      country: "Croatia",
      time: "1 year ago",
      text: "Excellent tour with beautiful scenery. Also, Ivan was a great host/guide! Thank you!",
    },
    {
      name: "Ugo Sbriglio",
      country: "Italy",
      time: "2 years ago",
      text: "Very cool experience. The drive is fun, the views are amazing and the hosts are super nice and welcoming.",
    },
    {
      name: "Norbert Mangold",
      country: "Germany",
      time: "8 months ago",
      text: "A few days ago we set off on a three-hour tour through the beautiful interior of Istria. The booking was completely spontaneous and the experience was completely uncomplicated. The two guides were super friendly and took us to some truly beautiful spots.",
    },
    {
      name: "Lucas van Oossanen",
      country: "Netherlands",
      time: "2 years ago",
      text: "Excellent experience. We had a great trip with a group of 10 people. Good combination of beautiful views and challenging trails. The owners are friendly, hospitable and professional. Highly recommend!",
    },
    {
      name: "Ilja",
      country: "Germany",
      time: "8 months ago",
      text: "After a short term reservation for a quad tour it was a very nice tour. The hosts were very kind and hospitable.",
    },
    {
      name: "Mladen Greguric",
      country: "Bosnia & Herzegovina",
      time: "8 months ago",
      text: "Excellent place in the countryside with very friendly hosts.",
    },
  ];

  return (
    <section id="reviews" ref={containerRef} className="py-24 bg-background relative border-t border-border">
      <div className="container mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row gap-12 items-start justify-between mb-16">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-primary font-medium tracking-widest uppercase text-xs mb-3">
              <span className="w-8 h-px bg-primary"></span>
              {t("sectionLabel")}
            </div>
            <h2 className="font-display font-bold text-4xl md:text-5xl text-foreground uppercase tracking-tight mb-6">
              {t("headline1")} <span className="text-primary">{t("headline2")}</span>
            </h2>
            <div className="flex items-center gap-4">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={24} className="fill-primary text-primary" />
                ))}
              </div>
              <span className="font-display font-bold text-2xl">5.0</span>
              <span className="text-muted-foreground text-sm uppercase tracking-widest border-l border-border pl-4">
                {t("averageRating")}
              </span>
            </div>
          </div>

          <div className="max-w-xs text-muted-foreground text-sm leading-relaxed border-l-2 border-primary/30 pl-6">
            {t("basedOn")}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((review, i) => (
            <div
              key={i}
              className="review-card p-8 bg-secondary/50 border border-border transition-colors hover:border-primary/50 group relative"
            >
              <Quote size={40} className="absolute top-6 right-6 text-primary/10 group-hover:text-primary/20 transition-colors" />
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} size={16} className="fill-primary text-primary" />
                ))}
              </div>
              <p className="text-foreground/90 leading-relaxed mb-8 italic">
                &ldquo;{review.text}&rdquo;
              </p>
              <div className="flex items-center gap-4 mt-auto">
                <div className="w-12 h-12 bg-primary/10 text-primary font-display font-bold text-xl flex items-center justify-center uppercase tracking-widest">
                  {review.name.charAt(0)}
                </div>
                <div>
                  <div className="font-display font-bold uppercase tracking-widest text-sm text-foreground">{review.name}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">
                    {review.country} · {review.time}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
