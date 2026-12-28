import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  getSupabaseEnv,
  isSupabaseConfigured,
  type Database,
  type UserRole,
} from "@gdi/supabase";
import { canAccessMasterOsRoute } from "./lib/route-access";

const STAFF_ROLES: UserRole[] = [
  "admin",
  "teacher",
  "employee_hr_finance",
  "employee_marketing",
];

const SERVICE_UNAVAILABLE = () =>
  NextResponse.json(
    { error: "Master OS identity service is temporarily unavailable." },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );

function isPathOrChild(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    isPathOrChild(pathname, "/login") ||
    pathname === "/forgot-password" ||
    pathname === "/update-password" ||
    isPathOrChild(pathname, "/auth/callback") ||
    isPathOrChild(pathname, "/mfa") ||
    isPathOrChild(pathname, "/unauthorized") ||
    pathname === "/api/health/live" ||
    pathname === "/favicon.ico" ||
    pathname === "/images/gdi-logo.png" ||
    pathname === "/images/gdi-crest.png" ||
    isPathOrChild(pathname, "/_next")
  ) {
    return NextResponse.next({ request });
  }

  const hasAuthCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("auth-token"));

  if (!hasAuthCookie) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!isSupabaseConfigured()) return SERVICE_UNAVAILABLE();

  let response = NextResponse.next({ request });
  try {
    const { url, anonKey } = getSupabaseEnv();
    const supabase = createServerClient<Database>(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) return SERVICE_UNAVAILABLE();
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError) return SERVICE_UNAVAILABLE();
    if (!profile || !STAFF_ROLES.includes(profile.role) || !canAccessMasterOsRoute(pathname, profile.role)) {
      // API requests must not be rewritten to a page, which can return 405
      // instead of the actual authorization decision for POST/PUT requests.
      if (isPathOrChild(pathname, "/api")) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403, headers: { "Cache-Control": "no-store" } });
      }
      return NextResponse.rewrite(new URL("/unauthorized", request.url), { status: 403 });
    }

    const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (assuranceError) return SERVICE_UNAVAILABLE();
    if (assurance.currentLevel !== "aal2") {
      const mfaUrl = new URL("/mfa", request.url);
      mfaUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(mfaUrl);
    }
  } catch {
    // Never fail open when Auth/REST cannot be checked.
    return SERVICE_UNAVAILABLE();
  }

  return response;
}

// Match every request: file extensions must not bypass authorization on a
// route or API path. Only exact, intentionally public assets are exempt above.
export const config = {
  matcher: ["/:path*"],
};
