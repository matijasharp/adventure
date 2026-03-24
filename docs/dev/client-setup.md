# New Client Deployment Checklist

Use this checklist when deploying this boilerplate for a new client.

## 1. Content Configuration

**File: `src/config/client.config.ts`**

- [ ] `name` — company name (e.g., "Terra Quads")
- [ ] `shortName` — abbreviation (e.g., "TQ")
- [ ] `tagline` — one-line description
- [ ] `phone` — formatted phone number
- [ ] `whatsappNumber` — digits only, with country code (e.g., "385917854231")
- [ ] `email` — contact email
- [ ] `address`, `city`, `country`
- [ ] `googleMapsCoordinates` — lat/lng for meeting point map
- [ ] `googleMapsPlaceId` — from Google Maps URL (for review link)
- [ ] `googleReviewsUrl` — Google review submission URL
- [ ] `socialLinks.instagram` / `.facebook` / `.youtube`
- [ ] Tours array — for each tour:
  - [ ] `slug` — URL-safe, e.g. "sunset-quad-tour"
  - [ ] `bokunProductId` — from Bókun → Experiences → [product] → API tab
  - [ ] `bokunParticipantBand` — from Bókun → Experiences → [product] → Pricing (e.g., "ADULT")
  - [ ] `pricePerPerson` — in euros (integer)
  - [ ] `durationHours` — float ok (e.g., 2.5)
  - [ ] `difficulty` — "Beginner" | "Intermediate" | "Advanced" | "Any"
  - [ ] `maxGuests` — hard limit for this tour
  - [ ] `images` — array of paths in `/public/assets/`

## 2. Tour Content (All 5 Locales)

**File: `src/lib/tour-data.ts`**

For each tour slug, provide translations in: `en`, `hr`, `de`, `it`, `nl`

- [ ] `title`
- [ ] `summary`
- [ ] `included[]` — what's included
- [ ] `whatToBring[]` — customer checklist
- [ ] `cancellationPolicy`
- [ ] `safetyInfo`
- [ ] `meetingInstructions`

## 3. UI Copy (All 5 Locales)

**Files: `messages/{en,hr,de,it,nl}.json`**

- [ ] Hero section headline + subtext
- [ ] Why Book Direct card titles/text
- [ ] Reviews (client-provided customer quotes)
- [ ] Safety + Trust copy
- [ ] Practical info / FAQ entries
- [ ] Final CTA text

## 4. Images

- [ ] Hero background image (recommended: 1920×1080px minimum)
- [ ] Tour images (2–4 per tour, 1200×800px)
- [ ] Gallery images (6 total, square or landscape)
- [ ] All images in `public/assets/`
- [ ] Update paths in `client.config.ts` → `tours[].images`

## 5. Environment Variables

**Set in Vercel → Project → Settings → Environment Variables**

- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` (`sb_publishable_...`)
- [ ] `SUPABASE_SECRET_KEY` (`sb_secret_...`)
- [ ] `BOKUN_API_KEY`
- [ ] `BOKUN_SECRET_KEY`
- [ ] `BOKUN_WEBHOOK_SECRET` (optional — only needed if you add IP-level signing in future)
- [ ] `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
- [ ] `NEXT_PUBLIC_APP_URL` (e.g., `https://clientdomain.com`)

## 6. Supabase Setup

- [ ] Create new Supabase project (one per client)
- [ ] Run `supabase/migrations/001_initial.sql` in the SQL Editor
- [ ] Create operator user in Supabase Auth → Users
- [ ] Enable RLS on all tables (already in migration, verify)
- [ ] Optional: restrict Google Maps API key by referer in GCP Console

## 7. Bókun Webhook

In Bókun → **Settings → Connections → Push notifications**:
- [ ] Create 3 push notifications (one per trigger):
  - Title: "Booking Confirmed" | Trigger: Booking confirmed | URL: `https://clientdomain.com/api/bokun/webhook`
  - Title: "Booking Cancelled" | Trigger: Booking cancelled | URL: `https://clientdomain.com/api/bokun/webhook`
  - Title: "Booking Updated"   | Trigger: Booking updated   | URL: `https://clientdomain.com/api/bokun/webhook`
- [ ] Verify in Supabase → Table Editor → `bokun_sync_log` after a test booking

> **Note**: Bókun push notifications are unsigned (no secret field in their UI). The webhook route accepts all POSTs by default. Setting `BOKUN_WEBHOOK_SECRET` in env will enable HMAC-SHA256 signature enforcement if Bókun adds signing support later.

## 8. Vercel Deployment

```bash
git remote set-url origin <new-client-repo>
git push -u origin main
```

In Vercel:
- [ ] Import repository
- [ ] Add all environment variables
- [ ] Deploy
- [ ] Add custom domain → update DNS

## 9. Post-Deployment Verification

- [ ] Landing page loads in all 5 locales (`/en`, `/hr`, `/de`, `/it`, `/nl`)
- [ ] Tour detail pages load with correct content
- [ ] `/api/bokun/availability?tourId={slug}&date={YYYY-MM-DD}` returns slots (not 500)
- [ ] Booking form completes successfully (test booking in Bókun sandbox)
- [ ] Webhook received in Bókun dashboard after test booking
- [ ] Operator login works → all dashboard pages load
- [ ] Security headers present (check with [securityheaders.com](https://securityheaders.com))
- [ ] Google Maps displays correctly on PracticalInfo + tour meeting point pages
