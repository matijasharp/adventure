import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getActivityDetails } from "@/lib/bokun";

async function requireSession() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function GET() {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("tours")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ tours: data });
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

  const { slug, bokun_product_id, price_per_person, duration_hours, difficulty, max_guests, title, tagline, is_featured } = body as Record<string, unknown>;

  if (!slug || !bokun_product_id || !price_per_person || !duration_hours || !difficulty || !max_guests) {
    return NextResponse.json({ error: "Missing required fields: slug, bokun_product_id, price_per_person, duration_hours, difficulty, max_guests" }, { status: 400 });
  }

  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: "Slug must be lowercase letters, numbers, and hyphens only" }, { status: 400 });
  }

  const validDifficulties = ["Beginner", "Intermediate", "Advanced", "Any"];
  if (!validDifficulties.includes(String(difficulty))) {
    return NextResponse.json({ error: `Difficulty must be one of: ${validDifficulties.join(", ")}` }, { status: 400 });
  }

  // Best-effort Bókun product ID validation
  let bokunActivity: { id: string; title: string; isActive: boolean } | null = null;
  try {
    bokunActivity = await getActivityDetails(String(bokun_product_id));
  } catch {
    // Bókun validation skipped (credentials not set up or network error)
  }

  const titleJson = (typeof title === "object" && title !== null)
    ? title
    : { en: String(title ?? slug) };

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("tours")
    .insert({
      slug: String(slug),
      bokun_product_id: String(bokun_product_id).replace(/[^0-9]/g, ""),
      title: titleJson,
      tagline: String(tagline ?? ""),
      is_featured: Boolean(is_featured ?? false),
      price_per_person: Math.round(Number(price_per_person) * 100),
      duration_hours: Number(duration_hours),
      difficulty: String(difficulty),
      max_guests: Number(max_guests),
      is_active: true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ tour: data, bokunActivity }, { status: 201 });
}
