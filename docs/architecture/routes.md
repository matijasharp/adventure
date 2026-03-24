# Routes

## Page Routes

| URL Pattern | File | Auth | Purpose |
|-------------|------|------|---------|
| `/` | `src/app/page.tsx` | Public | Redirects to `/en` |
| `/{locale}` | `src/app/[locale]/(public)/page.tsx` | Public | Landing page (9 sections) |
| `/{locale}/tours/{slug}` | `src/app/[locale]/(public)/tours/[slug]/page.tsx` | Public | Tour detail + Bókun booking |
| `/{locale}/operator/login` | `src/app/[locale]/operator/login/page.tsx` | Public | Operator login form |
| `/{locale}/operator/dashboard` | `src/app/[locale]/operator/(dashboard)/dashboard/page.tsx` | **Auth** | KPI overview |
| `/{locale}/operator/bookings` | `src/app/[locale]/operator/(dashboard)/bookings/page.tsx` | **Auth** | Booking management |
| `/{locale}/operator/calendar` | `src/app/[locale]/operator/(dashboard)/calendar/page.tsx` | **Auth** | Capacity calendar |
| `/{locale}/operator/customers` | `src/app/[locale]/operator/(dashboard)/customers/page.tsx` | **Auth** | Customer list |
| `/{locale}/operator/tours` | `src/app/[locale]/operator/(dashboard)/tours/page.tsx` | **Auth** | Tour catalog management |

**Locales**: `en` | `hr` | `de` | `it` | `nl` (default: `en`)

## API Routes

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/bokun/availability` | `GET` | None | Fetch Bókun time slots for a date |
| `/api/bokun/bookings` | `POST` | None | Create booking in Bókun + Supabase |
| `/api/bokun/webhook` | `POST` | HMAC-SHA256 (optional¹) | Receive Bókun booking events |
| `/api/dashboard/overview` | `GET` | Supabase session | Dashboard KPIs |
| `/api/dashboard/bookings` | `GET` | Supabase session | Filterable booking list |
| `/api/dashboard/customers` | `GET` | Supabase session | Searchable customer list |
| `/api/operator/tours` | `GET` | Supabase session | List all tours from Supabase |
| `/api/operator/tours` | `POST` | Supabase session | Create tour (validates Bókun ID) |
| `/api/operator/tours/[id]` | `PUT` | Supabase session | Update tour fields |
| `/api/operator/tours/[id]` | `DELETE` | Supabase session | Soft-deactivate tour |
| `/api/operator/tours/[id]/availability` | `GET` | Supabase session | Fetch 30-day Bókun availability |

### `/api/bokun/availability` params
```
GET /api/bokun/availability?tourId={slug}&date={YYYY-MM-DD}
Response: { slots: [{ time: "09:00", remainingCapacity: 6, bokunSessionId: "..." }] }
```

### `/api/bokun/bookings` body
```ts
{ tourSlug, bokunProductId, date, timeSlot, bokunSessionId, guests, customerName, customerEmail, customerPhone? }
Response 201: BookingConfirmation
```

### `/api/dashboard/bookings` params
```
?status=confirmed|cancelled|pending&from=YYYY-MM-DD&to=YYYY-MM-DD&tour={slug}&limit=50
```

### `/api/dashboard/customers` params
```
?search={name or email}&sort=last_booking_at|total_spent&limit=200
```

¹ Webhook signature verification is conditional: enforced only when `BOKUN_WEBHOOK_SECRET` env var is set. Bókun push notifications are unsigned, so the check is skipped by default.

## Layout Hierarchy

```
RootLayout (src/app/layout.tsx)          ← minimal passthrough, no html/body
└── LocaleLayout (src/app/[locale]/layout.tsx)  ← owns html/body, lang attr, dark class
    ├── PublicLayout (src/app/[locale]/(public)/layout.tsx)
    │   ├── Navbar
    │   ├── page content
    │   ├── Footer
    │   └── StickyMobileCta
    └── DashboardLayout (src/app/[locale]/operator/(dashboard)/layout.tsx)
        └── DashboardSidebar + page content
```

## Middleware (`src/proxy.ts`)

- Matches all non-API, non-static paths
- Delegates to `next-intl` middleware for locale routing
- For `/{locale}/operator/*` paths (except `/login`): checks Supabase session cookie
- No session → redirect to `/{locale}/operator/login?redirect={pathname}`
- If Supabase not configured (dev mode) → allows through
