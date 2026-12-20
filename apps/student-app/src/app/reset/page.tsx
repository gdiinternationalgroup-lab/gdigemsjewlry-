"use client";
import Link from "next/link";
import { useState } from "react";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { studentBackendReady } from "@/lib/config";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function update(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!studentBackendReady) { setMessage("Password recovery is not configured here."); return; }
    setBusy(true); setMessage("");
    try {
      const supabase = createBrowserSupabaseClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("No recovery session");
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      await supabase.auth.signOut();
      setPassword(""); setMessage("Password updated. Please sign in again.");
    } catch { setMessage("Password could not be updated. Request a new recovery link or contact Admissions."); }
    finally { setBusy(false); }
  }
  return <main className="narrow"><Link href="/" className="back">← Student home</Link><section className="panel"><p className="eyebrow">ACCOUNT RECOVERY</p><h1>Set a new password</h1><p>Open the recovery link on the same device where you requested it.</p><form onSubmit={update}><label htmlFor="new-password">New password</label><input id="new-password" type="password" minLength={12} required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /><button disabled={busy || !studentBackendReady}>Update password</button></form>{message && <p role="status">{message}</p>}</section></main>;
}
