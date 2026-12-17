"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { AdmissionsLink } from "@/components/AdmissionsLink";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { safeLocalRedirect } from "@gdi/supabase";
import { Badge } from "@gdi/ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createBrowserSupabaseClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError("Unable to sign in. Check your details or retry shortly.");
        return;
      }

      router.replace(safeLocalRedirect(new URLSearchParams(window.location.search).get("next"), "/student"));
      router.refresh();
    } catch {
      setError("Unable to sign in. Check your details or retry shortly.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="surface-ash-blue py-16 sm:py-24">
      <div className="mx-auto max-w-md space-y-6 px-6">
        <div className="space-y-3 text-center">
          <img
            src="/images/gdi-logo.webp"
            alt="GDI — International Academy of Gem and Jewellery"
            className="mx-auto h-36 w-auto object-contain drop-shadow-[0_12px_24px_rgba(13,62,138,0.2)]"
          />
          <Badge tone="sapphire">Student &amp; Member Login</Badge>
          <h1 className="font-display text-3xl font-black text-nearblack">
            Sign In to GDI Academy
          </h1>
          <p className="font-body text-sm text-steel">
            Access your Student QR Pass, attendance rewards, enrolled courses,
            and subscribed library publications.
          </p>
        </div>

        <form onSubmit={handleLogin} className="gem-card space-y-5 p-8">
          <div>
            <label className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-nearblack">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              className="w-full rounded-xl border border-sapphire/20 bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-nearblack">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-sapphire/20 bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
            />
          </div>

          <p className="text-right text-xs"><Link href="/forgot-password" className="font-semibold text-sapphire hover:underline">Forgot password?</Link></p>

          {error ? (
            <div className="rounded-xl border border-cherry/30 bg-cherry/10 p-3.5 font-body text-xs font-semibold text-cherry">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="btn-gem-blue w-full"
          >
            <LogIn className="h-4 w-4" />
            <span>{loading ? "Signing In…" : "Sign In"}</span>
          </button>

          <p className="text-center font-body text-xs text-steel">
            New to GDI Academy?{" "}
            <AdmissionsLink className="font-bold text-cherry hover:underline">
              Create a Student Account →
            </AdmissionsLink>
          </p>
        </form>
      </div>
    </div>
  );
}
