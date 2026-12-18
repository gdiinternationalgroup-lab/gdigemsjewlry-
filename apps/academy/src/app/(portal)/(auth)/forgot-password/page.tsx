"use client";

import Link from "next/link";
import { useState } from "react";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=%2Fupdate-password`;
      const { error: resetError } = await createBrowserSupabaseClient().auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (resetError) throw resetError;
      setSent(true);
    } catch {
      // Do not reveal whether an email address has an account.
      setSent(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="surface-ash-blue min-h-[60vh] py-16">
      <div className="mx-auto max-w-md space-y-5 px-6">
        <div className="gem-card space-y-5 p-8">
          <h1 className="font-display text-2xl font-bold text-nearblack">Reset your password</h1>
          {sent ? (
            <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
              If the address is eligible, a recovery link will be sent. Check your inbox and use the link on this same Academy domain.
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <label htmlFor="recovery-email" className="block text-sm font-semibold">Account email</label>
              <input id="recovery-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-sapphire/20 bg-white px-3.5 py-2.5 text-sm" />
              {error ? <p role="alert" className="text-xs text-cherry">{error}</p> : null}
              <button type="submit" disabled={busy} className="btn-gem-blue w-full disabled:opacity-60">{busy ? "Requesting…" : "Send recovery link"}</button>
            </form>
          )}
          <Link href="/login" className="inline-block text-sm font-semibold text-sapphire hover:underline">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
