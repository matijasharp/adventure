# Session Changelog

Record of changes made each development session. Most recent first.

---

## Session 7 — 2026-03-17

### Fix: Availability Crash + 2-Way Bókun Sync Hardening

**Summary**: Fixed `a.date.localeCompare is not a function` crash in the availability modal, surfaced silent Bókun sync failures as a visible dashboard warning, and added `max_guests` to the fields synced to Bókun on tour edit.

### Fixes

- **`src/lib/bokun.ts`** — `getAvailabilityRange()`:
  - **Bug**: Bókun's range-availability response may include a `date` field as a number (e.g. `20260317` integer). The code used it directly as a Map key; after grouping, `a.date` was a number at runtime → `.localeCompare` threw `TypeError`.
  - **Fix**: Coerce date to string immediately: `const date = rawDate ? String(rawDate) : "";`. Sort comparator also made defensive: `String(a.date).localeCompare(String(b.date))`.
  - Added `console.log("[bokun] getAvailabilityRange raw response: ...")` (server-side, first 500 chars) to allow confirming actual Bókun response shape during testing.

- **`src/lib/bokun.ts`** — `updateBokunActivity()`:
  - Added `maxGuests?: number` to `BokunUpdateActivityParams`.
  - Maps to `body.capacity` in the REST v2 PUT body (`ExperienceComponentsDto`).

- **`src/app/api/operator/tours/[id]/route.ts`**:
  - Added `if (body.max_guests !== undefined) syncParams.maxGuests = Number(body.max_guests);` to the Bókun sync block. `max_guests` was previously saved to Supabase but never pushed to Bókun.

- **`src/components/dashboard/ToursTable.tsx`** — `handleEditSave()`:
  - **Bug**: Server returns HTTP 200 even on Bókun sync failure (body contains `bokunSyncError`). Client only checked `!res.ok`, so sync failures were completely invisible.
  - **Fix**: After save, checks `data.bokunSyncError` — if present, shows an amber banner: *"Tour saved locally. Bókun sync failed: [reason]"*. Banner auto-dismisses after 8 seconds or can be closed manually.

**Files changed**: `src/lib/bokun.ts`, `src/app/api/operator/tours/[id]/route.ts`, `src/components/dashboard/ToursTable.tsx`, `docs/architecture/api.md`, `docs/dev/changelog.md`

---

## Session 6 — 2026-03-17

### Fix: Bókun HMAC-SHA1 Authentication — Three Signing Bugs

**Summary**: Diagnosed and fixed three bugs in `buildBokunHeaders()` that caused 401 "Invalid API key" on every Bókun API call. Confirmed by cross-referencing the official Bókun PHP authenticator library and multiple GitHub implementations.

### Fixes

- **`src/lib/bokun.ts`** — `buildBokunHeaders()`:
  1. **Wrong header name**: `X-Bokun-AccessKey-Id` → `X-Bokun-AccessKey` (no `-Id` suffix). This was the primary cause — Bókun couldn't find the access key header.
  2. **Wrong date format**: `new Date().toUTCString()` (RFC 1123) → `new Date().toISOString().replace("T", " ").slice(0, 19)` (UTC `yyyy-MM-dd HH:mm:ss`).
  3. **Wrong signing separators**: `\`${date}\n${apiKey}\n${METHOD}\n${path}\`` → plain concatenation `\`${date}${apiKey}${METHOD}${path}\`` (no `\n`, query string included per spec).
- **`docs/architecture/api.md`**: Updated auth section with correct header names, date format, and signing string spec.

**Confirmed correct auth headers:**
```
X-Bokun-Date:      2026-03-17 14:30:45
X-Bokun-AccessKey: {access key}
X-Bokun-Signature: {base64 HMAC-SHA1}
```
Signing string: `date + apiKey + METHOD + path` (plain concat, query string included)

**Files changed**: `src/lib/bokun.ts`, `docs/architecture/api.md`, `docs/dev/changelog.md`

---

## Session 5 — 2026-03-17

### Fix + Feature: Bókun Auth, Tour Linking Auto-Fetch

**Summary**: Fixed Bókun REST v2 "Invalid API key" (was using wrong auth method), redesigned the "Link Existing Bókun ID" wizard to auto-fetch all experience data from Bókun, and fixed missing fields in the tour save flow.

### Fixes

