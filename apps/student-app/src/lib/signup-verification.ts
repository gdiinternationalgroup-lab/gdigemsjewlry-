/** Builds a Supabase signup email OTP request; never logs or persists the token. */
export function signupVerificationRequest(email: string, token: string): { email: string; token: string; type: "signup" } | null {
  const trimmedEmail = email.trim();
  const trimmedToken = token.trim();
  // The provider enforces token format, expiry, attempt limits and email validity.
  if (!trimmedEmail || !trimmedToken || trimmedToken.length > 128) return null;
  return { email: trimmedEmail, token: trimmedToken, type: "signup" };
}
