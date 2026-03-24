import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import createMiddleware from "next-intl/middleware";
import { createServerClient } from "@supabase/ssr";

const intlMiddleware = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if this is an operator route: /{locale}/operator/*
  const matchedLocale = routing.locales.find((loc) =>
    pathname.startsWith(`/${loc}/operator`)
  );

  if (matchedLocale) {
    // Login page is always public — let next-intl handle it normally
    if (pathname === `/${matchedLocale}/operator/login`) {
      return intlMiddleware(request);
    }

    // Check Supabase session
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

    // If Supabase is not configured, allow through (dev mode)
    if (!supabaseUrl || !supabasePublishableKey) {
      return intlMiddleware(request);
    }

    const response = NextResponse.next();

    const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      const loginUrl = new URL(
        `/${matchedLocale}/operator/login`,
        request.url
      );
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    return response;
  }

  // All other routes: delegate to next-intl
  return intlMiddleware(request);
}

export const config = {
  matcher: [
    // Match all pathnames except /api, /_next, /_vercel, and static files
    "/((?!api|_next|_vercel|.*\\..*).*)",
  ],
};