- **`src/lib/bokun.ts`**: Removed the v2 plain-header branch (`access-key`/`secret-key`). Both REST v1 and v2 now use the same HMAC-SHA1 signing (`X-Bokun-Date`, `X-Bokun-AccessKey-Id`, `X-Bokun-Signature`). The `rest-v2.yaml` spec claims plain headers, but HMAC-SHA1 is what works in practice.
- **`src/app/api/operator/tours/route.ts`** (POST): Now saves `tagline` and `is_featured` to Supabase (migration 002 added these columns — they were being silently dropped). Strips non-numeric characters from `bokun_product_id` server-side to handle `#`-prefixed input.
- **`src/components/dashboard/ToursTable.tsx`**: Bókun Product ID input in link mode now strips all non-numeric characters on change (`#1177498` → `1177498`).

### Feature: Link Existing Bókun ID — Auto-Fetch Wizard

- **`src/lib/bokun.ts`**: Added `BokunActivityDetails` type + `fetchBokunActivityDetails(bokunProductId)` function. Fetches `/activity.json/{id}` and returns: title, description, durationHours (from `durationInMinutes`), maxGuests, difficulty (mapped from Bókun enum to UI values), category (first `systemCategory` code), and pricePerPerson (from first rate). `getActivityDetails()` is now a thin wrapper around this.
- **`src/app/api/operator/bokun/activity/route.ts`**: Added `GET ?id={bokunProductId}` handler — server-side proxy that calls `fetchBokunActivityDetails` and returns the result. Protects API keys (never exposed to browser).
- **`src/components/dashboard/ToursTable.tsx`**: "Link Existing Bókun ID" mode completely redesigned from a 3-step wizard to a single-step auto-fetch flow:
  - **Phase A**: Enter numeric Bókun Product ID → press Enter or click "Fetch →" → calls `GET /api/operator/bokun/activity?id=`
  - **Phase B**: Shows a "Synced from Bókun" card (title, duration, max guests, difficulty, price). Only manual inputs: slug (auto-generated from title, editable), price per person (pre-filled from Bókun rates), tagline, featured toggle.
  - Footer: "← Re-fetch" (goes back to Phase A) and "Link Tour" (saves to DB).
  - Create mode (3-step wizard) is unchanged.

**Files changed**: `src/lib/bokun.ts`, `src/app/api/operator/bokun/activity/route.ts`, `src/app/api/operator/tours/route.ts`, `src/components/dashboard/ToursTable.tsx`, `docs/architecture/api.md`, `docs/dev/changelog.md`

---

## Session 4 — 2026-03-17

### Fix: Supabase Key Migration + Webhook 401 + Migration RPC + Docs

**Summary**: Migrated from legacy Supabase API keys to the new publishable/secret key system, fixed a webhook 401 caused by a placeholder env var, added missing RPC function to the DB migration, and fully updated all documentation.

### Fixes

- **`src/lib/supabase/server.ts`**: Renamed env var `SUPABASE_SERVICE_ROLE_KEY` → `SUPABASE_SECRET_KEY` in `createAdminClient()`. Added runtime guard — throws with a clear developer message if `SUPABASE_SECRET_KEY` is not set (previously failed silently with "Invalid API key" from Supabase).
- **`src/app/api/bokun/webhook/route.ts`**: Webhook was returning 401 for all incoming Bókun events. Root cause: `BOKUN_WEBHOOK_SECRET=your-bokun-webhook-secret` in `.env` was non-empty → `verifyWebhookSignature()` was being called and failing. Fix: (1) commented out the placeholder in `.env`; (2) made signature verification conditional — only enforced when `BOKUN_WEBHOOK_SECRET` is actually set. Bókun push notifications are unsigned, so this is the correct default behaviour.
- **`src/app/layout.tsx`**: Removed `<html>` / `<body>` from root layout to fix React hydration mismatch. Root layout is now a minimal passthrough; `LocaleLayout` (`src/app/[locale]/layout.tsx`) owns the single `<html lang={locale} className="dark scroll-smooth">` element.

### Migration

- **`supabase/migrations/001_initial.sql`**: Added `increment_customer_stats(p_customer_id UUID, p_amount INTEGER)` PL/pgSQL function. This RPC is called by `/api/bokun/bookings` after each booking to atomically update `customers.total_bookings` and `customers.total_spent`. Was missing from the initial migration.

### Env / Config

