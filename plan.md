# Terra Quads — Implementation Plan

> **Last updated**: 2026-03-17 (Session 4)
> For session-by-session change history see `docs/dev/changelog.md`

---

## Current Status

| Phase | Description | Status |
|-------|-------------|--------|
| 0 | Foundation (Supabase, config, types, env) | ✅ Complete |
| 1 | Landing page sections (all 9, GSAP animated, translated) | ✅ Complete |
| 2 | Tour detail page + booking flow | ✅ Complete |
| 3 | Bókun API layer (availability, bookings, webhook) | ✅ Complete |
| 4 | Operator auth + dashboard (login, KPIs, bookings, calendar, customers) | ✅ Complete |
| 5 | Boilerplate reusability (DEPLOYMENT.md, client.config.example.ts) | ✅ Complete |
| — | Security audit + hardening | ✅ Complete |
| — | Documentation structure (`docs/`) | ✅ Complete |
| — | Tour management dashboard + Bókun create activity API | ✅ Complete |
| 6 | Fix tour creation + missing DB columns | 🔴 Blocked |
| 7 | OTA channel tracking (bookings by source) | 📋 Planned |
| 8 | Content sync (push updates to Bókun) | 📋 Planned |
| 9 | Channel visibility UI per tour | 📋 Planned |

---

## Architecture Overview — Two Bókun Integration Modes

Understanding the correct model is critical before building.

### Mode A — Standard API (Current — What This Project Uses)
Bókun holds the inventory. We are a frontend + dashboard on top of Bókun.

```
[Our Frontend]  →  REST v1 pull availability   →  [Bókun holds inventory]
[Our Frontend]  →  REST v1 create booking      →  [Bókun]
[Our Dashboard] →  REST v2 create/update tour  →  [Bókun]
                                                     ↕  (Bókun native marketplace connections)
                ←  webhooks (all channels)     ←  [GetYourGuide, Viator, Expedia, Airbnb]
```

**OTA distribution**: Handled by Bókun natively. Operator connects their Bókun account to OTAs in the Bókun back-office (Settings → Channels). **No code required for this.** When OTA bookings come in, Bókun sends webhooks to our system.

### Mode B — Channel Manager API (Future / Different product)
Our system is the source of truth. Bókun is a pure distribution layer.

```
[Our System]    →  push availability           →  [Bókun]  →  [OTAs]
[Our System]    ←  booking webhooks            ←  [Bókun]  ←  [OTAs]
```

**Requires**: Formal partnership — contact `channelmanager@bokun.io`. Only needed if the operator has their OWN reservation system they don't want to replace. Not needed for this project.

**Conclusion**: This project uses Mode A. To get full OTA distribution, the operator connects Bókun to OTAs in the back-office — no Channel Manager API required.

---

## Phase 6 — Fix Tour Creation (IMMEDIATE)

### Root Cause Analysis

The create wizard in `ToursTable.tsx` calls:
1. `POST /api/operator/bokun/activity` → calls `createBokunActivity()` → `POST /restapi/v2.0/experience` on Bókun
2. Then inserts into Supabase with `tagline` and `is_featured` fields

**Identified issues:**

| # | Issue | File | Impact |
|---|-------|------|--------|
| 1 | `tours` table missing `tagline TEXT` and `is_featured BOOLEAN` columns | DB migration | INSERT fails with column-not-found error |
| 2 | `createBokunActivity()` calls `/restapi/v2.0/experience` — endpoint must be validated against real Bókun REST v2 docs | `src/lib/bokun.ts:340` | 404 if path wrong |
| 3 | If Bókun creation fails, entire flow fails — no fallback | `src/app/api/operator/bokun/activity/route.ts:77` | Can't create tour without live Bókun credentials |
| 4 | `plan.md` had wrong env var names (`ANON_KEY` / `SERVICE_ROLE_KEY` instead of real names) | `plan.md` | Misleads setup |

### Fix Steps

**Step 6.1 — DB Migration** (add missing columns to `tours` table)
```sql
ALTER TABLE tours ADD COLUMN IF NOT EXISTS tagline TEXT DEFAULT '';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;
```
File: new migration `supabase/migrations/002_add_tour_tagline_featured.sql`

