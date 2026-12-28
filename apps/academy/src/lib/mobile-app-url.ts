/** A deployment owner must configure the published HTTPS origin; no fallback to an unverified domain. */
export function getMobileAppOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/") return null;
    return url.origin;
  } catch { return null; }
}
export const mobileAppOrigin = getMobileAppOrigin(process.env.NEXT_PUBLIC_STUDENT_APP_URL);
