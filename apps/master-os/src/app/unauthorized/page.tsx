"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import { Badge } from "@gdi/ui";

export default function UnauthorizedPage() {
  const router = useRouter();
  const { profile, signOut } = useSupabaseAuth();

  return (
    <div className="flex flex-1 items-center justify-center bg-hero px-6 py-20">
      <div className="gem-card max-w-md space-y-5 p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-cherry" />
        <Badge tone="cherry">RBAC Policy Enforcement</Badge>
        <h1 className="font-display text-2xl font-bold text-nearblack">
          Access Restricted
        </h1>
        <p className="font-body text-sm leading-relaxed text-steel">
          Your current role (
          <code className="font-semibold text-nearblack">
            {profile?.role ?? "student"}
          </code>
          ) does not have permission to open this GDI Master OS module.
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/dashboard" className="btn-ghost">
            Return to Permitted View
          </Link>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.push("/login");
            }}
            className="btn-gem-red"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
