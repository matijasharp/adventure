# Database

**Provider**: Supabase (PostgreSQL). Migration file: `supabase/migrations/001_initial.sql`

## Tables

### `tours`
Master data for each tour. Seeded manually or synced from Bókun.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | Auto-generated |
| `bokun_product_id` | TEXT UNIQUE | Bókun's product identifier |
| `slug` | TEXT UNIQUE | URL slug, matches `client.config.ts` |
| `title` | JSONB | `{ en: "...", hr: "...", ... }` |
| `tagline` | TEXT | Short marketing headline (default `''`) |
| `description` | TEXT | Full HTML description synced to Bókun (default `''`) |
| `price_per_person` | INT | Cents (e.g., 8000 = €80) |
| `duration_hours` | NUMERIC | e.g., 2.5 |
| `difficulty` | TEXT | "Beginner" / "Intermediate" / "Advanced" / "Any" |
| `max_guests` | INT | — |
| `is_active` | BOOL | Default `true` |
| `is_featured` | BOOL | Default `false` — used to order tour cards on landing page |
| `bokun_synced_at` | TIMESTAMPTZ | Last successful content sync to Bókun (null = out of sync) |
| `channels` | JSONB | OTA visibility flags: `{ "getyourguide": bool, "viator": bool, "expedia": bool, "airbnb": bool, "klook": bool }` |
| `created_at` | TIMESTAMPTZ | Auto |
| `updated_at` | TIMESTAMPTZ | Auto (trigger) |

> **`bokun_synced_at`**: Updated after a successful `updateBokunActivity()` call. If `null` or older than `updated_at`, the dashboard shows an "Out of sync" badge for that tour.
>
> **`channels`**: Tracks which OTA platforms the tour is listed on for reference. Actual OTA connections are configured in the Bókun back-office (Settings → Channels) — this JSONB field does not control distribution, it's metadata for the dashboard UI.

### `bookings`
Every booking — from direct form, Bókun, or other channels.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | Auto-generated |
| `bokun_booking_id` | TEXT UNIQUE | Bókun's booking ID (nullable for manual) |
| `tour_id` | UUID FK → tours | Nullable (in case tour not in DB yet) |
| `customer_name` | TEXT | — |
| `customer_email` | TEXT | Lowercased |
| `customer_phone` | TEXT | Nullable |
| `booking_date` | DATE | e.g., `2025-06-15` |
| `time_slot` | TEXT | e.g., `"09:00"` |
| `guests` | INT | — |
| `total_price` | INT | **Cents** (e.g., 16000 = €160) |
| `source` | TEXT | `direct` / `bokun` / `getyourguide` / `viator` / `expedia` / `airbnb` / `klook` / `manual` |
| `status` | TEXT | `pending` / `confirmed` / `cancelled` / `completed` |
| `notes` | TEXT | Nullable |
| `created_at` | TIMESTAMPTZ | Auto |
| `updated_at` | TIMESTAMPTZ | Auto (trigger) |

> **`source`**: Populated by the webhook handler (`/api/bokun/webhook`) via `extractSource()` which inspects `salesChannel`, `channelTitle`, `bookingSource`, and `agent.title` fields in the Bókun webhook payload. Verify exact field names by checking `bokun_sync_log.payload` after the first OTA booking.

### `customers`
Denormalized customer summary — upserted on each booking by email.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | — |
| `email` | TEXT UNIQUE | Lowercased, conflict key for upsert |
| `name` | TEXT | — |
| `phone` | TEXT | Nullable |
| `total_bookings` | INT | Updated by `increment_customer_stats` RPC |
| `total_spent` | INT | **Cents**. Updated by `increment_customer_stats` RPC |
| `first_booking_at` | TIMESTAMPTZ | — |
| `last_booking_at` | TIMESTAMPTZ | Updated on every booking |
| `created_at` | TIMESTAMPTZ | Auto |
| `updated_at` | TIMESTAMPTZ | Auto (trigger) |

### `bokun_sync_log`
Webhook audit trail — append-only, never update.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | — |
| `event_type` | TEXT | e.g., `booking.confirmed` |
| `bokun_booking_id` | TEXT | Nullable |
| `payload` | JSONB | Full raw webhook payload |
| `status` | TEXT | `processed` / `error` / `ignored` / `duplicate` |
| `error_message` | TEXT | Nullable |
| `created_at` | TIMESTAMPTZ | Auto |

## Indexes

```sql
bookings_booking_date_idx           ON bookings(booking_date)
bookings_status_idx                 ON bookings(status)
bookings_tour_id_idx                ON bookings(tour_id)
bookings_customer_email_idx         ON bookings(customer_email)
customers_email_idx                 ON customers(email)
bokun_sync_log_bokun_booking_id_idx ON bokun_sync_log(bokun_booking_id)
tours_is_featured_idx               ON tours(is_featured)
```

## RLS (Row Level Security)

All tables have RLS enabled. No permissive policies are defined — all access goes through API routes using `SUPABASE_SECRET_KEY` (bypasses RLS) or `createAdminClient()`.

The publishable key is used only in `src/proxy.ts` and browser clients to read the session cookie.

## RPC Functions

| Function | Purpose |
|----------|---------|
| `increment_customer_stats(p_customer_id UUID, p_amount INT)` | Atomically increments `total_bookings + 1` and `total_spent + p_amount` |

## Clients

| Client | File | Key Used | Bypasses RLS |
|--------|------|----------|-------------|
| `createClient()` | `src/lib/supabase/server.ts` | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | No |
| `createAdminClient()` | `src/lib/supabase/server.ts` | `SUPABASE_SECRET_KEY` | **Yes** |
| `createClient()` | `src/lib/supabase/client.ts` | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | No |

`createAdminClient()` is used in all booking and dashboard API routes. Never call it from client components.
