"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { safeLocalRedirect } from "@gdi/supabase";
import { confirmAal2 } from "../../lib/mfa-assurance";
import { selectTotpFactor, type TotpFactor } from "../../lib/mfa-factor";

export default function MasterOsMfaPage() {
  const router = useRouter();
  const [factor, setFactor] = useState<TotpFactor | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [needsEnrollment, setNeedsEnrollment] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function prepare() {
      try {
        const supabase = createBrowserSupabaseClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) throw new Error("Sign in first to continue.");
        const { data, error: factorsError } = await supabase.auth.mfa.listFactors();
        if (factorsError) throw factorsError;
        const existing = selectTotpFactor(data.totp);
        if (!existing && data.totp.length > 0) throw new Error("Unsupported factor state.");
        if (existing) {
          if (!active) return;
          setFactor({ id: existing.id, status: existing.status });
          if (existing.status === "verified") {
            const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: existing.id });
            if (challengeError) throw challengeError;
            if (active) setChallengeId(challenge.id);
          } else if (active) {
            // The QR secret from a prior incomplete setup cannot be recovered. Offer a
            // deliberate restart instead of challenging a factor the user cannot verify.
            setNeedsEnrollment(true);
          }
        } else if (active) {
          setNeedsEnrollment(true);
        }
      } catch {
        if (active) setError("MFA could not be prepared. Sign in again or contact your administrator.");
      } finally {
        if (active) setBusy(false);
      }
    }
    void prepare();
    return () => { active = false; };
  }, []);

  async function enrollFactor() {
    setBusy(true);
    setError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      if (factor?.status === "unverified") {
        const { error: removeError } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
        if (removeError) throw removeError;
        setFactor(null);
        setChallengeId(null);
        setQrCode(null);
        setSecret(null);
      }
      const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "GDI Master OS",
      });
      if (enrollError) throw enrollError;
      setFactor({ id: enrolled.id, status: "unverified" });
      setQrCode(enrolled.totp.qr_code);
      setSecret(enrolled.totp.secret);
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: enrolled.id });
      if (challengeError) throw challengeError;
      setChallengeId(challenge.id);
      setNeedsEnrollment(false);
    } catch {
      setError("MFA enrollment could not be started. Retry or contact your administrator.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!factor || !challengeId || !/^\d{6,8}$/.test(code)) {
      setError("Enter a valid current authenticator code.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: factor.id,
        challengeId,
        code,
      });
      if (verifyError) throw verifyError;
      // The enrollment material is sensitive and must not remain visible after
      // verification, even if the assurance check fails or the session expires.
      setSecret(null);
      setQrCode(null);
      setCode("");
      setChallengeId(null);
      if (!await confirmAal2(() => supabase.auth.mfa.getAuthenticatorAssuranceLevel())) {
        setError("Verification completed, but a secure session could not be confirmed. Sign in again.");
        return;
      }
      router.replace(safeLocalRedirect(new URLSearchParams(window.location.search).get("next"), "/dashboard"));
      router.refresh();
    } catch {
      setError("Code was not accepted. Check device time and enter the current code.");
      setCode("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-16">
      <div className="gem-card space-y-5 p-8">
        <h1 className="font-display text-2xl font-bold text-nearblack">Secure staff verification</h1>
        <p className="text-sm leading-relaxed text-steel">Master OS requires a verified authenticator factor. Your secret stays in this session; never share a code or QR setup screen.</p>
        {busy && !factor && !needsEnrollment ? <p role="status" className="text-sm text-steel">Preparing verification…</p> : null}
        {needsEnrollment ? <><p className="text-sm text-steel">{factor?.status === "unverified" ? "An earlier setup was not completed. Restarting removes that unverified factor and creates a fresh QR code." : "Set up a time-based authenticator to continue to staff tools."}</p><button type="button" disabled={busy} onClick={enrollFactor} className="btn-gem-blue w-full disabled:opacity-60">{busy ? "Starting setup…" : factor?.status === "unverified" ? "Restart authenticator setup" : "Set up an authenticator"}</button></> : null}
        {qrCode ? <div className="space-y-3"><p className="text-sm font-semibold">Scan this one-time setup QR with your authenticator app:</p><img src={qrCode} alt="One-time authenticator enrollment QR" className="mx-auto max-h-56 max-w-56" />{secret ? <details><summary className="cursor-pointer text-xs font-semibold">Show setup key if QR scanning is unavailable</summary><code className="block break-all rounded bg-ash-light p-3 text-xs">{secret}</code></details> : null}</div> : null}
        {factor && challengeId ? <form onSubmit={verify} className="space-y-4"><label htmlFor="totp-code" className="block text-sm font-semibold">Authenticator code</label><input id="totp-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" minLength={6} maxLength={8} required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 8))} className="w-full rounded-xl border border-sapphire/20 bg-white px-4 py-3 text-center font-mono text-lg tracking-[0.4em]" /><button type="submit" disabled={busy} className="btn-gem-blue w-full disabled:opacity-60">{busy ? "Verifying…" : "Verify and continue"}</button></form> : null}
        {error ? <p role="alert" className="rounded-xl bg-cherry/10 p-3 text-xs font-semibold text-cherry">{error}</p> : null}
        <Link href="/login" className="text-sm font-semibold text-sapphire">Return to sign in</Link>
      </div>
    </div>
  );
}
