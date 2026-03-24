# Security

## Auth Flow (Operator Dashboard)

```
User visits /{locale}/operator/dashboard
    ↓
src/proxy.ts middleware runs
    ↓
Reads Supabase session from cookies (@supabase/ssr)
    ↓
No session → redirect to /{locale}/operator/login?redirect=...
    ↓
Login form → supabase.auth.signInWithPassword()
    ↓
Supabase sets HttpOnly session cookie
    ↓
Future requests: middleware reads cookie, session valid → allow
```

**Login page**: `src/app/[locale]/operator/login/page.tsx`
**Middleware**: `src/proxy.ts` (guards all `/{locale}/operator/*` except `/login`)
**Logout**: Dashboard sidebar calls `supabase.auth.signOut()`

## Bókun API Security

| Threat | Mitigation |
|--------|-----------|
| Credential exposure | `BOKUN_API_KEY` / `BOKUN_SECRET_KEY` never in `NEXT_PUBLIC_*` |
| Request forgery | HMAC-SHA1 signature on every request (timestamp + method + path) |
| Replay attacks | Timestamp in signing string; Bókun rejects stale requests |
| Product ID hijacking | **API route overrides client-supplied `bokunProductId` with server config value** |
| Webhook spoofing | HMAC-SHA256 `verifyWebhookSignature()` — enforced when `BOKUN_WEBHOOK_SECRET` is set; skipped otherwise (Bókun push notifications are unsigned) |
| Status injection | Webhook `booking.updated` validates against allowlist: `confirmed/cancelled/pending/completed` |

## Input Validation (Booking API)

| Field | Validation |
|-------|-----------|
| `date` | Regex `YYYY-MM-DD` + `isValidFutureDate()` (real date, not in the past) |
| `guests` | `1 ≤ guests ≤ tour.maxGuests` (uses server config, not hardcoded) |
| `email` | `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` |
| `bokunProductId` | Accepted from client but overridden — `tour.bokunProductId` always used |

## HTTP Security Headers (`next.config.ts`)

```
X-Frame-Options:          DENY
X-Content-Type-Options:   nosniff
Referrer-Policy:          strict-origin-when-cross-origin
Permissions-Policy:       camera=(), microphone=(), geolocation=(self), payment=()
Content-Security-Policy:  (see below)
```

CSP allows:
- Scripts: `'self' 'unsafe-inline'` (Next.js hydration) + `maps.googleapis.com` + `maps.gstatic.com`
- Styles: `'self' 'unsafe-inline'` + `fonts.googleapis.com`
- Fonts: `fonts.gstatic.com`
- Images: `self data: blob:` + Unsplash + Google Maps + `*.supabase.co`
- Connect: Supabase (https + wss) + Google Maps + `api.bokun.io`
- `frame-ancestors: 'none'` (equivalent to X-Frame-Options)

## Supabase Security

| Rule | Detail |
|------|--------|
| RLS enabled | All 4 tables have Row Level Security |
| No permissive policies | Only `SUPABASE_SECRET_KEY` can read/write (via API routes) |
| Admin client | `createAdminClient()` bypasses RLS — only used server-side |
| Browser client | `createClient()` uses publishable key — respects RLS |
| Session cookies | HttpOnly, managed by `@supabase/ssr` |

## What NOT to Do

- Never add `NEXT_PUBLIC_` to `BOKUN_API_KEY`, `BOKUN_SECRET_KEY`, `SUPABASE_SECRET_KEY`
- Never call `createAdminClient()` from a `"use client"` component
- Never trust `bokunProductId` from the client POST body — always override from `tour.bokunProductId`
- Never install `@radix-ui/*` packages (use `@base-ui/react`)
