import "server-only";
import type { TourTranslation } from "@/types/tour";
import type { TourConfig } from "@/config/client.config";
import { clientConfig } from "@/config/client.config";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * Static tour content data (copy/translations).
 * The commercial tour config (prices, Bókun IDs) lives in client.config.ts.
 * This file holds the editorial content per locale.
 *
 * When deploying for a new client:
 * - Replace the content below with the new client's tour descriptions.
 * - Keep the same structure and keys.
 */

type TourSlug = "coastal-explorer" | "sunset-quad-tour" | "private-vip-ride";

const tourData: Record<TourSlug, Record<string, TourTranslation>> = {
  "coastal-explorer": {
    en: {
      title: "Coastal Explorer",
      summary:
        "A perfect introduction to quad riding through Istria's beautiful coastal landscapes. Wind through forest paths, olive groves, and arrive at breathtaking sea viewpoints. Safe, fun, and unforgettable.",
      included: [
        "Safety briefing and gear",
        "Premium helmet and gloves",
        "Experienced local guide",
        "Liability insurance",
        "Water and light snack",
        "Photo stop at coastal viewpoints",
      ],
      whatToBring: [
        "Closed-toe shoes (mandatory)",
        "Long pants or shorts",
        "Sunglasses or goggles",
        "Sunscreen",
        "Valid ID",
        "Sense of adventure",
      ],
      cancellationPolicy:
        "Free cancellation up to 24 hours before the tour. Cancellations within 24 hours are non-refundable. In case of extreme weather, full refund or free reschedule.",
      safetyInfo:
        "All participants receive a full safety briefing before departure. Helmets and protective gear are mandatory and provided. Our guides are trained in first aid and emergency response. Maximum group size ensures personalized attention.",
      meetingInstructions:
        "Enter the property through the main gate. Free parking is available on-site. Look for the yellow Terra Quads flags at the meeting point.",
    },
    hr: {
      title: "Obalni Istraživač",
      summary:
        "Savršen uvod u vožnju quadom kroz prekrasne obalne krajolike Istre. Prolazite šumskim stazama, maslinicima i stižete do zadivljujućih morskih vidikovaca.",
      included: [
        "Sigurnosni brifing i oprema",
        "Premium kaciga i rukavice",
        "Iskusni lokalni vodič",
        "Osiguranje od odgovornosti",
        "Voda i lagani zalogaj",
        "Fotopauza na obalnim vidikovcima",
      ],
      whatToBring: [
        "Zatvorena obuća (obavezno)",
        "Duge hlače ili kratke hlače",
        "Sunčane naočale ili zaštitne naočale",
        "Krema za sunčanje",
        "Važeća osobna iskaznica",
        "Duh avanture",
      ],
      cancellationPolicy:
        "Besplatni otkaz do 24 sata prije ture. Otkazivanja unutar 24 sata nisu povratna. U slučaju ekstremnog vremena, puni povrat ili besplatno preseljenje.",
      safetyInfo:
        "Svi sudionici primaju puni sigurnosni brifing prije polaska. Kacige i zaštitna oprema su obavezne i osigurane.",
      meetingInstructions:
        "Uđite kroz glavna vrata. Besplatno parkiranje je dostupno na licu mjesta. Potražite žute Terra Quads zastavice.",
    },
    de: {
      title: "Küstenentdecker",
      summary:
        "Eine perfekte Einführung in das Quad-Fahren durch Istriens wunderschöne Küstenlandschaften. Durch Waldwege, Olivenhaine bis zu atemberaubenden Meeresaussichten.",
      included: [
        "Sicherheitsbriefing und Ausrüstung",
        "Premium-Helm und Handschuhe",
        "Erfahrener lokaler Führer",
        "Haftpflichtversicherung",
        "Wasser und leichter Snack",
        "Fotostopp an Küstenaussichtspunkten",
      ],
      whatToBring: [
        "Geschlossene Schuhe (Pflicht)",
        "Lange Hosen oder Shorts",
        "Sonnenbrille oder Schutzbrille",
        "Sonnenschutz",
        "Gültiger Ausweis",
        "Abenteuerlust",
      ],
      cancellationPolicy:
        "Kostenlose Stornierung bis 24 Stunden vor der Tour. Bei Extremwetter: volle Rückerstattung oder kostenlose Umbuchung.",
      safetyInfo:
        "Alle Teilnehmer erhalten vor Abfahrt ein vollständiges Sicherheitsbriefing. Helme und Schutzausrüstung sind Pflicht und werden gestellt.",
      meetingInstructions:
        "Betreten Sie das Gelände durch das Haupttor. Kostenlose Parkplätze sind vor Ort vorhanden.",
    },
    it: {
      title: "Esploratore Costiero",
      summary:
        "Un'introduzione perfetta alla guida del quad attraverso i bellissimi paesaggi costieri dell'Istria. Percorsi forestali, uliveti e panorami mozzafiato sul mare.",
      included: [
        "Briefing sulla sicurezza e attrezzatura",
        "Casco premium e guanti",
        "Guida locale esperta",
        "Assicurazione di responsabilità",
        "Acqua e spuntino leggero",
        "Sosta fotografica ai punti panoramici",
      ],
      whatToBring: [
        "Scarpe chiuse (obbligatorio)",
        "Pantaloni lunghi o corti",
        "Occhiali da sole o protettivi",
        "Crema solare",
        "Documento d'identità valido",
        "Spirito d'avventura",
      ],
      cancellationPolicy:
        "Cancellazione gratuita fino a 24 ore prima. In caso di maltempo estremo, rimborso completo o riprogrammazione gratuita.",
      safetyInfo:
        "Tutti i partecipanti ricevono un briefing completo sulla sicurezza prima della partenza.",
      meetingInstructions:
        "Entrare dal cancello principale. Parcheggio gratuito disponibile in loco.",
    },
    nl: {
      title: "Kustverkenner",
      summary:
        "Een perfecte introductie in quadrijden door Istrië's prachtige kustlandschappen. Bospaden, olijfgaarden en adembenemende zeegezichten.",
      included: [
        "Veiligheidsbriefing en uitrusting",
        "Premium helm en handschoenen",
        "Ervaren lokale gids",
        "Aansprakelijkheidsverzekering",
        "Water en lichte snack",
        "Fotostop bij kustpanorama's",
      ],
      whatToBring: [
        "Gesloten schoenen (verplicht)",
        "Lange broek of shorts",
        "Zonnebril of veiligheidsbril",
        "Zonnebrandcrème",
        "Geldig identiteitsbewijs",
        "Avontuurlust",
      ],
      cancellationPolicy:
        "Gratis annulering tot 24 uur voor de tour. Bij extreem weer: volledige terugbetaling of gratis omboeken.",
      safetyInfo:
        "Alle deelnemers ontvangen voor vertrek een volledige veiligheidsbriefing.",
      meetingInstructions:
        "Ga het terrein binnen via de hoofdingang. Gratis parkeerplaats beschikbaar.",
    },
  },
  "sunset-quad-tour": {
    en: {
      title: "Sunset Quad Tour",
      summary:
        "Our most popular experience. Three hours of off-road adventure through Istria's interior, ending at a panoramic sunset viewpoint. Complete with local wine and artisan snacks. This is the defining Terra Quads experience.",
      included: [
        "Full safety briefing and equipment",
        "Premium helmet, gloves and knee guards",
        "Experienced local guide",
        "Comprehensive insurance",
        "Local wine, beer or soft drink",
        "Artisan cheese and charcuterie",
        "Panoramic sunset stop",
        "Professional photo opportunities",
      ],
      whatToBring: [
        "Closed-toe shoes (mandatory)",
        "Long pants strongly recommended",
        "Sunglasses or goggles",
        "Light jacket for sunset",
        "Camera or charged smartphone",
        "Valid ID",
      ],
      cancellationPolicy:
        "Free cancellation up to 24 hours before the tour. Cancellations within 24 hours are non-refundable. In case of extreme weather, full refund or free reschedule.",
      safetyInfo:
        "All participants receive a full safety briefing before departure. Helmets and full protective gear are mandatory and provided at no extra charge. Our guides are trained in first aid. Maximum 6 participants per group for personalized safety.",
      meetingInstructions:
        "Enter through the main gate. Free secure parking available. The tour departs from the red barn at the back. Please arrive 15 minutes early for gear fitting and briefing.",
    },
    hr: {
      title: "Tura Zalaska Sunca",
      summary:
        "Naše najpopularnije iskustvo. Tri sata off-road avanture kroz unutrašnjost Istre, završavajući na panoramskom vidikovcu pri zalasku sunca. S lokalnim vinom i domaćim grickalicama.",
      included: [
        "Puni sigurnosni brifing i oprema",
        "Premium kaciga, rukavice i štitnici za koljena",
        "Iskusni lokalni vodič",
        "Sveobuhvatno osiguranje",
        "Lokalno vino, pivo ili bezalkoholno piće",
        "Domaći sir i mesni proizvodi",
        "Panoramski stop pri zalasku sunca",
        "Profesionalne prilike za fotografiranje",
      ],
      whatToBring: [
        "Zatvorena obuća (obavezno)",
        "Duge hlače (preporučeno)",
        "Sunčane naočale ili zaštitne naočale",
        "Lagana jakna za zalazak sunca",
        "Fotoaparat ili napunjen pametni telefon",
        "Važeća osobna iskaznica",
      ],
      cancellationPolicy:
        "Besplatni otkaz do 24 sata prije ture. U slučaju ekstremnog vremena, puni povrat ili besplatno preseljenje.",
      safetyInfo:
        "Svi sudionici primaju puni sigurnosni brifing. Kacige i zaštitna oprema su obavezne i besplatno osigurane.",
      meetingInstructions:
        "Uđite kroz glavna vrata. Besplatno parkiranje je dostupno. Tura kreće od crvene šupe na kraju. Dođite 15 minuta ranije.",
    },
    de: {
      title: "Sonnenuntergangs-Quad-Tour",
      summary:
        "Unser beliebtestes Erlebnis. Drei Stunden Offroad-Abenteuer durch Istriens Hinterland, mit einem Panorama-Halt bei Sonnenuntergang, lokalem Wein und handwerklichen Snacks.",
      included: [
        "Vollständiges Sicherheitsbriefing und Ausrüstung",
        "Premium-Helm, Handschuhe und Knieschützer",
        "Erfahrener lokaler Führer",
        "Umfassende Versicherung",
        "Lokaler Wein, Bier oder Softdrink",
        "Handwerklicher Käse und Aufschnitt",
        "Panorama-Halt bei Sonnenuntergang",
        "Professionelle Fotomöglichkeiten",
      ],
      whatToBring: [
        "Geschlossene Schuhe (Pflicht)",
        "Lange Hose (dringend empfohlen)",
        "Sonnenbrille oder Schutzbrille",
        "Leichte Jacke für den Sonnenuntergang",
        "Kamera oder geladenes Smartphone",
        "Gültiger Ausweis",
      ],
      cancellationPolicy:
        "Kostenlose Stornierung bis 24 Stunden vor der Tour. Bei Extremwetter: volle Rückerstattung oder kostenlose Umbuchung.",
      safetyInfo:
        "Alle Teilnehmer erhalten ein vollständiges Sicherheitsbriefing. Helme und Schutzausrüstung sind Pflicht und kostenfrei gestellt.",
      meetingInstructions:
        "Haupttor betreten. Kostenlose Parkplätze vorhanden. Tour startet an der roten Scheune. 15 Min. früher erscheinen.",
    },
    it: {
      title: "Tour Quad al Tramonto",
      summary:
        "La nostra esperienza più popolare. Tre ore di avventura fuoristrada nell'entroterra istriano, con sosta panoramica al tramonto, vino locale e spuntini artigianali.",
      included: [
        "Briefing completo sulla sicurezza e attrezzatura",
        "Casco premium, guanti e ginocchiere",
        "Guida locale esperta",
        "Assicurazione completa",
        "Vino locale, birra o bibita",
        "Formaggio artigianale e salumi",
        "Sosta panoramica al tramonto",
        "Opportunità fotografiche professionali",
      ],
      whatToBring: [
        "Scarpe chiuse (obbligatorio)",
        "Pantaloni lunghi (fortemente consigliato)",
        "Occhiali da sole o protettivi",
        "Giacca leggera per il tramonto",
        "Fotocamera o smartphone carico",
        "Documento d'identità valido",
      ],
      cancellationPolicy:
        "Cancellazione gratuita fino a 24 ore prima. In caso di maltempo estremo, rimborso completo o riprogrammazione gratuita.",
      safetyInfo:
        "Tutti i partecipanti ricevono un briefing completo. Caschi e attrezzatura protettiva obbligatori e forniti gratuitamente.",
      meetingInstructions:
        "Entrare dal cancello principale. Parcheggio gratuito disponibile. Il tour parte dal fienile rosso sul retro. Arrivare 15 minuti prima.",
    },
    nl: {
      title: "Zonsondergangs-Quadtour",
      summary:
        "Onze populairste ervaring. Drie uur offroad avontuur door het binnenland van Istrië, eindigend bij een panoramisch zonsondergangspunt met lokale wijn en ambachtelijke snacks.",
      included: [
        "Volledige veiligheidsbriefing en uitrusting",
        "Premium helm, handschoenen en kniebeschermers",
        "Ervaren lokale gids",
        "Uitgebreide verzekering",
        "Lokale wijn, bier of frisdrank",
        "Ambachtelijke kaas en vleeswaren",
        "Panoramische zonsondergangstop",
        "Professionele fotomogelijkheden",
      ],
      whatToBring: [
        "Gesloten schoenen (verplicht)",
        "Lange broek (sterk aanbevolen)",
        "Zonnebril of veiligheidsbril",
        "Lichte jas voor zonsondergang",
        "Camera of opgeladen smartphone",
        "Geldig identiteitsbewijs",
      ],
      cancellationPolicy:
        "Gratis annulering tot 24 uur voor de tour. Bij extreem weer: volledige terugbetaling of gratis omboeken.",
      safetyInfo:
        "Alle deelnemers ontvangen een volledige veiligheidsbriefing. Helmen en beschermende uitrusting zijn verplicht en gratis verstrekt.",
      meetingInstructions:
        "Via de hoofdingang binnenrijden. Gratis parkeerplaats. Tour vertrekt bij de rode schuur achterin. 15 minuten vroeger aanwezig zijn.",
    },
  },
  "private-vip-ride": {
    en: {
      title: "Private VIP Ride",
      summary:
        "The ultimate exclusive quad experience. A fully private tour tailored to your group, your pace, and your preferences. Our best equipment, a dedicated expert guide, and a completely custom itinerary through Istria's most spectacular terrain.",
      included: [
        "Exclusive private group experience",
        "Premium equipment and helmets",
        "Dedicated private expert guide",
        "Comprehensive insurance",
        "Premium welcome drinks and snacks",
        "Custom route planning",
        "Hotel pickup available",
        "Action camera footage of the ride",
        "Full flexibility on pace and stops",
      ],
      whatToBring: [
        "Closed-toe shoes (mandatory)",
        "Comfortable clothing for riding",
        "Sunglasses or goggles",
        "Camera for memorable moments",
        "Valid ID for all participants",
      ],
      cancellationPolicy:
        "Free cancellation up to 48 hours before the tour. Cancellations within 48 hours are 50% refundable. No-shows are non-refundable. Weather cancellations: full refund or reschedule.",
      safetyInfo:
        "Private tours offer the highest level of safety with a 1:4 guide-to-rider ratio maximum. All equipment is premium-grade and inspected before every tour. Your guide is trained in advanced first aid.",
      meetingInstructions:
        "Hotel pickup available — provide your accommodation address when booking. Alternatively, meet at our base: Turčinovići 69 E, Sveti Petar u Šumi. Free parking on-site.",
    },
    hr: {
      title: "Privatna VIP Vožnja",
      summary:
        "Vrhunsko ekskluzivno quad iskustvo. Potpuno privatna tura prilagođena vašoj grupi, tempu i željama. Naša najbolja oprema, posvećeni stručni vodič i potpuno prilagođena ruta.",
      included: [
        "Ekskluzivno privatno grupno iskustvo",
        "Premium oprema i kacige",
        "Posvećeni privatni stručni vodič",
        "Sveobuhvatno osiguranje",
        "Premium dobrodošlica s pićem i grickalicama",
        "Planiranje prilagođene rute",
        "Transfer iz hotela dostupan",
        "Snimanje akcijskom kamerom",
        "Puna fleksibilnost tempa i zaustavljanja",
      ],
      whatToBring: [
        "Zatvorena obuća (obavezno)",
        "Udobna odjeća za vožnju",
        "Sunčane naočale ili zaštitne naočale",
        "Kamera za nezaboravne trenutke",
        "Važeća osobna iskaznica za sve sudionike",
      ],
      cancellationPolicy:
        "Besplatni otkaz do 48 sati prije ture. Otkazivanja unutar 48 sati se 50% vraćaju. U slučaju lošeg vremena, puni povrat ili besplatno preseljenje.",
      safetyInfo:
        "Privatne ture nude najvišu razinu sigurnosti s omjerom vodič-vozač 1:4. Sva oprema je premium i pregledana prije svake ture.",
      meetingInstructions:
        "Transfer iz hotela dostupan — navedite adresu pri rezervaciji. Alternativno, upoznajte se na našoj bazi: Turčinovići 69 E, Sveti Petar u Šumi.",
    },
    de: {
      title: "Privater VIP-Ausritt",
      summary:
        "Das ultimative exklusive Quad-Erlebnis. Eine vollständig private Tour, zugeschnitten auf Ihre Gruppe, Ihr Tempo und Ihre Wünsche. Beste Ausrüstung, ein persönlicher Expertenführer.",
      included: [
        "Exklusives privates Gruppenerlebnis",
        "Premium-Ausrüstung und Helme",
        "Persönlicher privater Expertenführer",
        "Umfassende Versicherung",
        "Premium-Willkommensgetränke und Snacks",
        "Individuelle Routenplanung",
        "Hoteltransfer verfügbar",
        "Action-Kamera-Aufnahmen der Fahrt",
        "Volle Flexibilität bei Tempo und Stopps",
      ],
      whatToBring: [
        "Geschlossene Schuhe (Pflicht)",
        "Bequeme Kleidung zum Fahren",
        "Sonnenbrille oder Schutzbrille",
        "Kamera für unvergessliche Momente",
        "Gültige Ausweise aller Teilnehmer",
      ],
      cancellationPolicy:
        "Kostenlose Stornierung bis 48 Stunden vor der Tour. Stornierungen innerhalb von 48 Stunden sind zu 50% erstattbar. Bei Extremwetter: volle Rückerstattung.",
      safetyInfo:
        "Private Touren bieten das höchste Sicherheitsniveau mit maximalem 1:4 Führer-zu-Fahrer-Verhältnis.",
      meetingInstructions:
        "Hoteltransfer verfügbar — Unterkunftsadresse beim Buchen angeben. Alternativ: Treffpunkt an unserer Basis: Turčinovići 69 E, Sveti Petar u Šumi.",
    },
    it: {
      title: "Corsa Privata VIP",
      summary:
        "L'esperienza quad esclusiva definitiva. Un tour completamente privato su misura per il tuo gruppo, il tuo ritmo e le tue preferenze. Attrezzatura premium, guida esperta dedicata.",
      included: [
        "Esperienza di gruppo privata esclusiva",
        "Attrezzatura premium e caschi",
        "Guida esperta privata dedicata",
        "Assicurazione completa",
        "Benvenuto con drink e snack premium",
        "Pianificazione percorso personalizzato",
        "Trasferimento in hotel disponibile",
        "Riprese con action camera",
        "Piena flessibilità di ritmo e soste",
      ],
      whatToBring: [
        "Scarpe chiuse (obbligatorio)",
        "Abbigliamento comodo per guidare",
        "Occhiali da sole o protettivi",
        "Fotocamera per momenti indimenticabili",
        "Documento d'identità valido per tutti",
      ],
      cancellationPolicy:
        "Cancellazione gratuita fino a 48 ore prima. Entro 48 ore: rimborso del 50%. In caso di maltempo estremo: rimborso completo.",
      safetyInfo:
        "I tour privati offrono il massimo livello di sicurezza con un rapporto guida-pilota massimo di 1:4.",
      meetingInstructions:
        "Trasferimento in hotel disponibile — fornire l'indirizzo in fase di prenotazione. In alternativa: Turčinovići 69 E, Sveti Petar u Šumi.",
    },
    nl: {
      title: "Privé VIP-rit",
      summary:
        "De ultieme exclusieve quadervaring. Een volledig privétour op maat van uw groep, uw tempo en uw voorkeuren. Premium uitrusting, toegewijde expertgids.",
      included: [
        "Exclusieve privégroepservaring",
        "Premium uitrusting en helmen",
        "Toegewijde privé expertgids",
        "Uitgebreide verzekering",
        "Premium welkomstdrankjes en snacks",
        "Aangepaste routeplanning",
        "Hotelrit beschikbaar",
        "Opnames met actiecamera",
        "Volledige flexibiliteit qua tempo en stops",
      ],
      whatToBring: [
        "Gesloten schoenen (verplicht)",
        "Comfortabele kleding voor rijden",
        "Zonnebril of veiligheidsbril",
        "Camera voor onvergetelijke momenten",
        "Geldig identiteitsbewijs voor alle deelnemers",
      ],
      cancellationPolicy:
        "Gratis annulering tot 48 uur voor de tour. Binnen 48 uur: 50% terugbetaald. Bij extreem weer: volledige terugbetaling.",
      safetyInfo:
        "Privétours bieden het hoogste veiligheidsniveau met een maximale gids-rijder verhouding van 1:4.",
      meetingInstructions:
        "Hotelrit beschikbaar — accommodatieadres opgeven bij boeking. Alternatief: Turčinovići 69 E, Sveti Petar u Šumi.",
    },
  },
};

