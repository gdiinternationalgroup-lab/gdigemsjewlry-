import type { UserRole } from "@gdi/supabase";

export const ROLE_LABELS: Record<UserRole, string> = {
  student: "Academy Student",
  teacher: "Faculty / Gemologist",
  client: "Service Hub Client",
  customer: "Online Shop Customer",
  employee_hr_finance: "HR & Finance",
  employee_marketing: "Marketing & Sales",
  admin: "Master OS Administrator",
};

export const ALL_USER_ROLES: UserRole[] = [
  "student",
  "teacher",
  "client",
  "customer",
  "employee_hr_finance",
  "employee_marketing",
  "admin",
];

export const MASTER_OS_STAFF_ROLES: UserRole[] = [
  "admin",
  "teacher",
  "employee_hr_finance",
  "employee_marketing",
];

export const MASTER_OS_MODULE_ROLES: Record<
  | "dashboard"
  | "academy"
  | "attendance"
  | "students"
  | "onlineClasses"
  | "library"
  | "feedback"
  | "employees",
  UserRole[]
> = {
  dashboard: MASTER_OS_STAFF_ROLES,
  academy: ["admin", "teacher", "employee_hr_finance"],
  attendance: ["admin", "teacher"],
  students: ["admin", "teacher"],
  onlineClasses: ["admin", "teacher"],
  library: ["admin", "employee_marketing"],
  feedback: ["admin", "employee_marketing"],
  employees: ["admin", "employee_hr_finance"],
};

export function canAccessMasterOs(role?: UserRole | null): boolean {
  if (!role) return false;
  return MASTER_OS_STAFF_ROLES.includes(role);
}
