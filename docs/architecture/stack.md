# Tech Stack

## Core Versions

| Layer | Package | Version | Notes |
|-------|---------|---------|-------|
| Framework | Next.js | 16.1.6 | App Router only. Middleware file = `src/proxy.ts` (NOT `middleware.ts`) |
| Language | TypeScript | 5.x | Strict mode. `@/*` aliases to `./src/*` |
| UI Library | React | 19.2.3 | Server Components default; use `"use client"` only when needed |
| Styling | Tailwind CSS | **v4** | Config is CSS-based (`globals.css`), NOT `tailwind.config.js` |
| CSS Animations | tw-animate-css | 1.4.0 | Extra Tailwind animation utilities |
| UI Primitives | **@base-ui/react** | 1.3.0 | **NEVER install @radix-ui — incompatible** |
| Component Library | shadcn/ui | 4.0.8 | Configured in `components.json` |
| Scroll Animation | GSAP + ScrollTrigger | 3.14.2 | See `docs/design/animations.md` for canonical pattern |
| UI Animation | Framer Motion | 12.36.0 | Modals, Navbar transitions only |
| i18n | next-intl | 4.8.3 | 5 locales: en / hr / de / it / nl |
| Database + Auth | Supabase | 2.99.1 | PostgreSQL + SSR Auth cookies |
| Booking Engine | Bókun API | REST | HMAC-SHA1 signed, server-side only |
| Date Utils | date-fns | 4.1.0 | — |
| Calendar | react-day-picker | 9.14.0 | Used in TourBookingPanel |
| Icons | lucide-react | 0.577.0 | — |

## Critical Constraints

- **Tailwind v4**: Use CSS variables in `globals.css`, not `tailwind.config.js`. Directives differ from v3.
- **@base-ui/react**: Popover, Select, Dialog primitives come from here. Never `@radix-ui/*`.
- **`src/proxy.ts`**: This is the middleware file. Next.js 16 renamed it; standard `middleware.ts` does NOT work.
- **Bókun keys**: `BOKUN_API_KEY`, `BOKUN_SECRET_KEY` — must never have `NEXT_PUBLIC_` prefix.
- **Sharp corners**: `--radius: 0.25rem`. No rounded buttons (`rounded-none` or `rounded-sm` max).

## Key File Map (by concern)

| Concern | File |
|---------|------|
| Client brand config | `src/config/client.config.ts` |
| All tour translations | `src/lib/tour-data.ts` |
| Bókun API client | `src/lib/bokun.ts` |
| Supabase server client | `src/lib/supabase/server.ts` |
| Supabase browser client | `src/lib/supabase/client.ts` |
| i18n routing config | `src/i18n/routing.ts` |
| i18n per-request config | `src/i18n/request.ts` |
| Auth middleware | `src/proxy.ts` |
| Global styles + design tokens | `src/app/globals.css` |
| Next.js config + CSP headers | `next.config.ts` |
| TypeScript interfaces | `src/types/tour.ts` |
| Translation strings | `messages/{locale}.json` |
| DB migrations | `supabase/migrations/001_initial.sql` |