**Step 6.2 — Verify Bókun REST v2 endpoint**
Confirm `/restapi/v2.0/experience` is the correct path (or correct it).
Also confirm HMAC-SHA1 auth works for REST v2 (same as v1 — likely yes, same `api.bokun.io` base).

**Step 6.3 — Add fallback for Bókun failure**
If `createBokunActivity()` fails (e.g. credentials not yet set up), allow saving to Supabase with `bokun_product_id = null`. Operator can link Bókun ID later via the edit modal.
This unblocks tour creation during initial setup before Bókun credentials are live.

**Step 6.4 — Update DB schema doc**
Add `tagline` and `is_featured` to `docs/architecture/database.md`.

---

## Phase 7 — OTA Channel Tracking (Bookings by Source)

### Goal
The dashboard shows which channel every booking came from: direct, GetYourGuide, Viator, Expedia, Airbnb, etc.

### Current State
- `bookings.source` column already exists: `direct | bokun | getyourguide | viator | manual`
- Webhook handler at `/api/bokun/webhook/route.ts` receives all bookings from all channels
- Webhook payload is stored raw in `bokun_sync_log.payload`

### What's Missing
1. Webhook handler doesn't parse `source` from Bókun payload and write it to `bookings.source`
2. KpiCards doesn't show channel breakdown
3. BookingsTable doesn't filter/show by channel

### Bókun Webhook Payload — Channel Fields to Extract
When Bókun sends a webhook, the payload includes booking source info.
Fields to look for (inspect live payloads via `bokun_sync_log`):
- `salesChannel` / `channelTitle` — e.g. "GetYourGuide", "Viator", "Direct"
- `agent` / `agentTitle` — reseller agent name
- `bookingSource` — direct / channel

Mapping logic (in webhook handler):
```ts
function extractSource(payload: Record<string, unknown>): string {
  const channel = String(payload.salesChannel ?? payload.channelTitle ?? "").toLowerCase();
  if (channel.includes("getyourguide") || channel.includes("gyg")) return "getyourguide";
  if (channel.includes("viator")) return "viator";
  if (channel.includes("expedia")) return "expedia";
  if (channel.includes("airbnb")) return "airbnb";
  if (channel.includes("klook")) return "klook";
  if (channel.includes("direct") || channel === "") return "direct";
  return "bokun"; // fallback
}
```

### Implementation Steps

**Step 7.1** — Parse booking source in webhook handler → write to `bookings.source`

**Step 7.2** — Add "Bookings by Channel" card to KpiCards
- Pie/bar breakdown: direct X%, GYG Y%, Viator Z%
- Revenue split per channel

**Step 7.3** — Add channel column + filter to BookingsTable
- Show source badge (Direct, GetYourGuide, Viator, etc.) on each row
- Filter dropdown: All Channels / Direct / GetYourGuide / Viator / Expedia / Other

**Step 7.4** — Dashboard overview page: add channel performance section
```
Channel         Bookings    Revenue    Avg Booking
Direct          45          €3,600     €80
GetYourGuide    23          €2,070     €90 (+Bókun fee)
Viator          18          €1,440     €80
Expedia          4          €400       €100
```

---

## Phase 8 — Content Sync (Push Tour Updates to Bókun)

### Goal
When operator edits a tour in the dashboard, changes sync to Bókun automatically (title, description, pricing, capacity). This keeps Bókun (and thus all OTAs) in sync with the dashboard.

### Current State
- Create: `createBokunActivity()` exists ✅
- Update: no `updateBokunActivity()` function ❌
- The edit modal (`PUT /api/operator/tours/[id]`) only updates Supabase, not Bókun

### Implementation Steps

**Step 8.1** — Add `updateBokunActivity(bokunProductId, params)` to `src/lib/bokun.ts`
```ts
// PATCH or PUT /restapi/v2.0/experience/{id}
// Params: same shape as createBokunActivity but all optional
```

**Step 8.2** — Add `bokun_synced_at TIMESTAMPTZ` column to `tours` table
```sql
ALTER TABLE tours ADD COLUMN IF NOT EXISTS bokun_synced_at TIMESTAMPTZ;
```

