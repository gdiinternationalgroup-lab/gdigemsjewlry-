// Existing accounts only: do not allow the Auth API to create a user.
// Delivery, template configuration and live authorization require separate verification.
export function existingAccountOtpRequest(email: string, origin: string) {
  const value = email.trim();
  if (!value || !origin) return null;
  let redirect: URL;
  try { redirect = new URL('/auth/callback', origin); } catch { return null; }
  if (redirect.origin !== origin || !['http:', 'https:'].includes(redirect.protocol)) return null;
  return { email: value, options: { shouldCreateUser: false as const, emailRedirectTo: redirect.href } };
}

export function existingAccountOtpVerification(email: string, token: string) {
  const value = email.trim();
  const code = token.trim();
  if (!value || !code || code.length > 128) return null;
  return { email: value, token: code, type: 'email' as const };
}