- **`.env.local`**: Added `SUPABASE_SECRET_KEY=sb_secret_...` (real value). Added commented-out `BOKUN_WEBHOOK_SECRET` placeholder.
- **`.env`** (template): Commented out all placeholder sensitive values (`SUPABASE_SECRET_KEY`, `BOKUN_WEBHOOK_SECRET`). Updated variable names to new Supabase key format.
- **`.env.local.example`**: Updated `NEXT_PUBLIC_SUPABASE_ANON_KEY` → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`, `SUPABASE_SERVICE_ROLE_KEY` → `SUPABASE_SECRET_KEY`. Updated placeholder values to `sb_publishable_...` / `sb_secret_...` format.

### Docs

- **`docs/useful-links.md`** (new): Bókun REST API docs, Booking API reference, Bókun web services guide, Supabase API keys guide.
- **`docs/architecture/env.md`**: Updated all variable names to new Supabase key format. Updated "Where to Get Each Value" section. Added See Also → useful-links.md.
- **`docs/architecture/api.md`**: Added See Also → useful-links.md.
- **`docs/architecture/database.md`**: Updated Clients table (`ANON_KEY` → `PUBLISHABLE_DEFAULT_KEY`, `SERVICE_ROLE_KEY` → `SECRET_KEY`). Updated RLS section.
- **`docs/architecture/security.md`**: Updated Supabase key references. Updated webhook spoofing row to reflect conditional verification. Updated "What NOT to Do".
- **`docs/architecture/routes.md`**: Webhook auth column updated to "HMAC-SHA256 (optional)". Layout Hierarchy updated to note root layout passthrough.
- **`docs/dev/setup.md`**: Updated env example to new key names. Added See Also → useful-links.md.
- **`docs/dev/client-setup.md`**: Updated Section 5 env var names. Rewrote Section 7 (Bókun Webhook) to use "Push notifications" (correct Bókun UI path) with all 3 triggers and verification note.

**Files changed**: `src/lib/supabase/server.ts`, `src/app/api/bokun/webhook/route.ts`, `src/app/layout.tsx`, `supabase/migrations/001_initial.sql`, `.env.local`, `.env`, `.env.local.example`, `docs/useful-links.md` (new), `docs/architecture/env.md`, `docs/architecture/api.md`, `docs/architecture/database.md`, `docs/architecture/security.md`, `docs/architecture/routes.md`, `docs/dev/setup.md`, `docs/dev/client-setup.md`, `docs/dev/changelog.md`

---

## Session 3 — 2026-03-16

### Feature: Tour Management Dashboard + Supabase-Driven Tour Data

**Summary**: Added full tour CRUD to the operator dashboard and made the public website read tours from Supabase instead of static config.

### New Files
- **`src/app/api/operator/tours/route.ts`**: `GET` (list all tours) + `POST` (create tour, best-effort Bókun ID validation).
- **`src/app/api/operator/tours/[id]/route.ts`**: `PUT` (update any tour fields) + `DELETE` (soft-deactivate: sets `is_active = false`).
- **`src/app/api/operator/tours/[id]/availability/route.ts`**: `GET` — fetches 30-day Bókun availability for a tour by UUID. All operator routes check Supabase session (401 if unauthenticated).
- **`src/components/dashboard/ToursTable.tsx`**: Client component with full CRUD table — create/edit modals, activate/deactivate toggle, per-tour availability modal (fetches live from Bókun).
- **`src/app/[locale]/operator/(dashboard)/tours/page.tsx`**: Dashboard tours management page. Server component fetches initial tours from Supabase and mounts `ToursTable`.

### Modified Files
- **`src/lib/bokun.ts`**: Added `getActivityDetails(bokunProductId)` — validates a Bókun product ID (returns `null` on 404). Added `getAvailabilityRange(bokunProductId, startDate, endDate)` — fetches multi-day availability, grouped by date.
- **`src/lib/tour-data.ts`**: Added `import "server-only"`. Added `getToursFromDB()` (all active tours from Supabase, falls back to `clientConfig.tours`). Added `getTourConfigFromDB(slug)` (single tour from Supabase, returns null if not found).
- **`src/components/dashboard/DashboardSidebar.tsx`**: Added **Tours** nav item (Map icon, `/{locale}/operator/tours`).
- **`src/components/sections/TourPackages.tsx`**: Accepts optional `tourData?: { slug, pricePerPerson }[]` prop. If provided: filters to only active slugs returned from DB, overrides hardcoded prices with DB values. Backward-compatible — omitting prop uses hardcoded fallbacks.
- **`src/app/[locale]/(public)/page.tsx`**: Made async. Calls `getToursFromDB()` server-side and passes `tourData` to `TourPackages`.
- **`src/app/[locale]/(public)/tours/[slug]/page.tsx`**: `generateMetadata` and `TourDetailPage` now call `getTourConfigFromDB(slug)` first; fall back to `getTourBySlug()` from config if Supabase returns null.
- **`messages/{en,hr,de,it,nl}.json`**: Added `operator.sidebar.tours` key ("Tours" / "Ture" / "Touren" / "Tour" / "Tours").

**Files changed**: `src/lib/bokun.ts`, `src/lib/tour-data.ts`, `src/components/dashboard/ToursTable.tsx` (new), `src/components/dashboard/DashboardSidebar.tsx`, `src/app/api/operator/tours/route.ts` (new), `src/app/api/operator/tours/[id]/route.ts` (new), `src/app/api/operator/tours/[id]/availability/route.ts` (new), `src/app/[locale]/operator/(dashboard)/tours/page.tsx` (new), `src/components/sections/TourPackages.tsx`, `src/app/[locale]/(public)/page.tsx`, `src/app/[locale]/(public)/tours/[slug]/page.tsx`, `messages/en.json`, `messages/hr.json`, `messages/de.json`, `messages/it.json`, `messages/nl.json`

---

## Session 2 — 2026-03-16

### Bókun API Security Audit & Hardening

**Summary**: Full audit of Bókun integration. Fixed 1 critical security vulnerability, 2 logic bugs, and added hardening across the API surface. TypeScript passes clean.

### Critical Fix
- **`src/app/api/bokun/bookings/route.ts`**: Client-supplied `bokunProductId` was being used directly in the Bókun API call. An attacker could send any product ID to create bookings on arbitrary products. **Fix**: Route now always uses `tour.bokunProductId` from server config — client value is checked for presence only (renamed `_clientProductId`).

### Logic Fixes
- **`src/app/api/bokun/bookings/route.ts`**: Guest count was validated against hardcoded `20`. Now validated against `tour.maxGuests` from server config (e.g., 4 for private-vip-ride). Tour lookup moved before guest validation.
- **`src/app/api/bokun/bookings/route.ts`**: Added date validation — date must be a real calendar date (not "2026-13-45") and must not be in the past.
- **`src/app/api/bokun/availability/route.ts`**: Same date validation applied.

### Security Hardening
- **`src/lib/bokun.ts`**: Exported `isValidFutureDate(dateStr)` utility — ISO round-trip check + UTC past-date guard.
- **`src/lib/bokun.ts`**: `participantBandId` is now `params.bokunParticipantBand ?? "DEFAULT"` (no longer hardcoded).
- **`src/app/api/bokun/webhook/route.ts`**: `booking.updated` handler now validates status against whitelist `[confirmed, cancelled, pending, completed]`. Unknown statuses are logged and ignored.
- **`next.config.ts`**: Added full HTTP security headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`.

