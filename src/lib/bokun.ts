/**
 * Bókun API Client
 *
 * All calls are server-side only. BOKUN_API_KEY and BOKUN_SECRET_KEY
 * must never appear in NEXT_PUBLIC_* env vars or client bundles.
 *
 * Authentication: HMAC-SHA1 signed headers per Bókun spec.
 * Docs: https://bokun.io/api-documentation
 */

import crypto from "crypto";
import type { TimeSlot, BookingRequest, BookingConfirmation } from "@/types/tour";

const BOKUN_BASE_URL = "https://api.bokun.io";

/**
 * Returns true if dateStr is a real calendar date (not e.g. "2026-13-45")
 * AND the date is today or in the future (UTC comparison).
 */
export function isValidFutureDate(dateStr: string): boolean {
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return false;
  // Ensure the date round-trips correctly (catches overflows like month 13)
  if (parsed.toISOString().slice(0, 10) !== dateStr) return false;
  // Must not be in the past (lexicographic compare works for YYYY-MM-DD)
  return dateStr >= new Date().toISOString().slice(0, 10);
}

export class BokunApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string
  ) {
    super(message);
    this.name = "BokunApiError";
  }
}

/**
 * Build Bókun auth headers.
 *
 * REST v1 (/activity.json/*, /booking.json/*):
 *   HMAC-SHA1 — X-Bokun-Date, X-Bokun-AccessKey-Id, X-Bokun-Signature
 *
 * REST v2 (/restapi/v2.0/*):
 *   HMAC-SHA1 — same signing as v1 (confirmed working in practice).
 *   Note: rest-v2.yaml spec claims plain key headers — this does NOT work.
 */
function buildBokunHeaders(method: string, path: string): HeadersInit {
  const apiKey = process.env.BOKUN_API_KEY;
  const secretKey = process.env.BOKUN_SECRET_KEY;

  if (!apiKey || !secretKey) {
    throw new BokunApiError(
      "Bókun API credentials are not configured. Set BOKUN_API_KEY and BOKUN_SECRET_KEY.",
      500,
      "MISSING_CREDENTIALS"
    );
  }

  const common = {
    "Content-Type": "application/json;charset=UTF-8",
    Accept: "application/json",
  };

  // REST v1 + v2: HMAC-SHA1
  // Date: "yyyy-MM-dd HH:mm:ss" UTC (NOT RFC 1123 — confirmed from official Bókun PHP authenticator)
  // Signing string: plain concatenation of date + apiKey + METHOD + path (query string included, NO separators)
  const date = new Date().toISOString().replace("T", " ").slice(0, 19);
  const signatureData = `${date}${apiKey}${method.toUpperCase()}${path}`;
  const signature = crypto
    .createHmac("sha1", secretKey)
    .update(signatureData)
    .digest("base64");

  return {
    ...common,
    "X-Bokun-Date": date,
    "X-Bokun-AccessKey": apiKey,
    "X-Bokun-Signature": signature,
  };
}

/**
 * Generic fetch wrapper with retry logic (2 retries on 429/5xx).
 */
async function bokunFetch<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const maxAttempts = 3;
  let lastError: Error = new BokunApiError("Unknown error", 500);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const headers = buildBokunHeaders(method, path);
    const url = `${BOKUN_BASE_URL}${path}`;

    const res = await fetch(url, {
      method,
      headers,
      body: body != null ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });

    if (res.ok) {
      const text = await res.text();
      return text ? (JSON.parse(text) as T) : ({} as T);
    }

    const shouldRetry = res.status === 429 || res.status >= 500;
    let errorMessage = `Bókun API error ${res.status}`;
    try {
      const rawErr = await res.text();
      console.error(`[bokun] ${method} ${path} → ${res.status}:`, rawErr);
      const errBody = JSON.parse(rawErr) as Record<string, unknown>;
      const msg = errBody?.message ?? errBody?.error ?? errBody?.errorMessage ?? errBody?.title;
      if (msg) errorMessage = String(msg);
      else if (rawErr) errorMessage = rawErr.slice(0, 300);
    } catch {
      // ignore parse errors
    }

    lastError = new BokunApiError(errorMessage, res.status);

    if (!shouldRetry || attempt === maxAttempts) {
      throw lastError;
    }

    // Exponential backoff: 500ms, 1000ms
    await new Promise((r) => setTimeout(r, 500 * attempt));
  }

  throw lastError;
}

