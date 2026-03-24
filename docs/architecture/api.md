# API Reference

## Bókun API Integration (`src/lib/bokun.ts`)

Base URL: `https://api.bokun.io`

### Authentication — v1 vs v2

**REST v1** (`/activity.json/*`, `/booking.json/*`) — HMAC-SHA1:
```
X-Bokun-Date:      {yyyy-MM-dd HH:mm:ss UTC}
X-Bokun-AccessKey: {BOKUN_API_KEY}
X-Bokun-Signature: {base64(HMAC-SHA1(BOKUN_SECRET_KEY, signingString))}
```
Signing string: `{date}{apiKey}{METHOD}{path}` — **plain concatenation, no separators, query string included**

Date format: `new Date().toISOString().replace("T", " ").slice(0, 19)` → `"2026-03-17 14:30:45"`

**REST v2** (`/restapi/v2.0/*`) — same HMAC-SHA1 as v1 (confirmed working):
```
X-Bokun-Date:      {yyyy-MM-dd HH:mm:ss UTC}
X-Bokun-AccessKey: {BOKUN_API_KEY}
X-Bokun-Signature: {base64(HMAC-SHA1(BOKUN_SECRET_KEY, signingString))}
```

`buildBokunHeaders(method, path)` applies HMAC-SHA1 for all paths. Called automatically by `bokunFetch()`.

> Note: The `docs/api-docs.bokun.dev/rest-v2.yaml` spec lists `access-key`/`secret-key` plain headers — this does NOT work in practice. HMAC-SHA1 is required for both v1 and v2.
> Note: The header is `X-Bokun-AccessKey` (NOT `X-Bokun-AccessKey-Id`). Confirmed from official Bókun PHP client and multiple third-party implementations.

### Exported Functions

#### `getAvailability(bokunProductId, date)`
```ts
// date: "YYYY-MM-DD"
// Returns: TimeSlot[]
GET /activity.json/{productId}/availabilities?start={date}&end={date}&includeSoldOut=false

// TimeSlot shape:
{ time: "09:00", remainingCapacity: 6, bokunSessionId: "abc123" }
```

#### `createBooking(params: BookingRequest)`
```ts
POST /booking.json/guest-booking

// Request body sent to Bókun:
{
  activityBookings: [{
    activityId: bokunProductId,       // ALWAYS from server config, never client
    sessionId: bokunSessionId,
    date: "YYYY-MM-DD",
    time: "HH:MM",
    participants: [{ participantBandId: bokunParticipantBand ?? "DEFAULT", count: guests }]
  }],
  customer: { firstName, lastName, email, phoneNumber },
  payLater: true
}

// Returns: BookingConfirmation
{ bookingId, bokunBookingId, confirmationCode, customerName, tourTitle, date, timeSlot, guests, totalPrice }
```

#### `cancelBooking(bokunBookingId)`
```ts
POST /booking.json/{bokunBookingId}/cancel
```

#### `verifyWebhookSignature(payload, receivedSignature)`
```ts
// Constant-time HMAC-SHA256 comparison
// Returns true if valid, false otherwise
// Expected header: X-Bokun-Signature: sha256={hex}
```

#### `isValidFutureDate(dateStr)`
```ts
// Returns true if dateStr is a real calendar date AND >= today (UTC)
// Rejects: past dates, invalid dates like "2026-13-45", wrong formats
```

#### `getActivityDetails(bokunProductId)`
```ts
GET /activity.json/{bokunProductId}

// Returns:
{ id: string; title: string; isActive: boolean } | null
// null if product ID not found (HTTP 404)
// Thin wrapper around fetchBokunActivityDetails — used by /api/operator/tours POST for validation
```

#### `fetchBokunActivityDetails(bokunProductId)`
```ts
GET /activity.json/{bokunProductId}

// Returns: BokunActivityDetails | null
// null if product ID not found (HTTP 404)
{
  id: string;
  titleEn: string;
  description: string;
  durationHours: number;        // derived from durationInMinutes
  maxGuests: number;            // from maxParticipants / maxGroupSize / capacity
  difficulty: string;           // mapped: EASY→Beginner, MODERATE→Intermediate, CHALLENGING→Advanced
  category: string;             // first systemCategory code, e.g. "ATV_OR_QUAD_TOUR"
  pricePerPerson: number | null; // euros from first rate (ticketPrice / defaultPrice / price.amount)
  isActive: boolean;
}
// Used by GET /api/operator/bokun/activity?id= to power the Link Existing wizard auto-fill
```

