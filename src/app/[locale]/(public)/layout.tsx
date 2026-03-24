import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StickyMobileCta } from "@/components/ui/sticky-mobile-cta";

type Locale = "en" | "hr" | "de" | "it" | "nl";

const metaByLocale: Record<Locale, { title: string; description: string }> = {
  en: {
    title: "Terra Quads — Premium Quad Adventures in Istria | Direct Booking",
    description:
      "Book your quad adventure directly with the local operator in Istria, Croatia. Live availability, instant confirmation, best direct prices. No marketplace fees.",
  },
  hr: {
    title: "Terra Quads — Premium Quad Avanture u Istri | Izravna Rezervacija",
    description:
      "Rezervirajte svoju quad avanturu izravno s lokalnim operaterom u Istri, Hrvatska. Živa dostupnost, trenutna potvrda, najbolje direktne cijene.",
  },
  de: {
    title: "Terra Quads — Premium Quad Abenteuer in Istrien | Direktbuchung",
    description:
      "Buchen Sie Ihr Quad-Abenteuer direkt beim lokalen Anbieter in Istrien, Kroatien. Live-Verfügbarkeit, Sofortbestätigung, beste Direktpreise.",
  },
  it: {
    title: "Terra Quads — Avventure Quad Premium in Istria | Prenotazione Diretta",
    description:
      "Prenota la tua avventura in quad direttamente con l'operatore locale in Istria, Croazia. Disponibilità in tempo reale, conferma istantanea, migliori prezzi diretti.",
  },
  nl: {
    title: "Terra Quads — Premium Quad Avonturen in Istrië | Directe Boeking",
    description:
      "Boek uw quadavontuur direct bij de lokale operator in Istrië, Kroatië. Live beschikbaarheid, directe bevestiging, beste directe prijzen.",
  },
};

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://terraquads.com";
const allLocales: Locale[] = ["en", "hr", "de", "it", "nl"];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const meta = metaByLocale[l] ?? metaByLocale.en;

  const languages: Record<string, string> = {};
  allLocales.forEach((loc) => {
    languages[loc] = `${appUrl}/${loc}`;
  });

  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `${appUrl}/${l}`,
      languages,
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `${appUrl}/${l}`,
      siteName: "Terra Quads",
      locale: l,
      type: "website",
    },
  };
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <StickyMobileCta />
    </>
  );
}
