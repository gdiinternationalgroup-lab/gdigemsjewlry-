"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { QrCode, UserPlus } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import { GdiLogo } from "@gdi/ui";
import { AdmissionsLink } from "@/components/AdmissionsLink";

const NAV_ITEMS = [
  { href: "/courses", label: "Courses" },
  { href: "/academic", label: "Academic" },
  { href: "/jobs", label: "Jobs" },
  { href: "/international-market", label: "International Market" },
  { href: "/government", label: "Government" },
  { href: "/future", label: "Future" },
  { href: "/library", label: "Online Library" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, profile } = useSupabaseAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-ash-mid/80 bg-white/95 shadow-[0_6px_22px_-10px_rgba(21,25,34,0.1)] backdrop-blur-xl">
      <div className="mx-auto flex h-[82px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-12">
        <Link href="/academy" className="shrink-0">
          <GdiLogo lightText={false} />
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 font-display text-[13.5px] font-semibold transition ${
                  active
                    ? "border border-sapphire/25 bg-[#F1F4F9] text-sapphire-deep"
                    : "text-nearblack/80 hover:bg-[#F3F5F8] hover:text-sapphire-deep"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="hidden rounded-lg border border-ash-mid/80 bg-[#F5F7FA] px-3 py-2 font-display text-xs font-semibold text-steel transition hover:border-sapphire/40 hover:text-sapphire-deep md:inline-flex"
          >
            ← Main Home
          </Link>
          {user ? (
            <Link
              href="/student"
              className="btn-gem-blue !px-5 !py-2.5 !text-xs"
            >
              <QrCode className="h-4 w-4" />
              <span>{profile?.full_name || "Student Portal"}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="btn-ghost hidden !px-4 !py-2.5 !text-xs sm:inline-flex"
              >
                Login
              </Link>
              <AdmissionsLink className="hidden sm:!inline-flex btn-gem-red !px-5 !py-2.5 !text-xs">
                <UserPlus className="h-3.5 w-3.5" />
                <span>Register</span>
              </AdmissionsLink>
            </>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Navigation Strip */}
      <div className="flex gap-2 overflow-x-auto border-t border-ash-mid/60 bg-[#F5F7FA] px-4 py-2 text-xs xl:hidden">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded-lg px-3 py-1.5 font-display font-semibold ${
                active
                  ? "border border-sapphire/25 bg-white text-sapphire-deep shadow-sm"
                  : "bg-white/80 text-nearblack/80"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
