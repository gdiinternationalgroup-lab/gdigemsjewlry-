"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  QrCode,
  ShieldAlert,
  Users,
  Video,
} from "lucide-react";
import { MASTER_OS_MODULE_ROLES, useSupabaseAuth } from "@gdi/auth";
import type { UserRole } from "@gdi/supabase";
import { canAccessMasterOsRoute } from "@/lib/route-access";
import { Badge, GdiLogo } from "@gdi/ui";

interface NavLinkItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const NAV_LINKS: NavLinkItem[] = [
  {
    href: "/dashboard",
    label: "Overview KPIs",
    icon: LayoutDashboard,
    roles: MASTER_OS_MODULE_ROLES.dashboard,
  },
  {
    href: "/academy/students",
    label: "Students & Approvals",
    icon: Users,
    roles: MASTER_OS_MODULE_ROLES.students,
  },
  {
    href: "/academy/attendance",
    label: "QR Scanner & Vouchers",
    icon: QrCode,
    roles: MASTER_OS_MODULE_ROLES.attendance,
  },
  {
    href: "/academy/courses",
    label: "Courses CRUD",
    icon: GraduationCap,
    roles: MASTER_OS_MODULE_ROLES.academy,
  },
  {
    href: "/academy/online-classes",
    label: "Online Classes",
    icon: Video,
    roles: MASTER_OS_MODULE_ROLES.onlineClasses,
  },
  {
    href: "/academy/library",
    label: "Library Vault",
    icon: BookOpen,
    roles: MASTER_OS_MODULE_ROLES.library,
  },
  {
    href: "/academy/jobs",
    label: "Global Jobs",
    icon: Briefcase,
    roles: MASTER_OS_MODULE_ROLES.academy,
  },
  {
    href: "/feedback",
    label: "Feedback & Marketing",
    icon: Megaphone,
    roles: MASTER_OS_MODULE_ROLES.feedback,
  },
  {
    href: "/employees",
    label: "Employees & RBAC",
    icon: ShieldAlert,
    roles: MASTER_OS_MODULE_ROLES.employees,
  },
];

export function MasterOsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, signOut } = useSupabaseAuth();

  const role = profile?.role;
  const visibleLinks = role
    ? NAV_LINKS.filter((item) => item.roles.includes(role) && canAccessMasterOsRoute(item.href, role))
    : [];

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* Royal Sapphire Sidebar */}
      <aside className="w-full shrink-0 border-b border-sapphire-ice/25 bg-gradient-to-b from-[#0C2F6E] to-[#0A2557] p-5 text-white lg:w-72 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between lg:block">
          <div>
            <GdiLogo compact lightText />
            <p className="mt-2 font-body text-[11px] font-bold uppercase tracking-[0.18em] text-sapphire-ice">
              Master OS Control Plane
            </p>
          </div>
          {role ? <Badge tone="cherry">{role}</Badge> : null}
        </div>

        <nav className="mt-6 flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
          {visibleLinks.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 font-body text-xs font-medium transition sm:text-sm ${
                  active
                    ? "bg-gem-blue font-semibold text-white shadow-gem-blue"
                    : "text-white/75 hover:bg-white/[0.06] hover:text-sapphire-ice"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 hidden border-t border-white/10 pt-4 lg:block">
          <p className="truncate font-body text-xs text-white/60">
            {profile?.full_name || user?.email}
          </p>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.push("/login");
            }}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-2 font-body text-xs font-semibold text-white/85 transition hover:border-cherry-glow/60 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Ash Light Workspace (#F0F4F8) */}
      <main className="flex-1 bg-ash-light p-6 lg:p-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