// ---------------------------------------------------------------------------
// Public API methods
// ---------------------------------------------------------------------------

/**
 * Fetch available time slots for a given product + date.
 * Date format: "YYYY-MM-DD"
 */
export async function getAvailability(
  bokunProductId: string,
  date: string
): Promise<TimeSlot[]> {
  // Bókun availability endpoint
  const path = `/activity.json/${bokunProductId}/availabilities?start=${date}&end=${date}&includeSoldOut=false`;

  type BokunAvailabilityItem = {
    startTimeIso?: string;
    startTime?: string;
    availableSeats?: number;
    remainingCapacity?: number;
    sessionId?: string;
    id?: string;
  };

  const data = await bokunFetch<BokunAvailabilityItem[]>("GET", path);

  if (!Array.isArray(data)) return [];

  return data.map((slot) => ({
    time: slot.startTimeIso
      ? slot.startTimeIso.slice(11, 16) // "HH:MM" from ISO string
      : (slot.startTime ?? ""),
    remainingCapacity: slot.availableSeats ?? slot.remainingCapacity ?? 0,
    bokunSessionId: slot.sessionId ?? slot.id ?? "",
  }));
}

/**
 * Create a booking in Bókun.
 */
export async function createBooking(
  params: BookingRequest
): Promise<BookingConfirmation> {
  const path = "/booking.json/guest-booking";

  const requestBody = {
    activityBookings: [
      {
        activityId: params.bokunProductId,
        sessionId: params.bokunSessionId,
        date: params.date,
        time: params.timeSlot,
        participants: [
          {
            participantBandId: params.bokunParticipantBand ?? "DEFAULT",
            count: params.guests,
          },
        ],
      },
    ],
    customer: {
      firstName: params.customerName.split(" ")[0] ?? params.customerName,
      lastName: params.customerName.split(" ").slice(1).join(" ") || "-",
      email: params.customerEmail,
      phoneNumber: params.customerPhone || undefined,
    },
    payLater: true, // Direct payment handled outside Bókun
  };

  type BokunBookingResponse = {
    confirmationCode?: string;
    id?: string | number;
    bookingNumber?: string;
  };

  const data = await bokunFetch<BokunBookingResponse>("POST", path, requestBody);

  const confirmationCode =
    data.confirmationCode ??
    data.bookingNumber ??
    `TQ-${Date.now()}`;

  return {
    bookingId: crypto.randomUUID(),
    bokunBookingId: String(data.id ?? confirmationCode),
    confirmationCode,
    customerName: params.customerName,
    tourTitle: params.tourSlug,
    date: params.date,
    timeSlot: params.timeSlot,
    guests: params.guests,
    totalPrice: 0, // filled in by the API route after lookup
  };
}

/**
 * Cancel a booking in Bókun.
 */
export async function cancelBooking(bokunBookingId: string): Promise<void> {
  await bokunFetch<void>(
    "POST",
    `/booking.json/${bokunBookingId}/cancel`
  );
}

/**
 * Fetch activity details from Bókun.
 * Returns null if the product ID is not found (404).
 * Used to validate a Bókun product ID before saving.
 */
export async function getActivityDetails(bokunProductId: string): Promise<{
  id: string;
  title: string;
  isActive: boolean;
} | null> {
  const details = await fetchBokunActivityDetails(bokunProductId);
  if (!details) return null;
  return { id: details.id, title: details.titleEn, isActive: details.isActive };
}

