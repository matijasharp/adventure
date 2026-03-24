import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";

async function isAuthenticated(): Promise<boolean> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return true; // dev mode

  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return !!session;
}

/**
 * GET /api/dashboard/customers?page=1&limit=50&search=email
 * Returns paginated customer list.
 */
export async function GET(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "50", 10), 200);
  const search = searchParams.get("search") ?? "";
  const offset = (page - 1) * limit;

  try {
    const supabase = createAdminClient();
    let query = supabase
      .from("customers")
      .select("*", { count: "exact" })
      .order("last_booking_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (search) {
      query = query.or(`email.ilike.%${search}%,name.ilike.%${search}%`);
    }

    const { data, count, error } = await query;
    if (error) throw error;

    return NextResponse.json({
      customers: data ?? [],
      total: count ?? 0,
      page,
      limit,
    });
  } catch (err) {
    console.error("[dashboard/customers]", err);
    return NextResponse.json({ error: "Failed to load customers." }, { status: 500 });
  }
}
