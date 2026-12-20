/** Development is limited to the explicitly approved synthetic GDI staging project. */
export function isApprovedStagingUrl(value: string | undefined): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "qxzraecsywjqefjzsmca.supabase.co" &&
      !url.username && !url.password && !url.port && (url.pathname === "/" || url.pathname === "") && !url.search && !url.hash;
  } catch { return false; }
}

export const studentBackendReady =
  process.env.NEXT_PUBLIC_STUDENT_STAGING_ENABLED === "true" &&
  isApprovedStagingUrl(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

// Separate opt-in: staging Auth signup is currently disabled. No flag here changes Supabase settings.
export const studentSignupEnabled = studentBackendReady && process.env.NEXT_PUBLIC_STUDENT_SIGNUP_ENABLED === "true";

/** Optional, owner-configured public website; never accept javascript: or embedded credentials. */
export function safePublicWebsiteUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
export const publicWebsiteUrl = safePublicWebsiteUrl(process.env.NEXT_PUBLIC_ACADEMY_WEBSITE_URL);
