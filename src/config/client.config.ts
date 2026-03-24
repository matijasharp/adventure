/**
 * CLIENT CONFIGURATION
 *
 * This file contains all client-specific content for this deployment.
 * When deploying for a new client:
 * 1. Update all values below
 * 2. Replace images in /public/assets/
 * 3. Set environment variables in .env.local
 * 4. Deploy on client's domain
 *
 * See client.config.example.ts for a fully commented template.
 */

export interface TourConfig {
  slug: string
  bokunProductId: string
  bokunParticipantBand?: string // Bókun participant band name, e.g. "ADULT". Defaults to "DEFAULT".
  pricePerPerson: number
  durationHours: number
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Any"
  maxGuests: number
  images: string[]
}

export interface ClientConfig {
  name: string
  shortName: string
  tagline: string
  phone: string
  whatsappNumber: string // digits only, e.g. "385917854231"
  email: string
  address: string
  city: string
  country: string
  googleMapsCoordinates: { lat: number; lng: number }
  googleMapsPlaceId: string
  googleReviewsUrl: string
  socialLinks: {
    instagram?: string
    facebook?: string
    youtube?: string
  }
  tours: TourConfig[]
}

export const clientConfig: ClientConfig = {
  name: "Terra Quads",
  shortName: "TQ",
  tagline: "Premium Quad Adventures in Istria",
  phone: "+385 91 785 4231",
  whatsappNumber: "385917854231",
  email: "info@terraquads.com",
  address: "Turčinovići 69 E, 52404, Sveti Petar u Šumi",
  city: "Sveti Petar u Šumi",
  country: "Croatia",

  // Google Maps — update with real coordinates and Place ID
  googleMapsCoordinates: { lat: 45.2671, lng: 13.9542 },
  googleMapsPlaceId: "ChIJd-replace-with-real-place-id",
  googleReviewsUrl: "https://g.page/r/replace-with-real-review-link/review",

  socialLinks: {
    instagram: "https://instagram.com/terraquads",
    facebook: "https://facebook.com/terraquads",
  },

  tours: [
    {
      slug: "coastal-explorer",
      bokunProductId: "REPLACE_WITH_BOKUN_PRODUCT_ID",
      bokunParticipantBand: "DEFAULT", // Update to real band name from Bókun back-office, e.g. "ADULT"
      pricePerPerson: 80,
      durationHours: 2,
      difficulty: "Beginner",
      maxGuests: 8,
      images: [
        "/assets/Screenshot_11.png",
        "/assets/Screenshot_12.png",
      ],
    },
    {
      slug: "sunset-quad-tour",
      bokunProductId: "REPLACE_WITH_BOKUN_PRODUCT_ID",
      bokunParticipantBand: "DEFAULT", // Update to real band name from Bókun back-office, e.g. "ADULT"
      pricePerPerson: 120,
      durationHours: 3,
      difficulty: "Intermediate",
      maxGuests: 6,
      images: [
        "/assets/Screenshot_8.png",
        "/assets/Screenshot_13.png",
        "/assets/Screenshot_14.png",
      ],
    },
    {
      slug: "private-vip-ride",
      bokunProductId: "REPLACE_WITH_BOKUN_PRODUCT_ID",
      bokunParticipantBand: "DEFAULT", // Update to real band name from Bókun back-office, e.g. "ADULT"
      pricePerPerson: 250,
      durationHours: 4,
      difficulty: "Any",
      maxGuests: 4,
      images: [
        "/assets/Screenshot_15.png",
        "/assets/Screenshot_16.png",
      ],
    },
  ],
}

/**
 * Helper: get tour config by slug
 */
export function getTourBySlug(slug: string): TourConfig | undefined {
  return clientConfig.tours.find((t) => t.slug === slug)
}
