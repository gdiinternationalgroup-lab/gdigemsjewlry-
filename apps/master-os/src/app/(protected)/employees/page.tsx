"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { ALL_USER_ROLES, ROLE_LABELS } from "@gdi/auth";
import type { Profile, UserRole } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";

export default function MasterOsEmployeesPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function loadProfiles() {
    const supabase = createBrowserSupabaseClient();
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    setProfiles(data ?? []);
  }

  useEffect(() => {
    void loadProfiles();
  }, []);

  async function updateRole(profileId: string, newRole: UserRole) {
    setStatusMessage(null);
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", profileId);

    if (!error) {
      if (
        newRole === "admin" ||
        newRole === "teacher" ||
        newRole.startsWith("employee_")
      ) {
        const department: "hr_finance" | "marketing_sales" | "teachers" | "admin" =
          newRole === "admin"
            ? "admin"
            : newRole === "teacher"
              ? "teachers"
              : newRole === "employee_marketing"
                ? "marketing_sales"
                : "hr_finance";

        await supabase.from("employees").upsert(
          {
            profile_id: profileId,
            department,
            position: ROLE_LABELS[newRole],
          },
          { onConflict: "profile_id" }
        );
      }
      setStatusMessage(`Updated role to ${ROLE_LABELS[newRole]}.`);
      await loadProfiles();
    }
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Admin-Only RBAC"
        title="Employee & Role Management"
        description="Assign Master OS permissions across Admin, Faculty, HR & Finance, and Marketing & Sales staff."
      />

      {statusMessage ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 font-body text-xs font-semibold text-emerald-700">
          <ShieldCheck className="h-4 w-4" />
          <span>{statusMessage}</span>
        </div>
      ) : null}

      <div className="gem-card overflow-x-auto">
        <table className="w-full text-left font-body text-sm">
          <thead className="border-b border-ash-mid bg-ash-light text-xs font-semibold uppercase tracking-wider text-steel">
            <tr>
              <th className="px-5 py-3.5">User</th>
              <th className="px-5 py-3.5">Phone</th>
              <th className="px-5 py-3.5">Current Role</th>
              <th className="px-5 py-3.5 text-right">Assign Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ash-light">
            {profiles.map((p) => (
              <tr key={p.id} className="hover:bg-ash-light/50">
                <td className="px-5 py-4">
                  <p className="font-semibold text-nearblack">
                    {p.full_name || "Unnamed Account"}
                  </p>
                  <p className="font-mono text-xs text-steel">{p.id}</p>
                </td>
                <td className="px-5 py-4 text-xs text-nearblack">
                  {p.phone || "—"}
                </td>
                <td className="px-5 py-4">
                  <Badge
                    tone={
                      p.role === "admin"
                        ? "cherry"
                        : p.role === "teacher" || p.role.startsWith("employee_")
                          ? "sapphire"
                          : "silver"
                    }
                  >
                    {ROLE_LABELS[p.role]}
                  </Badge>
                </td>
                <td className="px-5 py-4 text-right">
                  <select
                    value={p.role}
                    onChange={(e) =>
                      updateRole(p.id, e.target.value as UserRole)
                    }
                    className="rounded-lg border border-ash-mid bg-ash-light px-3 py-1.5 font-body text-xs font-medium text-nearblack focus:border-sapphire focus:outline-none"
                  >
                    {ALL_USER_ROLES.map((roleOpt) => (
                      <option key={roleOpt} value={roleOpt}>
                        {ROLE_LABELS[roleOpt]} ({roleOpt})
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
