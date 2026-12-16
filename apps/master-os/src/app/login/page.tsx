"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { canAccessMasterOs } from "@gdi/auth";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { safeLocalRedirect } from "@gdi/supabase";
import { Badge, GdiLogo } from "@gdi/ui";

function MasterOsLoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeLocalRedirect(searchParams.get("next"), "/dashboard");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError || !data.user) {
        setError("Unable to sign in. Check your details or retry shortly.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) {
        setError("Role verification is temporarily unavailable.");
        return;
      }
      if (!canAccessMasterOs(profile?.role)) {
        router.push("/unauthorized");
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("Unable to sign in. Check your details or retry shortly.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="gem-card space-y-5 p-8">
      <div>
        <label className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-nearblack">
          Staff / Admin Email
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@gdigems.lk"
          className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-nearblack">
          Password
        </label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
        />
      </div>

      {error ? (
        <div className="rounded-xl border border-cherry/30 bg-cherry/10 p-3.5 font-body text-xs font-medium text-cherry">
          {error}
        </div>
      ) : null}

      <p className="text-right text-xs"><Link href="/forgot-password" className="font-semibold text-sapphire hover:underline">Forgot password?</Link></p>
      <button type="submit" disabled={loading} className="btn-gem-blue w-full">
        <LockKeyhole className="h-4 w-4" />
        <span>
          {loading ? "Verifying Role Access…" : "Sign In to Master OS"}
        </span>
      </button>
    </form>
  );
}

export default function MasterOsLoginPage() {
  return (
    <div className="flex flex-1 items-center justify-center bg-hero px-6 py-16">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-3 text-center">
          <div className="flex justify-center">
            <img
              src="/images/gdi-logo.png"
              alt="GDI — International Academy of Gem and Jewellery"
              className="h-36 w-auto object-contain drop-shadow-[0_12px_24px_rgba(13,62,138,0.2)]"
            />
          </div>
          <Badge tone="cherry">Authorized Staff Only</Badge>
          <h1 className="font-display text-3xl font-black text-nearblack">
            GDI Master OS Login
          </h1>
          <p className="font-body text-xs leading-relaxed text-steel">
            Role-based control plane for{" "}
            <code className="font-semibold text-sapphire-deep">admin</code> and{" "}
            <code className="font-semibold text-sapphire-deep">employee_*</code>{" "}
            accounts.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="gem-card p-8 text-center font-body text-sm text-steel">
              Loading sign-in…
            </div>
          }
        >
          <MasterOsLoginInner />
        </Suspense>
      </div>
    </div>
  );
}
