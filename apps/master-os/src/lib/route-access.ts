import { MASTER_OS_MODULE_ROLES } from "@gdi/auth/roles";
import type { UserRole } from "@gdi/supabase";

const ROUTE_ACCESS_RULES: Array<{ prefix: string; roles: UserRole[] }> = [
  { prefix: "/api/attendance", roles: MASTER_OS_MODULE_ROLES.attendance },
  { prefix: "/employees", roles: MASTER_OS_MODULE_ROLES.employees },
  { prefix: "/feedback", roles: MASTER_OS_MODULE_ROLES.feedback },
  { prefix: "/content", roles: MASTER_OS_MODULE_ROLES.feedback },
  { prefix: "/academy/attendance", roles: MASTER_OS_MODULE_ROLES.attendance },
  { prefix: "/academy/online-classes", roles: MASTER_OS_MODULE_ROLES.onlineClasses },
  { prefix: "/academy/students", roles: MASTER_OS_MODULE_ROLES.students },
  { prefix: "/academy/library", roles: MASTER_OS_MODULE_ROLES.library },
  { prefix: "/academy", roles: MASTER_OS_MODULE_ROLES.academy },
  { prefix: "/students", roles: MASTER_OS_MODULE_ROLES.students },
  { prefix: "/online-classes", roles: MASTER_OS_MODULE_ROLES.onlineClasses },
  { prefix: "/qr-attendance", roles: MASTER_OS_MODULE_ROLES.attendance },
  { prefix: "/dashboard", roles: MASTER_OS_MODULE_ROLES.dashboard },
];

function matchesPath(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * Apply the same module role map at the server boundary as the sidebar uses.
 * Unknown routes fail closed; protected APIs still enforce their own role/RLS checks.
 */
export function canAccessMasterOsRoute(pathname: string, role?: UserRole | null): boolean {
  if (!role) return false;
  if (pathname === "/") return MASTER_OS_MODULE_ROLES.dashboard.includes(role);

  const rule = ROUTE_ACCESS_RULES.find(({ prefix }) => matchesPath(pathname, prefix));
  return Boolean(rule?.roles.includes(role));
}
