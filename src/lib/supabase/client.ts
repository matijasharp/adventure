import { createBrowserClient } from "@supabase/ssr"

/**
 * Browser-side Supabase client.
 * Uses anon key only — respects Row Level Security.
 * Use in Client Components for auth state and public queries.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!
  )
}