**Step 8.3** — Wire into `PUT /api/operator/tours/[id]`
After saving to Supabase, call `updateBokunActivity()` → update `bokun_synced_at` on success.

**Step 8.4** — Show sync status in tour edit modal
- "Last synced to Bókun: 2 hours ago"
- Manual "Sync Now" button for force-push

**Step 8.5** — Handle Bókun update failures gracefully
If Bókun update fails, save to Supabase anyway but mark `bokun_synced_at = null`.
Show "Out of sync" warning badge in ToursTable.

---

## Phase 9 — Channel Visibility UI Per Tour

### Goal
Dashboard shows which OTAs each tour is listed on, and per-tour revenue by channel.

### Constraint
The Bókun REST v1 API does not expose which OTAs a product is connected to.
Channel connections are managed in Bókun back-office (Settings → Channel Manager → Products).
**We manage this as metadata in our DB, not via API.**

### Implementation Steps

**Step 9.1** — Add `channels JSONB` column to `tours` table
```sql
ALTER TABLE tours
ADD COLUMN IF NOT EXISTS channels JSONB DEFAULT
  '{"getyourguide": false, "viator": false, "expedia": false, "airbnb": false, "klook": false}';
```

**Step 9.2** — Add "Distribution Channels" section to tour edit modal
Checkboxes: GetYourGuide ☑ / Viator ☐ / Expedia ☐ / Airbnb ☐ / Klook ☐
Note: "Actual OTA connection must be enabled in Bókun back-office. These checkboxes track which channels are live."

**Step 9.3** — Show channel badges in ToursTable row
Small icons/badges: GYG | Viator | Direct for each tour

**Step 9.4** — Per-tour channel analytics panel
In the availability/detail modal: show bookings by channel for that specific tour.

---

## Phase 10 — Channel Manager API (Long-term / Optional)

**Only relevant if** the operator wants to replace Bókun as their booking system but keep Bókun for OTA distribution.

### When to Pursue
- Operator has 10,000+ bookings/year and wants to reduce Bókun 1.5% API booking fees
- Operator wants full ownership of availability/booking logic
- Operator already has another reservation system

### What It Requires
1. Email `channelmanager@bokun.io` — formal partnership required
2. Separate CM API credentials (different from standard API keys)
3. Build availability push endpoint: our system → Bókun (REST v2 `availabilities/push`)
4. Handle CM-specific webhook format (different from standard booking webhooks)
5. Our system becomes the inventory source of truth

**Not recommended** for most tour operators using this boilerplate.

---

## Immediate Action Items (This Session)

| # | Action | File(s) | Priority |
|---|--------|---------|----------|
| 1 | Run DB migration — add `tagline`, `is_featured` to tours | `supabase/migrations/002_...sql` | 🔴 Critical |
| 2 | Test `/api/operator/bokun/activity` — check real Bókun error from REST v2 | `src/lib/bokun.ts` | 🔴 Critical |
| 3 | Add null bokun_product_id fallback in activity route | `src/app/api/operator/bokun/activity/route.ts` | 🔴 Critical |
| 4 | Parse booking source in webhook handler | `src/app/api/bokun/webhook/route.ts` | 🟡 High |
| 5 | Add channel breakdown to KpiCards | `src/components/dashboard/KpiCards.tsx` | 🟡 High |
| 6 | Update useful-links.md with REST v2 docs | `docs/useful-links.md` | 🟢 Low |

---

## Known Issues — Documentation vs Code Mismatches

| Location | Issue |
|----------|-------|
| `plan.md` (old) | Wrong env var names: `SUPABASE_ANON_KEY` (should be `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`) and `SUPABASE_SERVICE_ROLE_KEY` (should be `SUPABASE_SECRET_KEY`) |
| `docs/architecture/database.md` | Missing `tours.tagline`, `tours.is_featured` columns (exist in code, not in docs or migration) |
| `docs/architecture/api.md` | Does not document `/api/operator/bokun/activity` route |
| `docs/useful-links.md` | Missing REST v2 docs link, Channel Manager vs Booking API distinction unclear |
| `docs/architecture/api.md` | `createBokunActivity()` documented in api.md under "Exported Functions" but endpoint path needs validation |

