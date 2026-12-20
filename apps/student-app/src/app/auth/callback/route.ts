import { createServerSupabaseClient } from "@gdi/supabase/server";
import { studentBackendReady } from "@/lib/config";

export const dynamic = "force-dynamic";
function redirectLocally(path: "/" | "/reset" | "/?auth=unavailable") {
  // A relative Location works behind a proxy without trusting Host headers or
  // redirecting the user's browser to the development server's bind address.
  return new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
}
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") === "/reset" ? "/reset" : "/";
  if (studentBackendReady && code) {
    try {
      const supabase = await createServerSupabaseClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return redirectLocally(next);
    } catch { /* Do not disclose auth details. */ }
  }
  return redirectLocally("/?auth=unavailable");
}
