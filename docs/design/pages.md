# Pages & Layouts

## Landing Page (`/{locale}`)

**File**: `src/app/[locale]/(public)/page.tsx`

Sections in render order:
```
1. HeroSection          — Full-height, above fold
2. WhyBookDirect        — 3-card value props
3. TourPackages         — Tour grid (3 cards)
4. ImmersiveGallery     — Photo showcase
5. HowItWorks           — 4-step process
6. ReviewsSection       — Customer reviews
7. SafetyAndTrust       — Trust signals
8. PracticalInfo        — FAQ + Google Maps
9. FinalCTA             — Bottom conversion
```

**Layout shell** (`src/app/[locale]/(public)/layout.tsx`):
- Navbar (sticky top)
- Page sections
- Footer
- StickyMobileCta (fixed bottom bar, mobile only, appears after 300px scroll)

**SEO**: `generateMetadata()` returns locale-specific title, description, canonical, hreflang links for all 5 locales, OpenGraph tags.

---

## Tour Detail Page (`/{locale}/tours/{slug}`)

**File**: `src/app/[locale]/(public)/tours/[slug]/page.tsx`

**Valid slugs**: `coastal-explorer` | `sunset-quad-tour` | `private-vip-ride`

Layout: Two-column on desktop (content left, booking panel sticky right)

```
TourHero                ← full-width
[content col]           [sticky sidebar]
TourIncludes            TourBookingPanel
TourPractical
TourMeetingPoint
TourReviews
TourSafety
```

**Data sources**:
- Tour config: `getTourConfigFromDB(slug)` from `src/lib/tour-data.ts` (Supabase) → falls back to `getTourBySlug(slug)` from `src/config/client.config.ts`
- Translation content: `getTourContent(slug, locale)` from `src/lib/tour-data.ts`
- Live availability: fetched client-side via `/api/bokun/availability`

---

## Operator Dashboard Pages

All operator pages are wrapped in `DashboardLayout` which renders `DashboardSidebar`.

| Page | Route | Main Component | Data |
|------|-------|----------------|------|
| Overview | `/operator/dashboard` | KpiCards + RecentBookings + UpcomingDepartures | `/api/dashboard/overview` |
| Bookings | `/operator/bookings` | BookingsTable (filterable) | `/api/dashboard/bookings` |
| Calendar | `/operator/calendar` | BookingCalendar | `/api/dashboard/bookings` |
| Customers | `/operator/customers` | CustomersTable (searchable) | `/api/dashboard/customers` |
| **Tours** | `/operator/tours` | **ToursTable** (CRUD) | `/api/operator/tours/*` + Bókun |
| Login | `/operator/login` | Auth form | Supabase Auth |

Dashboard pages have `robots: noindex` set in layout metadata.

---

## Locale Layout (`src/app/[locale]/layout.tsx`)

- Validates locale against `routing.locales` (en/hr/de/it/nl); 404 if invalid
- Loads messages from `messages/{locale}.json`
- Wraps children in `<NextIntlClientProvider>`
- Sets `<html lang={locale} class="dark scroll-smooth">`

---

## Translation Key Structure (`messages/{locale}.json`)

Top-level namespaces and their usage:

| Namespace | Components |
|-----------|-----------|
| `nav` | Navbar |
| `hero` | HeroSection |
| `whyDirect` | WhyBookDirect |
| `tours` | TourPackages, TourHero |
| `gallery` | ImmersiveGallery |
| `howItWorks` | HowItWorks |
| `reviews` | ReviewsSection, TourReviews |
| `safety` | SafetyAndTrust, TourSafety |
| `practical` | PracticalInfo, TourPractical |
| `cta` | FinalCTA |
| `booking` | TourBookingPanel, BookingConfirmationModal |
| `operator.login` | Login page |
| `operator.sidebar` | DashboardSidebar |
| `operator.overview` | Dashboard overview page |
| `operator.bookingsPage` | Bookings page |
| `operator.calendarPage` | Calendar page |
| `operator.customersPage` | Customers page |
| `operator.table` | Shared table labels |

---

## Adding a New Tour

**Via Dashboard (primary workflow):**
1. Log in to `/operator/dashboard`
2. Navigate to **Tours** → click **Add Tour**
3. Enter slug, title (EN), Bókun product ID, price, duration, difficulty, max guests
4. The tour appears on the landing page immediately (fetched from Supabase)

**Additional steps for a complete tour page:**
1. Add editorial content (descriptions, included items, what to bring, cancellation policy) in `src/lib/tour-data.ts` for the new slug (all 5 locales)
2. Add tour images to `public/assets/` and register them in `src/config/client.config.ts` → `tours[].images`
3. The detail page at `/{locale}/tours/{slug}` will then return a full page (without step 1–2 it returns 404)

## Adding a New Landing Page Section

1. Create component in `src/components/sections/MySection.tsx`
2. Use `"use client"`, GSAP ScrollTrigger pattern from `docs/design/animations.md`
3. Add `useTranslations()` hook and translation keys to all 5 `messages/*.json` files
4. Import and add to `src/app/[locale]/(public)/page.tsx`