---

## Architecture Reference

### Tech Stack
See `docs/architecture/stack.md`

### Design System
See `docs/design/tokens.md` and `docs/design/animations.md`

### Key Files

| Concern | File |
|---------|------|
| Client brand + tour config | `src/config/client.config.ts` |
| Tour translations + DB functions | `src/lib/tour-data.ts` |
| Bókun API client | `src/lib/bokun.ts` |
| Auth middleware | `src/proxy.ts` |
| DB schema | `supabase/migrations/001_initial.sql` |
| i18n strings | `messages/{en,hr,de,it,nl}.json` |
| Tour CRUD component | `src/components/dashboard/ToursTable.tsx` |
| Operator tour API routes | `src/app/api/operator/tours/` |
| Bókun create activity route | `src/app/api/operator/bokun/activity/route.ts` |

---

## Design System

### Colors
| Token | Value | Use |
|-------|-------|-----|
| `--background` | `#0E1116` | Page background |
| `--secondary` | `#151A20` | Card backgrounds |
| `--primary` | `#C97A2B` | CTA buttons, highlights |
| `--accent` | `#B88A5A` | Secondary highlights |
| `--foreground` | `#EAE2D6` | Primary text |
| `--muted-foreground` | `#6F7863` | Secondary text |
| `--border` | `rgba(234,226,214,0.12)` | Borders |

### Typography
- Display / headings: **Outfit** (`font-display`) — loaded via `next/font/google`
- Body / UI: **Inter** (`font-sans`) — loaded via `next/font/google`
- Border radius: `0.25rem` — sharp/architectural, no `rounded-lg`

### Animation Pattern (GSAP — use in all sections)
```js
gsap.from(el, {
  y: 40, opacity: 0, duration: 0.8, stagger: 0.15, ease: "power2.out",
  scrollTrigger: { trigger: el, start: "top 80%" }
})
```
Always wrap in `gsap.context()` + call `ctx.revert()` on cleanup.

---

## Critical Rules

- **Never install `@radix-ui/*`** — use `@base-ui/react`
- **Never `NEXT_PUBLIC_` prefix** on `BOKUN_API_KEY`, `BOKUN_SECRET_KEY`, `SUPABASE_SECRET_KEY`
- **Tailwind v4** — config is in `globals.css` CSS variables, not `tailwind.config.js`
- **Middleware** is `src/proxy.ts`, not `middleware.ts` (Next.js 16)
- **Bókun `bokunProductId`** is always overridden server-side — never trust client-supplied value
- **Tour data** — `src/lib/tour-data.ts` is `server-only`. Only callable from server components or API routes.

---

## Environment Variables

| Variable | Public | Required | Purpose |
|----------|--------|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | ✅ | Yes | Supabase publishable key (replaces legacy anon key) |
| `SUPABASE_SECRET_KEY` | 🔒 | Yes | DB admin access — `sb_secret_...` format (API routes only) |
| `BOKUN_API_KEY` | 🔒 | Yes | Bókun API access key |
| `BOKUN_SECRET_KEY` | 🔒 | Yes | Bókun HMAC-SHA1 signing key |
| `BOKUN_WEBHOOK_SECRET` | 🔒 | Yes | Webhook HMAC-SHA256 validation |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | ✅ | Yes | Maps embed |

See `docs/architecture/env.md` for full detail and where to get each value.

---

## Landing Page Section Status

| Section | Status | Notes |
|---------|--------|-------|
| HeroSection | ✅ | Full-height, trust badges, CTA |
| WhyBookDirect | ✅ | 3 value prop cards |
| TourPackages | ✅ | Tour cards — prices + active state driven by Supabase |
| ImmersiveGallery | ✅ | 6-image grid |
| HowItWorks | ✅ | 4-step process |
| ReviewsSection | ✅ | 8 reviews with countries |
| SafetyAndTrust | ✅ | 4-column trust section |
| PracticalInfo | ✅ | FAQ + Google Maps |
| FinalCTA | ✅ | Bottom conversion section |
| StickyMobileCta | ✅ | Appears after 300px scroll (mobile) |
| SEO + hreflang | ✅ | All 5 locales in `generateMetadata` |