#### `getAvailabilityRange(bokunProductId, startDate, endDate)`
```ts
// startDate, endDate: "YYYY-MM-DD"
GET /activity.json/{productId}/availabilities?start={startDate}&end={endDate}&includeSoldOut=false

// Returns: Array<{ date: string; slots: TimeSlot[] }>
// Sorted by date ascending.
// Extracts date from slot.date (coerced to string — Bókun may return numeric date values)
// then falls back to startTimeIso.slice(0, 10).
// Used by /api/operator/tours/[id]/availability (dashboard 30-day view)
```

#### `createBokunActivity(params: BokunCreateActivityParams)` — REST v2
```ts
POST /restapi/v2.0/experience

// Full spec: docs/api-docs.bokun.dev/rest-v2.yaml — ExperienceComponentsDto (line 5008)

// Request body (ExperienceComponentsDto — all field names are exact):
{
  title: string,                    // max 140 chars (plain text, not array)
  description: string,              // HTML string
  included: string,                 // HTML string — what's included (optional)
  duration: {
    hours: number,
    minutes: number,
    days: 0,
    weeks: 0                        // weeks field REQUIRED — omitting it causes 400
  },
  categories: string[],             // ExperienceCategoryDto enum values, e.g. ["ATV_OR_QUAD_TOUR"]
  difficultyLevel: string,          // ExperienceDifficultyDto: "EASY"|"MODERATE"|"CHALLENGING"|...
  bookingType: "DATE_AND_TIME",     // ExperienceBookingTypeDto
  capacityType: "LIMITED",          // ExperienceCapacityTypeDto
  cutoff: {                         // REQUIRED on creation
    type: "RELATIVE_TO_START_TIME", // ExperienceCutoffTypeDto
    hours: 2, minutes: 0, days: 0, weeks: 0
  }
}

// Response: ExperienceComponentsDto — ID is at data.id (int64, read-only field)
// Returns: string (Bókun product ID)

// NOTE: Rates and pricing are intentionally omitted.
// They require account-specific cancellationPolicyId and pricingCategory IDs.
// Operator must complete pricing setup in the Bókun back-office after creation.
```

**UI difficulty → Bókun difficultyLevel mapping:**
```ts
{ Beginner: "EASY", Intermediate: "MODERATE", Advanced: "CHALLENGING", Any: "EASY" }
```

**Valid ExperienceCategoryDto values (subset):**
```
ATV_OR_QUAD_TOUR | ADVENTURE | HIKING | WATER | ARTS_AND_CULTURE |
SIGHTSEEING | CULINARY | WALKING_TOUR | KAYAKING | NATURE
```
Full enum: `docs/api-docs.bokun.dev/rest-v2.yaml` line 4792

---

#### `updateBokunActivity(bokunProductId, params: BokunUpdateActivityParams)` — REST v2
```ts
PUT /restapi/v2.0/experience/{experienceId}/components

// Full spec: docs/api-docs.bokun.dev/rest-v2.yaml (line 1348)

// Partial update — only send the fields you want to change.
// Absent fields are left unchanged in Bókun (safe for partial saves).

// params shape:
{
  titleEn?: string;
  descriptionEn?: string;
  includedItems?: string[];   // joined with "<br>" into single HTML string
  durationHours?: number;
  difficulty?: string;        // UI value: Beginner | Intermediate | Advanced | Any
  category?: string;          // ExperienceCategoryDto enum value
  maxGuests?: number;         // maps to capacity field in ExperienceComponentsDto
}

// Fields synced from dashboard edit: title, description, duration_hours, difficulty, max_guests.
// price_per_person is NOT synced — pricing is managed in the Bókun back-office only.

// Called automatically by PUT /api/operator/tours/[id] after Supabase save.
// On success, updates tours.bokun_synced_at = now().
// On failure, saves to Supabase anyway — response includes bokunSyncError (HTTP 200).
// The dashboard displays an amber warning banner when bokunSyncError is present.
```

---

### Retry Logic

`bokunFetch()` retries up to 3 times with exponential backoff (500ms, 1000ms) on:
- HTTP 429 (rate limited)
- HTTP 5xx (server errors)

### Participant Bands

Each Bókun product has named participant categories (bands). Common values:
- `"DEFAULT"` — works for simple products
- `"ADULT"` — most standard tour products
- `"CHILD"` — if product has child pricing

