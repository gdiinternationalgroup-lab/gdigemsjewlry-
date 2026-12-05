import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdminEnv } from "./env";
import type { Database } from "./types";

/**
 * Server-only Supabase client authenticated with `SUPABASE_SERVICE_ROLE_KEY`.
 * Never import this module into browser/client components.
 */
export function createAdminSupabaseClient() {
  const { url, serviceRoleKey } = getSupabaseAdminEnv();

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
