import { createAdminClient } from "@/lib/supabase/server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ToursTable } from "@/components/dashboard/ToursTable";
import type { SupabaseTour } from "@/components/dashboard/ToursTable";

export default async function ToursPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect(`/${locale}/operator/login`);

  let tours: SupabaseTour[] = [];
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("tours")
      .select("*")
      .order("created_at", { ascending: true });
    tours = (data ?? []) as SupabaseTour[];
  } catch {
    // Supabase not configured — empty state
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl uppercase tracking-tight text-foreground">
          Tours
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your tour catalog. Bókun Product IDs control live availability and booking.
        </p>
      </div>

      <ToursTable initialTours={tours} />

      <div className="mt-8 border border-border p-5 bg-secondary/50">
        <p className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Availability Note</p>
        <p className="text-sm text-muted-foreground">
          Departure dates and time slots are managed in{" "}
          <strong className="text-foreground">Bókun → Experiences → [product] → Availability</strong>.
          Use the calendar icon on each tour row to preview upcoming availability fetched live from Bókun.
        </p>
      </div>
    </div>
  );
}
