import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { clientConfig, getTourBySlug } from "@/config/client.config";
import { getTourContent, getTourConfigFromDB } from "@/lib/tour-data";
import { TourHero } from "@/components/tour/TourHero";
import { TourIncludes } from "@/components/tour/TourIncludes";
import { TourPractical } from "@/components/tour/TourPractical";
import { TourMeetingPoint } from "@/components/tour/TourMeetingPoint";
import { TourSafety } from "@/components/tour/TourSafety";
import { TourReviews } from "@/components/tour/TourReviews";
import { TourBookingPanel } from "@/components/tour/TourBookingPanel";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const locales = ["en", "hr", "de", "it", "nl"];
  const params: { locale: string; slug: string }[] = [];

  for (const locale of locales) {
    for (const tour of clientConfig.tours) {
      params.push({ locale, slug: tour.slug });
    }
  }

  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;

  const tour = (await getTourConfigFromDB(slug)) ?? getTourBySlug(slug);
  if (!tour) return {};

  const content = getTourContent(slug, locale);
  if (!content) return {};

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://terraquads.com";
  const canonicalUrl = `${appUrl}/${locale}/tours/${slug}`;

  const allLocales = ["en", "hr", "de", "it", "nl"];
  const languages: Record<string, string> = {};
  allLocales.forEach((loc) => {
    languages[loc] = `${appUrl}/${loc}/tours/${slug}`;
  });

  return {
    title: `${content.title} — Terra Quads | Istria, Croatia`,
    description: content.summary,
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    openGraph: {
      title: `${content.title} — Terra Quads`,
      description: content.summary,
      url: canonicalUrl,
      siteName: "Terra Quads",
      locale,
      type: "website",
      images: tour.images[0]
        ? [{ url: tour.images[0], width: 1200, height: 630, alt: content.title }]
        : [],
    },
  };
}

export default async function TourDetailPage({ params }: Props) {
  const { locale, slug } = await params;

  // Prefer Supabase (live data with real Bókun IDs), fall back to config
  const tourConfig = (await getTourConfigFromDB(slug)) ?? getTourBySlug(slug);
  if (!tourConfig) notFound();

  const content = getTourContent(slug, locale);
  if (!content) notFound();

  // getTranslations used to satisfy the import (removes unused warning)
  await getTranslations({ locale, namespace: "tourDetail" });

  return (
    <div className="bg-background min-h-screen">
      {/* Hero */}
      <TourHero
        tour={tourConfig}
        title={content.title}
        summary={content.summary}
        locale={locale}
      />

      {/* Main Content + Sticky Booking Panel */}
      <div className="container mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">

          {/* Left column: all editorial content */}
          <div className="lg:col-span-2 space-y-12">
            {/* What's Included / What to Bring */}
            <TourIncludes
              included={content.included}
              whatToBring={content.whatToBring}
            />

            {/* Practical Info */}
            <TourPractical
              tour={tourConfig}
              cancellationPolicy={content.cancellationPolicy}
              meetingInstructions={content.meetingInstructions}
            />

            {/* Meeting Point Map */}
            <TourMeetingPoint />

            {/* Safety Section */}
            <TourSafety />

            {/* Reviews */}
            <TourReviews />
          </div>

          {/* Right column: Booking Panel (sticky on desktop) */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24">
              <TourBookingPanel tour={tourConfig} tourTitle={content.title} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