export function getTourContent(slug: string, locale: string): TourTranslation | null {
  const tour = tourData[slug as TourSlug];
  if (!tour) return null;
  return tour[locale] ?? tour.en ?? null;
}

// ---------------------------------------------------------------------------
// Database-backed functions — fetch from Supabase, fall back to config
// ---------------------------------------------------------------------------

type SupabaseTourRow = {
  id: string;
  slug: string;
  bokun_product_id: string;
  title: Record<string, string>;
  price_per_person: number;
  duration_hours: number;
  difficulty: string;
  max_guests: number;
  is_active: boolean;
  tagline?: string;
  is_featured?: boolean;
};

export type LandingTourCard = {
  slug: string;
  title: string;
  price: number;
  durationHours: number;
  difficulty: string;
  tagline: string;
  features: string[];
  image: string;
  highlight: boolean;
};

function mapRowToConfig(row: SupabaseTourRow): TourConfig {
  const configTour = clientConfig.tours.find((t) => t.slug === row.slug);
  return {
    slug: row.slug,
    bokunProductId: row.bokun_product_id,
    bokunParticipantBand: configTour?.bokunParticipantBand ?? "DEFAULT",
    pricePerPerson: Math.round(row.price_per_person / 100),
    durationHours: Number(row.duration_hours),
    difficulty: row.difficulty as TourConfig["difficulty"],
    maxGuests: row.max_guests,
    images: configTour?.images ?? [],
  };
}

