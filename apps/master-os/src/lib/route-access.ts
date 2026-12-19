import { MASTER_OS_MODULE_ROLES } from "@gdi/auth/roles";
import type { UserRole } from "@gdi/supabase";

// Core Release 01 allowlist. Future route source stays in the repository, but
// neither direct navigation nor API paths are enabled by hiding a sidebar item.
const ROUTE_ACCESS_RULES: Array<{ prefix: string; roles: UserRole[] }> = [
  { prefix: "/employees", roles: MASTER_OS_MODULE_ROLES.employees },
  { prefix: "/academy/students", roles: MASTER_OS_MODULE_ROLES.students },
  { prefix: "/academy/courses", roles: MASTER_OS_MODULE_ROLES.academy },
  { prefix: "/academy/library", roles: MASTER_OS_MODULE_ROLES.library },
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
  if (pathname === "/students" || pathname === "/students/approve") return MASTER_OS_MODULE_ROLES.students.includes(role);

  const rule = ROUTE_ACCESS_RULES.find(({ prefix }) => matchesPath(pathname, prefix));
  return Boolean(rule?.roles.includes(role));
}
