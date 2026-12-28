// Defensive build-time guard, not a secret scanner or a substitute for rotation.
// Next.js can inline NEXT_PUBLIC_* values into browser bundles during build.
// Never include values in exceptions or logs.
export const APPROVED_GDI_PROJECT_REF = "qxzraecsywjqefjzsmca";

/** Required for the explicitly designated connected release build, not public-only previews. */
export function assertConnectedReleaseEnv(env) {
  if (env.GDI_CONNECTED_RELEASE !== "true") return;
  const key = (env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "").trim();
  if (env.NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF !== APPROVED_GDI_PROJECT_REF || !key) {
    throw new Error("Connected release requires the approved project reference and a public Supabase key.");
  }
  // This only recognizes likely public-key formats; it cannot establish key
  // ownership or validity. Verify the deployed connection independently.
  let publicKeyForm = /^sb_publishable_[A-Za-z0-9_-]+$/.test(key);
  const parts = key.split(".");
  if (!publicKeyForm && parts.length === 3 && parts.every(Boolean) && parts[1].length <= 8192 && /^[A-Za-z0-9_-]+$/.test(parts[1])) {
    try { publicKeyForm = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"))?.role === "anon"; } catch { /* rejected below */ }
  }
  if (!publicKeyForm) throw new Error("Connected release requires a recognizable publishable or anon key.");
  // assertSafePublicEnv performs exact HTTPS origin and privileged-key checks.
  assertSafePublicEnv(env);
}

export function assertSafePublicEnv(env) {
  const expected = env.NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF;
  if (expected) {
    let valid = /^[a-z0-9]{20}$/.test(expected);
    try {
      const url = new URL(env.NEXT_PUBLIC_SUPABASE_URL ?? "");
      valid &&= url.protocol === "https:" && url.hostname === `${expected}.supabase.co` &&
        !url.username && !url.password && !url.port && (url.pathname === "/" || url.pathname === "") && !url.search && !url.hash;
    } catch { valid = false; }
    if (!valid) throw new Error("Supabase build configuration does not match the expected project.");
  }
  for (const [name, raw] of Object.entries(env)) {
    if (!name.startsWith("NEXT_PUBLIC_") || typeof raw !== "string" || !raw.trim()) continue;
    const value = raw.trim();
    if (/(?:SECRET|SERVICE_ROLE|PRIVATE_KEY|RESEND_API_KEY)/i.test(name) || /^sb_secret_/i.test(value)) {
      throw new Error("A privileged credential appears in a public build variable; remove it before building.");
    }
    // A legacy Supabase service-role JWT can be identified by its unverified
    // payload. This is classification only, not signature validation; many
    // secret formats are undetectable and all privileged values must stay out.
    const parts = value.split(".");
    if (parts.length === 3 && parts[1].length <= 8192 && /^[A-Za-z0-9_-]+$/.test(parts[1])) {
      let payload;
      try { payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")); } catch { continue; }
      if (payload && typeof payload === "object" && ["service_role", "supabase_admin"].includes(payload.role)) {
        throw new Error("A privileged credential appears in a public build variable; remove it before building.");
      }
    }
  }
}
