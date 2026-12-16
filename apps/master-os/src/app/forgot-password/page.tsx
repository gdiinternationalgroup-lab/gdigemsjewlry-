"use client";

import Link from "next/link";
import { useState } from "react";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";

export default function MasterOsForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=%2Fupdate-password`;
      await createBrowserSupabaseClient().auth.resetPasswordForEmail(email.trim(), { redirectTo });
    } catch {
      // Keep the same result to prevent account enumeration.
    } finally {
      setSent(true);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="gem-card space-y-5 p-8">
        <h1 className="font-display text-2xl font-bold">Reset staff password</h1>
        {sent ? <p role="status" className="text-sm text-emerald-800">If eligible, a recovery link will be sent. Check your inbox.</p> : (
          <form onSubmit={submit} className="space-y-4">
            <label htmlFor="staff-recovery-email" className="block text-sm font-semibold">Staff account email</label>
            <input id="staff-recovery-email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-sapphire/20 bg-white px-3 py-2.5" />
            <button type="submit" disabled={busy} className="btn-gem-blue w-full">{busy ? "Requesting…" : "Send recovery link"}</button>
          </form>
        )}
        <Link href="/login" className="text-sm font-semibold text-sapphire">Back to sign in</Link>
      </div>
    </div>
  );
}
