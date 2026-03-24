# Component Inventory

## Section Components (`src/components/sections/`)
Used on the landing page `src/app/[locale]/(public)/page.tsx` in this order:

| Component | Purpose | Key Elements |
|-----------|---------|-------------|
| `HeroSection` | Full-height hero | Background image, 3-line split headline, 4 trust badges, CTA |
| `WhyBookDirect` | Value proposition | 3 cards: Best Price / Live Availability / Local Support |
| `TourPackages` | Tour grid | Tour cards with image, price, duration, difficulty, link. Accepts `tourData?: {slug, pricePerPerson}[]` prop — prices + active filter driven by Supabase |
| `ImmersiveGallery` | Photo gallery | 6-image grid with lightbox/carousel |
| `HowItWorks` | Process steps | 4 steps: Select Date → Time → Book → Enjoy |
| `ReviewsSection` | Social proof | 4–8 review cards with star ratings + customer info |
| `SafetyAndTrust` | Trust building | 4 columns: Insurance / Guides / Equipment / Emergency |
| `PracticalInfo` | FAQ + map | FAQ accordion + Google Maps embed |
| `FinalCTA` | Conversion | Large CTA with social proof text |

All sections use GSAP ScrollTrigger animation — see `docs/design/animations.md`.

## Tour Page Components (`src/components/tour/`)
Used on `src/app/[locale]/(public)/tours/[slug]/page.tsx`:

| Component | Purpose | Notes |
|-----------|---------|-------|
| `TourHero` | Hero image + header | Breadcrumb, title, rating, price |
| `TourBookingPanel` | Booking sidebar | **Live Bókun data**: date picker → time slots → guest count → submit |
| `BookingConfirmationModal` | Success modal | Framer Motion, confirmation code, booking details |
| `TourIncludes` | Included items | Two columns: Included / What to Bring |
| `TourPractical` | Logistics | Meeting point, cancellation, difficulty, duration |
| `TourMeetingPoint` | Map embed | Google Maps iframe |
| `TourReviews` | Reviews | Same style as ReviewsSection |
| `TourSafety` | Safety info | Insurance, guide qualifications |

### TourBookingPanel State Flow
```
Step 1: date selection
  → fetch GET /api/bokun/availability?tourId=...&date=...
  → display time slots
Step 2: time slot + guest count
  → calculate price
Step 3: customer details form
  → POST /api/bokun/bookings
  → on success: BookingConfirmationModal
```

## Layout Components (`src/components/layout/`)

| Component | Purpose |
|-----------|---------|
| `Navbar` | Logo, nav links, locale switcher, "Book Now" CTA |
| `Footer` | Company info, social links, contact |

## Dashboard Components (`src/components/dashboard/`)

| Component | Purpose | Data Source |
|-----------|---------|------------|
| `KpiCards` | 4 metric cards | `/api/dashboard/overview` |
| `BookingsTable` | Full booking list + filters | `/api/dashboard/bookings` |
| `BookingCalendar` | Month calendar view | `/api/dashboard/bookings` |
| `CustomersTable` | Customer directory + search | `/api/dashboard/customers` |
| `DashboardSidebar` | Navigation + logout | Static, locale-aware. Nav items: Overview, Bookings, Calendar, Customers, Tours |
| `RecentBookings` | Last 5 bookings widget | `/api/dashboard/overview` |
| `UpcomingDepartures` | Next 5 departures widget | `/api/dashboard/overview` |
| `ToursTable` | Tour CRUD table | `/api/operator/tours/*` — list, create, edit, toggle active, view Bókun availability per tour |

## UI Primitives (`src/components/ui/`)

| Component | Primitive | Notes |
|-----------|-----------|-------|
| `button.tsx` | Native button | Variants: primary / secondary / outline / ghost / destructive |
| `card.tsx` | div | Standard card shell |
| `input.tsx` | input | Text fields |
| `calendar.tsx` | react-day-picker | Date selection, locale-aware |
| `select.tsx` | @base-ui/react | Dropdown |
| `popover.tsx` | @base-ui/react | Floating panel |
| `badge.tsx` | span | Status indicators, difficulty tags |
| `avatar.tsx` | div | User avatar circle |
| `separator.tsx` | hr | Horizontal divider |
| `booking-widget.tsx` | Composite | Floating booking form (landing page hero) |
| `sticky-mobile-cta.tsx` | Composite | Mobile-only fixed CTA bar (appears after 300px scroll) |
| `language-switcher.tsx` | Composite | Locale switcher dropdown (en/hr/de/it/nl) |

## Component Creation Rules

1. **Server components by default** — add `"use client"` only if using hooks, event handlers, or browser APIs (GSAP needs `useEffect`)
2. **Translations**: Server components use `getTranslations()`, client components use `useTranslations()`
3. **Styling**: Tailwind classes only — no CSS modules, no inline styles
4. **Cards**: Always use `bg-secondary border border-border p-6 md:p-8`
5. **Buttons**: `rounded-none` or `rounded-sm` — never `rounded-lg` or `rounded-full`
6. **Icons**: `lucide-react` only