Set per tour in `src/config/client.config.ts` → `bokunParticipantBand`. Defaults to `"DEFAULT"` if omitted. **Verify the correct band name in your Bókun back-office** (Experiences → [product] → Pricing).

---

## Operator Tour Management Routes (`src/app/api/operator/tours/`)

All routes require a valid Supabase session (checks `supabase.auth.getSession()`). Returns 401 if unauthenticated.

### `GET /api/operator/tours`
Returns all tours from Supabase (including inactive).
```json
{ "tours": [{ "id": "...", "slug": "...", "bokun_product_id": "...", "price_per_person": 8000, ... }] }
```

### `GET /api/operator/bokun/activity?id={bokunProductId}`
Fetches full activity details from Bókun v1. Used by the "Link Existing Bókun ID" wizard to auto-populate form fields.
```ts
// Query param: id — numeric Bókun product ID (digits only)
// Response 200: { activity: BokunActivityDetails }
// Response 404: activity not found in Bókun
// Response 400: invalid (non-numeric) ID
// Response 502: Bókun API error
```

### `POST /api/operator/tours`
Creates a new tour record linked to an existing Bókun product. Attempts to validate `bokun_product_id` via Bókun API (non-fatal if Bókun unavailable). Strips non-numeric characters from `bokun_product_id` server-side.
```ts
// Request body:
{
  slug: string,                 // lowercase, a-z 0-9 hyphens only
  bokun_product_id: string,     // digits only — non-numeric chars stripped automatically
  title: { en: string, hr?: string, de?: string, it?: string, nl?: string },
  tagline?: string,             // short line shown on landing page card
  is_featured?: boolean,        // shows "Most Popular" badge
  price_per_person: number,     // euros — stored as cents internally
  duration_hours: number,
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Any",
  max_guests: number
}
// Response 201: { tour: SupabaseTour, bokunActivity: { id, title, isActive } | null }
```

### `PUT /api/operator/tours/[id]`
Updates any subset of tour fields. All fields optional — only provided fields are updated.
After saving to Supabase, automatically calls `updateBokunActivity()` to push content changes to Bókun.
```ts
// Any combination of: slug, bokun_product_id, price_per_person, duration_hours,
//                     difficulty, max_guests, title, is_active, tagline, description,
//                     channels, is_featured
// Response 200: { tour: SupabaseTour, bokunSyncError?: string }
// bokunSyncError is present (non-fatal) if Bókun sync failed — Supabase save still succeeded.
```

### `DELETE /api/operator/tours/[id]`
Sets `is_active = false` (soft delete — tour is hidden from public site but not removed from DB).
```
Response 200: { success: true }
```

### `GET /api/operator/tours/[id]/availability`
Fetches Bókun availability for the tour for the next 30 days.
```ts
// Looks up bokun_product_id from Supabase by tour UUID
// Calls getAvailabilityRange(bokun_product_id, today, today+30)
// Response 200: { availability: Array<{ date: string; slots: TimeSlot[] }>, bokunProductId: string }
// Response 404: tour not found
// Response 502: Bókun API error
```

---

## Dashboard API Routes (`src/app/api/dashboard/`)

All dashboard routes require a valid Supabase session. Use `createAdminClient()` for queries.

### `GET /api/dashboard/overview`
Returns KPI summary for the dashboard home page.
```json
{
  "totalBookings": 42,
  "totalRevenue": 420000,
  "upcomingDepartures": 5,
  "recentBookings": [...],
  "channelStats": [
    { "source": "direct", "count": 28 },
    { "source": "getyourguide", "count": 10 },
    { "source": "viator", "count": 4 }
  ]
}
```
`channelStats` aggregates all non-cancelled bookings by `source`. Used by the `KpiCards` "Bookings by Channel" card.

### `GET /api/dashboard/bookings`
```
Query params:
  status   — "confirmed" | "cancelled" | "pending" | "completed"
  from     — YYYY-MM-DD
  to       — YYYY-MM-DD
  tour     — tour slug
  limit    — max 500 (default 50)
```

### `GET /api/dashboard/customers`
```
Query params:
  search   — matches email or name (ilike)
  sort     — "last_booking_at" | "total_spent" | "total_bookings"
  limit    — max 200 (default 50)
```

---

## See Also
→ [Useful Links](../useful-links.md) — Bókun REST API docs, Booking API reference, and Supabase API keys guide
