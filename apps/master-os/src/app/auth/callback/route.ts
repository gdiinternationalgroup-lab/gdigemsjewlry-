import { NextResponse } from "next/server";
import { safeLocalRedirect } from "@gdi/supabase";
import { createServerSupabaseClient } from "@gdi/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeLocalRedirect(searchParams.get("next"), "/dashboard");
  if (code) {
    try {
      const supabase = await createServerSupabaseClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(next, origin));
    } catch {
      // A generic redirect avoids exposing authentication provider details.
    }
  }
  return NextResponse.redirect(new URL("/login?error=auth_callback_failed", origin));
}
