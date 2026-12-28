export interface SupabaseEnv {
  url: string;
  anonKey: string;
}

/** Optional environment-specific guard. This checks configuration, not server identity or data. */
export function matchesExpectedSupabaseProject(url: string | undefined, expectedRef: string | undefined): boolean {
  if (!expectedRef) return true; // Preserve existing installations until a release opts in.
  if (!/^[a-z0-9]{20}$/.test(expectedRef) || !url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === `${expectedRef}.supabase.co` &&
      !parsed.username && !parsed.password && !parsed.port &&
      (parsed.pathname === "/" || parsed.pathname === "") && !parsed.search && !parsed.hash;
  } catch { return false; }
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return Boolean(url && key && matchesExpectedSupabaseProject(url, process.env.NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF));
}

export function getSupabaseEnv(): SupabaseEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anonKey || !matchesExpectedSupabaseProject(url, process.env.NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF)) {
    throw new Error("Supabase public configuration is missing or does not match the expected project.");
  }

  return { url, anonKey };
}
