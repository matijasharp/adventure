/**
 * CLIENT CONFIG EXAMPLE
 *
 * Copy this file to client.config.ts and fill in the values for your client.
 * This is the only file you need to update for a new client deployment
 * (plus env vars and public/assets/ images).
 */

import type { ClientConfig } from "./client.config";

export const exampleClientConfig: ClientConfig = {
  // ──────────────────────────────────────────────
  // IDENTITY
  // ──────────────────────────────────────────────
  name: "Acme Quads",              // Full business name (used in titles, footer)
  shortName: "AQ",                 // 2-3 char abbreviation (used in sidebar logo)
  tagline: "Premium Quad Adventures in Beautiful Region",

  // ──────────────────────────────────────────────
  // CONTACT
  // ──────────────────────────────────────────────
  phone: "+1 555 123 4567",        // Displayed in footer and info section
  whatsappNumber: "15551234567",   // Digits only — used in wa.me/ link
  email: "info@acmequads.com",
  address: "123 Adventure Road, Region, Country",
  city: "Adventure City",
  country: "Your Country",

  // ──────────────────────────────────────────────
  // GOOGLE MAPS
  // Get coordinates from Google Maps (right-click → "What's here?")
  // Get Place ID from: https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder
  // ──────────────────────────────────────────────
  googleMapsCoordinates: { lat: 45.1234, lng: 13.5678 },
  googleMapsPlaceId: "ChIJ...", // Replace with real Place ID
  googleReviewsUrl: "https://g.page/r/YOUR_REVIEW_LINK/review",

  // ──────────────────────────────────────────────
  // SOCIAL LINKS (all optional)
  // ──────────────────────────────────────────────
  socialLinks: {
    instagram: "https://instagram.com/acmequads",
    facebook: "https://facebook.com/acmequads",
    // youtube: "https://youtube.com/@acmequads",
  },

  // ──────────────────────────────────────────────
  // TOURS
  // Add one entry per tour. Slugs must match tour-data.ts keys.
  // bokunProductId: find in Bókun extranet → Products → [Tour] → API Info
  // ──────────────────────────────────────────────
  tours: [
    {
      slug: "beginner-tour",               // Used in URL: /en/tours/beginner-tour
      bokunProductId: "123456",            // From Bókun extranet
      pricePerPerson: 60,                  // EUR (or local currency)
      durationHours: 2,
      difficulty: "Beginner",
      maxGuests: 8,
      images: [
        "/assets/tour1-hero.jpg",          // Place images in public/assets/
        "/assets/tour1-detail.jpg",
      ],
    },
    {
      slug: "sunset-tour",
      bokunProductId: "234567",
      pricePerPerson: 100,
      durationHours: 3,
      difficulty: "Intermediate",
      maxGuests: 6,
      images: [
        "/assets/tour2-hero.jpg",
        "/assets/tour2-detail.jpg",
      ],
    },
    {
      slug: "vip-private",
      bokunProductId: "345678",
      pricePerPerson: 200,
      durationHours: 4,
      difficulty: "Any",
      maxGuests: 4,
      images: [
        "/assets/tour3-hero.jpg",
      ],
    },
  ],
};
