# Environment Variables

Template file: `.env.local.example`

## All Variables

| Variable | Public? | Required | Purpose | Used In |
|----------|---------|----------|---------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Yes | Supabase project URL | `src/lib/supabase/*`, `src/proxy.ts` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | ✅ | Yes | Supabase publishable key (RLS-protected) | `src/lib/supabase/*`, `src/proxy.ts` |
| `SUPABASE_SECRET_KEY` | 🔒 | Yes | Admin key — bypasses RLS | `src/lib/supabase/server.ts` (createAdminClient) |
| `BOKUN_API_KEY` | 🔒 | Yes | Bókun API access key | `src/lib/bokun.ts` |
| `BOKUN_SECRET_KEY` | 🔒 | Yes | Bókun HMAC-SHA1 signing key | `src/lib/bokun.ts` |
| `BOKUN_WEBHOOK_SECRET` | 🔒 | Yes | Bókun webhook HMAC-SHA256 secret | `src/lib/bokun.ts` (verifyWebhookSignature) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | ✅ | Yes | Google Maps embed | `PracticalInfo`, `TourMeetingPoint` |
| `NEXT_PUBLIC_APP_URL` | ✅ | Yes | Canonical URL for SEO | `src/app/[locale]/(public)/layout.tsx` |

## Rules

**🔒 Server-only variables** must NEVER have `NEXT_PUBLIC_` prefix. They are read only in:
- API route handlers (`src/app/api/**/route.ts`)
- `src/lib/bokun.ts` (called only from API routes)
- `src/lib/supabase/server.ts` (server components and API routes)
- `src/proxy.ts` (middleware)

**✅ Public variables** are safe in browser bundles — they contain no secrets and all access is RLS-protected.

## Where to Get Each Value

| Variable | Source |
|----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | Supabase Dashboard → Project Settings → API → Publishable key (`sb_publishable_...`) |
| `SUPABASE_SECRET_KEY` | Supabase Dashboard → Project Settings → API → Secret key (`sb_secret_...`) |
| `BOKUN_API_KEY` | Bókun → Settings → Connections → API Keys → Access Key |
| `BOKUN_SECRET_KEY` | Bókun → Settings → Connections → API Keys → Secret Key |
| `BOKUN_WEBHOOK_SECRET` | Bókun → Settings → Webhooks → (set a secret, use same value here) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Cloud Console → APIs & Services → Credentials |
| `NEXT_PUBLIC_APP_URL` | Your production domain, e.g. `https://terraquads.com` |

## Example `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...

BOKUN_API_KEY=26be5c621ae14b148c0087bc4eab134d
BOKUN_SECRET_KEY=c77491d2f5cc4584bf8864257119cad0
BOKUN_WEBHOOK_SECRET=your-webhook-secret

NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSy...
NEXT_PUBLIC_APP_URL=https://terraquads.com
```

## See Also
→ [Useful Links](../useful-links.md) — Supabase API keys reference and Bókun API documentation
