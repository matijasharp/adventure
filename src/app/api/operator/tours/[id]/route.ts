import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { updateBokunActivity, BokunApiError } from "@/lib/bokun";

async function requireSession() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };

  if (body.slug !== undefined) {
    if (typeof body.slug !== "string" || !/^[a-z0-9-]+$/.test(body.slug)) {
      return NextResponse.json({ error: "Slug must be lowercase letters, numbers, and hyphens only" }, { status: 400 });
    }
    updateData.slug = body.slug;
  }
  if (body.bokun_product_id !== undefined) updateData.bokun_product_id = String(body.bokun_product_id);
  if (body.price_per_person !== undefined) updateData.price_per_person = Math.round(Number(body.price_per_person) * 100);
  if (body.duration_hours !== undefined) updateData.duration_hours = Number(body.duration_hours);
  if (body.difficulty !== undefined) {
    const validDifficulties = ["Beginner", "Intermediate", "Advanced", "Any"];
    if (!validDifficulties.includes(String(body.difficulty))) {
      return NextResponse.json({ error: `Difficulty must be one of: ${validDifficulties.join(", ")}` }, { status: 400 });
    }
    updateData.difficulty = String(body.difficulty);
  }
  if (body.max_guests !== undefined) updateData.max_guests = Number(body.max_guests);
  if (body.title !== undefined) updateData.title = body.title;
  if (body.is_active !== undefined) updateData.is_active = Boolean(body.is_active);
  if (body.tagline !== undefined) updateData.tagline = String(body.tagline);
  if (body.is_featured !== undefined) updateData.is_featured = Boolean(body.is_featured);
  if (body.description !== undefined) updateData.description = String(body.description);
  if (body.channels !== undefined) updateData.channels = body.channels;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("tours")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Push content changes to Bókun (non-fatal — Supabase is source of truth)
  if (data?.bokun_product_id) {
    try {
      const syncParams: Parameters<typeof updateBokunActivity>[1] = {};
      if (body.title !== undefined)
        syncParams.titleEn = (body.title as Record<string, string>)?.en ?? String(body.title);
      if (body.description !== undefined) syncParams.descriptionEn = String(body.description);
      if (body.duration_hours !== undefined) syncParams.durationHours = Number(body.duration_hours);
      if (body.difficulty !== undefined) syncParams.difficulty = String(body.difficulty);
      if (body.max_guests !== undefined) syncParams.maxGuests = Number(body.max_guests);

      await updateBokunActivity(data.bokun_product_id, syncParams);
      await admin
        .from("tours")
        .update({ bokun_synced_at: new Date().toISOString() })
        .eq("id", id);
      // Re-fetch to include updated bokun_synced_at
      const { data: refreshed } = await admin.from("tours").select().eq("id", id).single();
      if (refreshed) return NextResponse.json({ tour: refreshed });
    } catch (err) {
      // Bókun sync failed — tour saved locally, will show "out of sync" badge
      const msg = err instanceof BokunApiError ? err.message : "Bókun sync failed";
      return NextResponse.json({ tour: data, bokunSyncError: msg });
    }
  }

  return NextResponse.json({ tour: data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const admin = createAdminClient();
  const { error } = await admin
    .from("tours")
    .delete()
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
