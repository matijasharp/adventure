# Useful Links

## Bókun API

### REST v2 Local Spec
The full OpenAPI spec is saved locally at `docs/api-docs.bokun.dev/rest-v2.yaml` (7424 lines).
Key schema locations:
- **ExperienceComponentsDto** — line 5008 (create/update experience fields)
- **ExperienceCategoryDto** enum — line 4792 (e.g. `ATV_OR_QUAD_TOUR`, `ADVENTURE`, `HIKING`)
- **ExperienceDifficultyDto** enum — line 5332 (`VERY_EASY` | `EASY` | `MODERATE` | `CHALLENGING` | `DEMANDING` | `EXTREME`)
- **ExperienceCutoffTypeDto** enum — line 5315
- **DurationDto** — line 4294 (all 4 fields: `hours`, `minutes`, `days`, `weeks` — all required)

### Standard Booking API (What this project uses — Mode A)
- [REST v1 API Docs](https://api-docs.bokun.dev/rest-v1) — availability, bookings, cancel, activity details. Auth: HMAC-SHA1
- [REST v2 API Docs](https://api-docs.bokun.dev/rest-v2) — experience products create/update. Auth: HMAC-SHA1 (same base URL `api.bokun.io`)
- [Booking API RESTful Reference (bokun.dev)](https://bokun.dev/booking-api-restful/vU6sCfxwYdJWd1QAcLt12i) — newer OAuth-based API (NOT what this project uses)
- [Using Bókun's API and Web Services](https://docs.bokun.io/en/articles/327-using-bokun-s-api-and-web-services) — API keys setup, 1.5% booking fee note, demo environment

### Channel Manager API (Mode B — NOT used in this project)
- [Channel Manager API Overview](https://docs.bokun.io/en/articles/326-channel-manager-api) — for operators with their OWN reservation system who want to push availability INTO Bókun for OTA distribution. Requires formal partnership: `channelmanager@bokun.io`
- [API Connectivity & Partners Category](https://docs.bokun.io/en/categories/72-api-connectivity-partners)

### OTA Connections (via Bókun back-office — no code required)
OTA distribution (GetYourGuide, Viator, Expedia, Airbnb) is configured in the Bókun back-office under Settings → Channels.
When bookings arrive from OTAs, Bókun sends webhooks to `/api/bokun/webhook`.
- GetYourGuide — 5 support articles in Bókun help center
- Viator — 11 support articles in Bókun help center
- Expedia — 2 connection guides
- Airbnb, Klook, Civitatis, TUI Musement, Tiqets

### Important Notes
- API usage has a **1.5% booking fee** per booking (per Bókun docs)
- A demo/sandbox environment is available — ask Bókun support
- REST v1 and REST v2 both use HMAC-SHA1 auth on `api.bokun.io`
- The newer `bokun.dev` Booking API uses OAuth — different auth, not used here

## Supabase

- [API Keys Guide](https://supabase.com/docs/guides/api/api-keys) — publishable key (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`) vs secret key (`SUPABASE_SECRET_KEY`)
- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [SSR Auth with Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs)
