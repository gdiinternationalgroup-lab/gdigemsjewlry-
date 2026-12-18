import { NextResponse, type NextRequest } from "next/server";
import { updateSupabaseSession } from "@gdi/supabase/middleware";

const PRIVATE_APP_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/update-password",
  "/auth/callback",
  "/student",
];

function isPathOrChild(pathname: string, basePath: string) {
  return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

function isBlockedInPublicOnlyMode(pathname: string) {
  const isApiPath = isPathOrChild(pathname, "/api");
  return (
    PRIVATE_APP_PATHS.some((path) => isPathOrChild(pathname, path)) ||
    (isApiPath && pathname !== "/api/health/live")
  );
}

export async function proxy(request: NextRequest) {
  if (process.env.GDI_PUBLIC_SITE_ONLY === "true") {
    if (isBlockedInPublicOnlyMode(request.nextUrl.pathname)) {
      if (isPathOrChild(request.nextUrl.pathname, "/api")) {
        return NextResponse.json(
          { error: "This endpoint is not available on the public-only site." },
          {
            status: 404,
            headers: { "Cache-Control": "no-store, max-age=0" },
          },
        );
      }
      return NextResponse.redirect(new URL("/#contact", request.url));
    }

    // Avoid refreshing or creating an application session on this public-only release.
    return NextResponse.next();
  }

  return updateSupabaseSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