export type BokunActivityDetails = {
  id: string;
  titleEn: string;
  description: string;
  durationHours: number;
  maxGuests: number;
  difficulty: string;        // Beginner | Intermediate | Advanced | Any
  category: string;          // Bókun category code e.g. ATV_OR_QUAD_TOUR
  pricePerPerson: number | null; // euros from first rate, null if unavailable
  isActive: boolean;
};

const V1_DIFFICULTY_MAP: Record<string, string> = {
  VERY_EASY: "Beginner",
  EASY: "Beginner",
  MODERATE: "Intermediate",
  CHALLENGING: "Advanced",
  DEMANDING: "Advanced",
  EXTREME: "Advanced",
};

/**
 * Fetch full activity details from Bókun v1.
 * Used by the dashboard "Link Existing" wizard to auto-populate fields.
 */
export async function fetchBokunActivityDetails(bokunProductId: string): Promise<BokunActivityDetails | null> {
  type RateDto = {
    ticketPrice?: number;
    defaultPrice?: number;
    price?: { amount?: number };
  };
  type BokunActivityRaw = {
    id?: number | string;
    title?: string;
    active?: boolean;
    description?: string;
    durationInMinutes?: number;
    duration?: number;
    maxParticipants?: number;
    maxGroupSize?: number;
    capacity?: number;
    difficultyLevel?: string;
    categories?: Array<{ systemCategory?: string; id?: string }>;
    rates?: RateDto[];
  };

  try {
    const data = await bokunFetch<BokunActivityRaw>("GET", `/activity.json/${bokunProductId}`);

    // Duration: prefer durationInMinutes, fallback to duration (could be hours)
    const rawMins = data.durationInMinutes ?? (data.duration ? data.duration * 60 : 0);
    const durationHours = rawMins > 0 ? Math.round((rawMins / 60) * 10) / 10 : 1;

    // Max guests
    const maxGuests = data.maxParticipants ?? data.maxGroupSize ?? data.capacity ?? 10;

    // Difficulty
    const rawDiff = (data.difficultyLevel ?? "").toUpperCase();
    const difficulty = V1_DIFFICULTY_MAP[rawDiff] ?? "Any";

    // Category — take first system category code
    const category = data.categories?.[0]?.systemCategory ?? data.categories?.[0]?.id ?? "OUTDOOR_ACTIVITY";

    // Price — first rate's price amount
    const firstRate = data.rates?.[0];
    const rawPrice =
      firstRate?.ticketPrice ??
      firstRate?.defaultPrice ??
      firstRate?.price?.amount ??
      null;
    const pricePerPerson = rawPrice != null && rawPrice > 0 ? rawPrice : null;

    return {
      id: String(data.id ?? bokunProductId),
      titleEn: data.title ?? "",
      description: data.description ?? "",
      durationHours,
      maxGuests,
      difficulty,
      category,
      pricePerPerson,
      isActive: data.active ?? true,
    };
  } catch (err) {
    if (err instanceof BokunApiError && err.status === 404) return null;
    throw err;
  }
}

/**
 * Fetch available time slots for a product across a date range.
 * Returns results grouped by date.
 */
