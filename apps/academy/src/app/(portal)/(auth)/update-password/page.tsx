"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 12) {
      setError("Use at least 12 characters.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Recovery session is invalid or expired.");
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setSaved(true);
    } catch {
      setError("Password could not be updated. Request a new recovery link and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="surface-ash-blue min-h-[60vh] py-16">
      <div className="mx-auto max-w-md px-6">
        <div className="gem-card space-y-5 p-8">
          <h1 className="font-display text-2xl font-bold text-nearblack">Choose a new password</h1>
          {saved ? (
            <div role="status" className="space-y-4"><p className="text-sm text-emerald-800">Password updated. You can sign in with your new password.</p><button type="button" onClick={() => router.replace("/login")} className="btn-gem-blue">Continue to sign in</button></div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <label htmlFor="new-password" className="block text-sm font-semibold">New password (at least 12 characters)</label>
              <input id="new-password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-sapphire/20 bg-white px-3.5 py-2.5 text-sm" />
              <label htmlFor="confirm-password" className="block text-sm font-semibold">Confirm new password</label>
              <input id="confirm-password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={confirm} onChange={(event) => setConfirm(event.target.value)} className="w-full rounded-xl border border-sapphire/20 bg-white px-3.5 py-2.5 text-sm" />
              {error ? <p role="alert" className="text-xs text-cherry">{error}</p> : null}
              <button type="submit" disabled={busy} className="btn-gem-blue w-full disabled:opacity-60">{busy ? "Updating…" : "Update password"}</button>
            </form>
          )}
          <Link href="/login" className="inline-block text-sm font-semibold text-sapphire hover:underline">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
