"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { CalendarCheck2, LayoutDashboard, LogOut, QrCode } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import { Badge } from "@gdi/ui";

const TABS = [
  { href: "/student", label: "Overview", icon: LayoutDashboard },
  { href: "/student/qr", label: "My QR Code", icon: QrCode },
  {
    href: "/student/attendance",
    label: "Attendance & Vouchers",
    icon: CalendarCheck2,
  },
];

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, signOut } = useSupabaseAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-20 text-center font-body text-sm text-steel">
        Authenticating Student Portal…
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-[80vh] bg-ash-light py-12">
      <div className="mx-auto max-w-7xl space-y-8 px-6 lg:px-12">
        <div className="gem-card flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <div className="flex items-center gap-2">
              <Badge tone="sapphire">Student Portal</Badge>
              {profile?.role ? (
                <Badge tone="silver">{profile.role}</Badge>
              ) : null}
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold text-nearblack">
              Welcome, {profile?.full_name || user.email}
            </h1>
          </div>

          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.push("/");
            }}
            className="btn-ghost !px-4 !py-2.5 !text-xs"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        <nav className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 font-body text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-gem-blue text-white shadow-gem-blue"
                    : "border border-ash-mid bg-white text-steel hover:border-sapphire/50 hover:text-sapphire-deep"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        <div>{children}</div>
      </div>
    </div>
  );
}
