"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { isSupabaseConfigured } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";

function AuthCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("Verifying student session…");

  useEffect(() => {
    const code = searchParams.get("code");
    const next = searchParams.get("next") || "/student";

    if (!isSupabaseConfigured()) {
      router.replace("/login");
      return;
    }

    const supabase = createBrowserSupabaseClient();

    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
        if (error) {
          setStatus("Authentication failed. Redirecting to sign in…");
          router.replace("/login?error=auth_callback_failed");
        } else {
          router.replace(next);
        }
      });
    } else {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          router.replace(next);
        } else {
          router.replace("/login");
        }
      });
    }
  }, [router, searchParams]);

  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center font-body text-sm text-steel">
      {status}
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-6 py-24 text-center font-body text-sm text-steel">
          Completing sign in…
        </div>
      }
    >
      <AuthCallbackHandler />
    </Suspense>
  );
}