### Config Changes
- **`src/config/client.config.ts`**: Added `bokunParticipantBand?: string` to `TourConfig` interface. All 3 tours set to `"DEFAULT"` (update to real band name, e.g. `"ADULT"`, from Bókun back-office).
- **`src/types/tour.ts`**: Added `bokunParticipantBand?: string` to `BookingRequest`.

**Files changed**: `src/lib/bokun.ts`, `src/types/tour.ts`, `src/config/client.config.ts`, `src/app/api/bokun/availability/route.ts`, `src/app/api/bokun/bookings/route.ts`, `src/app/api/bokun/webhook/route.ts`, `next.config.ts`

---

## Session 1 — Initial Build

### Full Project Scaffold

**Summary**: Built the complete adventure tour operator boilerplate from scratch.

- Next.js 16 App Router setup with TypeScript strict mode
- Tailwind v4 + custom design system (dark theme, amber CTA, sharp corners)
- 5-locale i18n via next-intl (en/hr/de/it/nl)
- 9-section landing page with GSAP ScrollTrigger animations
- Tour detail page with Bókun availability + booking flow
- Multi-step booking form (TourBookingPanel) with confirmation modal
- Operator dashboard: login, overview, bookings, calendar, customers
- Supabase SSR auth + PostgreSQL schema (4 tables, RLS)
- Bókun API client with HMAC-SHA1 auth + webhook verification
- API routes: availability, bookings, webhook, dashboard data
- Security headers (CSP), middleware auth guard
- Deployment docs + environment template

---

## Session Log Format

When adding a new entry, use this structure:

```markdown
## Session N — YYYY-MM-DD

### [Category: Feature / Fix / Refactor / Docs]

**Summary**: One sentence description.

### Changes
- **`path/to/file.ts`**: What changed and why.

**Files changed**: comma-separated list
```