/**
 * Get all active tours from Supabase.
 * Falls back to clientConfig.tours if Supabase is unavailable.
 */
export async function getToursFromDB(): Promise<TourConfig[]> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("tours")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) return clientConfig.tours;
    return (data as SupabaseTourRow[]).map(mapRowToConfig);
  } catch {
    return clientConfig.tours;
  }
}

/**
 * Assemble landing page card data for TourPackages.
 * Combines DB pricing/meta with editorial content from tourData.
 */
export async function buildLandingCards(
  tours: TourConfig[],
  locale: string
): Promise<LandingTourCard[]> {
  // Re-fetch raw rows to get tagline + is_featured (not in TourConfig)
  let rawRows: SupabaseTourRow[] = [];
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("tours")
      .select("slug, title, tagline, is_featured")
      .eq("is_active", true);
    rawRows = (data ?? []) as SupabaseTourRow[];
  } catch {
    // fallback — rawRows stays empty, we use clientConfig only
  }

  const rowMap = new Map(rawRows.map((r) => [r.slug, r]));

  return tours.map((tour) => {
    const row = rowMap.get(tour.slug);
    const content = getTourContent(tour.slug, locale);
    const configTour = clientConfig.tours.find((c) => c.slug === tour.slug);

    // Title: prefer locale-specific DB title → English DB title → tour-data locale title → slug
    const dbTitle = row?.title;
    const title =
      dbTitle?.[locale] ??
      dbTitle?.["en"] ??
      content?.title ??
      tour.slug;

    const features = content?.included.slice(0, 4) ?? [];
    const image = configTour?.images?.[0] ?? "/assets/Screenshot_8.png";
    const tagline = row?.tagline ?? "";
    const highlight = row?.is_featured ?? false;

    return {
      slug: tour.slug,
      title,
      price: tour.pricePerPerson,
      durationHours: tour.durationHours,
      difficulty: tour.difficulty,
      tagline,
      features,
      image,
      highlight,
    };
  });
}

/**
 * Get a single active tour from Supabase by slug.
 * Falls back to clientConfig if not found.
 */
export async function getTourConfigFromDB(slug: string): Promise<TourConfig | null> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("tours")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .single();

    if (error || !data) return null;
    return mapRowToConfig(data as SupabaseTourRow);
  } catch {
    return null;
  }
}
