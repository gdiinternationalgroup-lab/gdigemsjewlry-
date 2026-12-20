import { createServerSupabaseClient } from "@gdi/supabase/server";
import { studentBackendReady } from "@/lib/config";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store, max-age=0", "Vary": "Cookie" };
function response(body: object, status: number) { return Response.json(body, { status, headers }); }

/** Navigation hint only. Every premium data endpoint must independently enforce RLS. */
export async function GET() {
  // The reviewed RPC is not deployed. A separate server-only staging flag must
  // remain off until its exact schema, grants, claims and tests are approved.
  if (!studentBackendReady || process.env.GDI_PREMIUM_ENTITLEMENT_ENABLED !== "true") {
    return response({ status: "unavailable" }, 503);
  }
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError?.name === "AuthSessionMissingError" || (!user && !authError)) return response({ status: "signed_out" }, 401);
    if (authError || !user) return response({ status: "unavailable" }, 503);
    const { data, error } = await supabase.rpc("gdi_has_premium_access");
    if (error || typeof data !== "boolean") return response({ status: "unavailable" }, 503);
    return response({ status: data ? "active" : "not_entitled" }, 200);
  } catch {
    return response({ status: "unavailable" }, 503);
  }
}
