import { NextResponse } from "next/server";
import { safeLocalRedirect } from "@gdi/supabase";
import { createServerSupabaseClient } from "@gdi/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeLocalRedirect(searchParams.get("next"), "/student");

  if (code) {
    try {
      const supabase = await createServerSupabaseClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const response = NextResponse.redirect(new URL(next, origin));
        response.headers.set("Cache-Control", "no-store");
        return response;
      }
    } catch {
      // Continue to a generic failure page; do not leak provider error details.
    }
  }

  return NextResponse.redirect(new URL("/login?error=auth_callback_failed", origin));
}
