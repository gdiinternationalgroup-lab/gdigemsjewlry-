"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { QrCode } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import { GdiLogo } from "@gdi/ui";

const NAV_ITEMS = [
  { href: "/courses", label: "Courses" },
  { href: "/academic", label: "Academic" },
  { href: "/jobs", label: "Jobs" },
  { href: "/international-market", label: "International Market" },
  { href: "/future", label: "Future" },
  { href: "/government", label: "Government" },
  { href: "/library", label: "Online Library" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, profile } = useSupabaseAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-sapphire-ice/15 bg-navy/[0.92] backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-12">
        <Link href="/" className="shrink-0">
          <GdiLogo lightText />
        </Link>

        <nav className="hidden items-center gap-6 xl:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 font-body text-[14px] font-medium transition ${
                  active
                    ? "text-sapphire-ice after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-sapphire"
                    : "text-white/80 hover:text-sapphire-ice"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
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
                className="hidden font-body text-sm font-medium text-white/80 transition hover:text-sapphire-ice sm:inline-block"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="btn-gem-blue !px-5 !py-2.5 !text-xs"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Navigation Strip */}
      <div className="flex gap-5 overflow-x-auto border-t border-white/10 px-4 py-2.5 text-xs xl:hidden">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 font-body font-medium ${
                active
                  ? "text-sapphire-ice underline underline-offset-4"
                  : "text-white/75 hover:text-sapphire-ice"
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
