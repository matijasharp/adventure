import { HeroSection } from "@/components/sections/HeroSection";
import { WhyBookDirect } from "@/components/sections/WhyBookDirect";
import { TourPackages } from "@/components/sections/TourPackages";
import { ImmersiveGallery } from "@/components/sections/ImmersiveGallery";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { ReviewsSection } from "@/components/sections/ReviewsSection";
import { SafetyAndTrust } from "@/components/sections/SafetyAndTrust";
import { PracticalInfo } from "@/components/sections/PracticalInfo";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { getToursFromDB, buildLandingCards } from "@/lib/tour-data";
import { getLocale } from "next-intl/server";

export default async function Home() {
  const locale = await getLocale();
  const tours = await getToursFromDB();
  const cards = await buildLandingCards(tours, locale);

  return (
    <>
      <HeroSection />
      <WhyBookDirect />
      <TourPackages cards={cards} />
      <ImmersiveGallery />
      <HowItWorks />
      <ReviewsSection />
      <SafetyAndTrust />
      <PracticalInfo />
      <FinalCTA />
    </>
  );
}