export async function getAvailabilityRange(
  bokunProductId: string,
  startDate: string,
  endDate: string
): Promise<Array<{ date: string; slots: TimeSlot[] }>> {
  const path = `/activity.json/${bokunProductId}/availabilities?start=${startDate}&end=${endDate}&includeSoldOut=false`;

  type BokunAvailabilityItem = {
    startTimeIso?: string;
    startTime?: string;
    availableSeats?: number;
    remainingCapacity?: number;
    sessionId?: string;
    id?: string;
    date?: string;
  };

  const data = await bokunFetch<BokunAvailabilityItem[]>("GET", path);
  console.log("[bokun] getAvailabilityRange raw response:", JSON.stringify(data).slice(0, 500));
  if (!Array.isArray(data)) return [];

  const grouped = new Map<string, TimeSlot[]>();
  for (const slot of data) {
    const isoStr = slot.startTimeIso ?? slot.startTime ?? "";
    // Bókun may return `date` as a number (e.g. 20260317) — always coerce to string
    const rawDate = slot.date ?? isoStr.slice(0, 10);
    const date = rawDate ? String(rawDate) : "";
    if (!date) continue;
    const time = isoStr.length >= 16 ? isoStr.slice(11, 16) : isoStr;
    const entry: TimeSlot = {
      time,
      remainingCapacity: slot.availableSeats ?? slot.remainingCapacity ?? 0,
      bokunSessionId: slot.sessionId ?? slot.id ?? "",
    };
    const existing = grouped.get(date) ?? [];
    existing.push(entry);
    grouped.set(date, existing);
  }

  return Array.from(grouped.entries())
    .map(([date, slots]) => ({ date, slots }))
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

/**
 * Difficulty mapping: our UI values → Bókun v2 ExperienceDifficultyDto enum.
 * Full enum: VERY_EASY | EASY | MODERATE | CHALLENGING | DEMANDING | EXTREME
 * Spec: docs/api-docs.bokun.dev/rest-v2.yaml line 5332
 */
const DIFFICULTY_MAP: Record<string, string> = {
  Beginner: "EASY",
  Intermediate: "MODERATE",
  Advanced: "CHALLENGING",
  Any: "EASY",
};

export type BokunCreateActivityParams = {
  titleEn: string;
  descriptionEn: string;
  durationHours: number;
  maxGuests: number;
  pricePerPerson: number; // euros (not used in create — pricing configured in Bókun back-office)
  category: string;       // ExperienceCategoryDto enum, e.g. "ATV_OR_QUAD_TOUR"
  includedItems: string[];
  difficulty?: string;    // UI value: Beginner | Intermediate | Advanced | Any
};

/**
 * Create a new experience product in Bókun via REST v2.
 * Returns the numeric Bókun product ID as a string.
 *
 * Uses ExperienceComponentsDto (flat object — not nested components).
 * Spec: docs/api-docs.bokun.dev/rest-v2.yaml — ExperienceComponentsDto line 5008
 *
 * NOTE: Rates and pricing are intentionally omitted — they require account-specific
 * cancellationPolicyId and pricingCategory IDs. Operator must complete pricing
 * setup in the Bókun back-office after creation.
 */
export async function createBokunActivity(
  params: BokunCreateActivityParams
): Promise<string> {
  const durationMins = Math.round(params.durationHours * 60);
  const hours = Math.floor(durationMins / 60);
  const minutes = durationMins % 60;

  // ExperienceComponentsDto — correct field names per REST v2 spec
  const body = {
    title: params.titleEn.slice(0, 140),                      // string, max 140 chars
    description: params.descriptionEn,                         // string (HTML)
    included: params.includedItems.length                      // string (HTML)
      ? params.includedItems.join("<br>")
      : undefined,
    duration: { hours, minutes, days: 0, weeks: 0 },           // all 4 fields required
    categories: [params.category],                              // array of ExperienceCategoryDto enum
    difficultyLevel: DIFFICULTY_MAP[params.difficulty ?? "Any"] ?? "EASY",
    bookingType: "DATE_AND_TIME",                               // ExperienceBookingTypeDto
    capacityType: "LIMITED",                                    // ExperienceCapacityTypeDto
    type: "DAY_TOUR_OR_ACTIVITY",                               // ExperienceTypeDto
    privateExperience: false,
    allowCustomizedBookings: false,
    cutoff: {                                                   // required on creation
      type: "RELATIVE_TO_START_TIME",
      hours: 2, minutes: 0, days: 0, weeks: 0,
    },
    meetingType: {
      type: "MEET_ON_LOCATION",
      dropoffService: false,
      meetingPointAddresses: [],
    },
    boxSettings: { isBox: false },
    ticket: { ticketPerPerson: true },
    pricingCategories: {
      defaultId: 1140725, // Adult
      ids: [1140725, 1140727], // Adult, Children
    },
    startTimes: [
      { hour: 9, minute: 0 }
    ],
    availabilityRules: [
      {
        recurrenceRule: {
          startDate: new Date().toISOString().split("T")[0],
        },
        maxCapacity: Number(params.maxGuests),
        allStartTimes: true,
      }
    ],
    rates: {
      defaultRate: { externalId: "STANDARD_RATE" },
      rates: [
        {
          externalId: "STANDARD_RATE",
          title: "Standard Rate",
          pickupSelectionType: "UNAVAILABLE",
          dropoffSelectionType: "UNAVAILABLE",
          pricedPerPerson: true,
          tieredPricingEnabled: false,
          allPricingCategories: true,
          allStartTimes: true,
          cancellationPolicyId: 256663, // Non refundable
        }
      ]
    },
    pricing: {
      priceCatalogCurrencies: [
        {
          priceCatalogId: 155818,
          currencies: ["EUR"],
          defaultCurrency: "EUR",
        }
      ],
      experiencePriceRules: [
        {
          priceCatalogId: 155818,
          currency: "EUR",
          amount: String(params.pricePerPerson),
          rate: { externalId: "STANDARD_RATE" },
          pricingCategoryId: 1140725, // Adult
        },
        {
          priceCatalogId: 155818,
          currency: "EUR",
          amount: String(params.pricePerPerson),
          rate: { externalId: "STANDARD_RATE" },
          pricingCategoryId: 1140727, // Child
        }
      ],
      extraPriceRules: [],
      pickupPriceRules: [],
      dropoffPriceRules: []
    },
    combo: {
      isCombo: false
    }
  };

  // Response is ExperienceComponentsDto — id is at top level (read-only int64)
  console.log("[bokun] createBokunActivity body:", JSON.stringify(body, null, 2));
  type BokunCreateResponse = { id?: number | string };
  const data = await bokunFetch<BokunCreateResponse>(
    "POST",
    "/restapi/v2.0/experience",
    body
  );

  if (!data?.id) {
    throw new BokunApiError("Bókun did not return an activity ID", 502);
  }

  return String(data.id);
}

export type BokunUpdateActivityParams = {
  titleEn?: string;
  descriptionEn?: string;
  includedItems?: string[];
  durationHours?: number;
  difficulty?: string;
  category?: string;
  maxGuests?: number;
};

/**
 * Update an existing experience product in Bókun via REST v2.
 * Uses PUT /restapi/v2.0/experience/{experienceId}/components
 *
 * Component update policy: absent fields stay unchanged — send only what you want to change.
 * Spec: docs/api-docs.bokun.dev/rest-v2.yaml line 1348
 */
export async function updateBokunActivity(
  bokunProductId: string,
  params: BokunUpdateActivityParams
): Promise<void> {
  const body: Record<string, unknown> = {};

  if (params.titleEn !== undefined)
    body.title = params.titleEn.slice(0, 140);

  if (params.descriptionEn !== undefined)
    body.description = params.descriptionEn;

  if (params.includedItems !== undefined)
    body.included = params.includedItems.join("<br>");

  if (params.durationHours !== undefined) {
    const totalMins = Math.round(params.durationHours * 60);
    body.duration = {
      hours: Math.floor(totalMins / 60),
      minutes: totalMins % 60,
      days: 0,
      weeks: 0,
    };
  }

  if (params.difficulty !== undefined)
    body.difficultyLevel = DIFFICULTY_MAP[params.difficulty] ?? "EASY";

  if (params.category !== undefined)
    body.categories = [params.category];

  if (params.maxGuests !== undefined)
    body.capacity = params.maxGuests;

  if (Object.keys(body).length === 0) return; // nothing to update

  await bokunFetch<unknown>(
    "PUT",
    `/restapi/v2.0/experience/${bokunProductId}/components`,
    body
  );
}

/**
 * Verify Bókun webhook HMAC signature.
 * Returns true if the payload is authentic.
 */
export function verifyWebhookSignature(
  payload: string,
  receivedSignature: string
): boolean {
  const secret = process.env.BOKUN_WEBHOOK_SECRET;
  if (!secret) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  // Constant-time comparison
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(receivedSignature.replace(/^sha256=/, ""), "hex")
    );
  } catch {
    return false;
  }
}
