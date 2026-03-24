import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { createBokunActivity, fetchBokunActivityDetails, BokunApiError } from "@/lib/bokun";

async function requireSession() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}

export async function GET(req: NextRequest) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id || !/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Valid numeric Bókun product ID is required" }, { status: 400 });
  }

  try {
    const activity = await fetchBokunActivityDetails(id);
    if (!activity) return NextResponse.json({ error: "Activity not found in Bókun" }, { status: 404 });
    return NextResponse.json({ activity });
  } catch (err) {
    if (err instanceof BokunApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status >= 500 ? 502 : err.status });
    }
    return NextResponse.json({ error: "Failed to fetch activity from Bókun" }, { status: 502 });
  }
}

export async function POST(req: NextRequest) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const {
    slug,
    titleEn,
    descriptionEn,
    tagline,
    durationHours,
    difficulty,
    maxGuests,
    pricePerPerson,
    category,
    includedItems,
    isFeatured,
  } = body as Record<string, unknown>;

  // Validate required fields
  if (!slug || !titleEn || !descriptionEn || !durationHours || !difficulty || !maxGuests || !pricePerPerson || !category) {
    return NextResponse.json(
      { error: "Missing required fields: slug, titleEn, descriptionEn, durationHours, difficulty, maxGuests, pricePerPerson, category" },
      { status: 400 }
    );
  }

  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json(
      { error: "Slug must be lowercase letters, numbers, and hyphens only" },
      { status: 400 }
    );
  }

  const validDifficulties = ["Beginner", "Intermediate", "Advanced", "Any"];
  if (!validDifficulties.includes(String(difficulty))) {
    return NextResponse.json(
      { error: `Difficulty must be one of: ${validDifficulties.join(", ")}` },
      { status: 400 }
    );
  }

  const included = Array.isArray(includedItems)
    ? (includedItems as string[]).filter(Boolean)
    : [];

  // Create activity in Bókun
  let bokunProductId = "";
  try {
    bokunProductId = await createBokunActivity({
      titleEn: String(titleEn),
      descriptionEn: String(descriptionEn),
      durationHours: Number(durationHours),
      maxGuests: Number(maxGuests),
      pricePerPerson: Number(pricePerPerson),
      category: String(category),
      includedItems: included,
    });
  } catch (err) {
    if (err instanceof BokunApiError) {
      const status = err.status >= 500 ? 502 : err.status;
      return NextResponse.json({ error: `Bókun error: ${err.message}` }, { status });
    }
    return NextResponse.json({ error: "Failed to create activity in Bókun" }, { status: 502 });
  }

  // Save to Supabase
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("tours")
    .insert({
      slug: String(slug),
      bokun_product_id: bokunProductId,
      title: { en: String(titleEn) },
      tagline: String(tagline ?? ""),
      price_per_person: Math.round(Number(pricePerPerson) * 100),
      duration_hours: Number(durationHours),
      difficulty: String(difficulty),
      max_guests: Number(maxGuests),
      is_active: true,
      is_featured: Boolean(isFeatured ?? false),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: `Tour created in Bókun (ID: ${bokunProductId}) but failed to save to database: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ tour: data, bokunProductId }, { status: 201 });
}
