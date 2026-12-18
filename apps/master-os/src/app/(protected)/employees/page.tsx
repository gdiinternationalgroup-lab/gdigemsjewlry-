"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { ALL_USER_ROLES, ROLE_LABELS, useSupabaseAuth } from "@gdi/auth";
import type { Profile, UserRole } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";

const roleManagementEnabled = process.env.NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT === "true";
type EmployeeProfile = Pick<Profile, "id" | "full_name" | "phone" | "role">;

export default function MasterOsEmployeesPage() {
  const { profile: currentProfile, loading: authLoading } = useSupabaseAuth();
  const [profiles, setProfiles] = useState<EmployeeProfile[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const canViewProfiles =
    currentProfile?.role === "admin" || currentProfile?.role === "employee_hr_finance";

  const loadProfiles = useCallback(async () => {
    if (!canViewProfiles) return;
    const supabase = createBrowserSupabaseClient();
    let query = supabase
      .from("profiles")
      .select("id,full_name,phone,role");
    if (currentProfile?.role === "employee_hr_finance") {
      query = query.in("role", ["admin", "teacher", "employee_hr_finance", "employee_marketing"]);
    }
    const { data, error } = await query;
    if (error) {
      setErrorMessage("Profiles could not be loaded. Check your authorized access and retry.");
      setProfiles([]);
      return;
    }
    setProfiles(data ?? []);
    setErrorMessage(null);
  }, [canViewProfiles, currentProfile?.role]);

  useEffect(() => {
    if (authLoading) return;
    if (!canViewProfiles) {
      setProfiles([]);
      setErrorMessage("This directory is restricted to administrators and HR staff.");
      return;
    }
    void loadProfiles();
  }, [authLoading, canViewProfiles, loadProfiles]);

  async function updateRole(profileId: string, newRole: UserRole) {
    if (!roleManagementEnabled) {
      setErrorMessage("Role changes are paused until the database routine and self-service role-update policy are verified.");
      return;
    }
    if (currentProfile?.role !== "admin" || profileId === currentProfile.id || savingId) {
      setErrorMessage("Only an administrator may change another user’s role.");
      return;
    }
    setStatusMessage(null);
    setErrorMessage(null);
    setSavingId(profileId);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.rpc("admin_set_profile_role", {
        p_profile_id: profileId,
        p_new_role: newRole,
      });
      if (error) throw error;
      setStatusMessage(`Updated role to ${ROLE_LABELS[newRole]}.`);
      await loadProfiles();
    } catch {
      setErrorMessage("Role update failed. No change was confirmed; retry or contact an administrator.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Administrator-only RBAC"
        title="Employee & Role Management"
        description="Role changes remain paused until the restricted database function and self-service role-update policy are verified. Profile data is limited to authorized administrators and HR staff."
      />

      {statusMessage ? (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 font-body text-xs font-semibold text-emerald-700">
          <ShieldCheck className="h-4 w-4" /><span>{statusMessage}</span>
        </div>
      ) : null}
      {errorMessage ? <p role="alert" className="rounded-xl border border-cherry/30 bg-cherry/10 p-4 font-body text-xs font-semibold text-cherry">{errorMessage}</p> : null}
      {currentProfile?.role !== "admin" || !roleManagementEnabled ? (
        <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 font-body text-xs font-semibold text-amber-900">
          {roleManagementEnabled
            ? "Read-only access. Role changes are restricted to administrators."
            : "Role changes are paused until the database role function and self-update protections are verified."}
        </p>
      ) : null}

      <div className="gem-card overflow-x-auto">
        <table className="w-full text-left font-body text-sm">
          <thead className="border-b border-ash-mid bg-ash-light text-xs font-semibold uppercase tracking-wider text-steel">
            <tr><th className="px-5 py-3.5">User</th><th className="px-5 py-3.5">Phone</th><th className="px-5 py-3.5">Current Role</th><th className="px-5 py-3.5 text-right">Assign Role</th></tr>
          </thead>
          <tbody className="divide-y divide-ash-light">
            {profiles.map((profile) => (
              <tr key={profile.id} className="hover:bg-ash-light/50">
                <td className="px-5 py-4"><p className="font-semibold text-nearblack">{profile.full_name || "Unnamed Account"}</p><p className="font-mono text-xs text-steel">{profile.id}</p></td>
                <td className="px-5 py-4 text-xs text-nearblack">{profile.phone || "—"}</td>
                <td className="px-5 py-4"><Badge tone={profile.role === "admin" ? "cherry" : profile.role === "teacher" || profile.role.startsWith("employee_") ? "sapphire" : "silver"}>{ROLE_LABELS[profile.role]}</Badge></td>
                <td className="px-5 py-4 text-right">
                  <select
                    aria-label={`Role for ${profile.full_name || profile.id}`}
                    value={profile.role}
                    disabled={!roleManagementEnabled || currentProfile?.role !== "admin" || profile.id === currentProfile.id || savingId !== null}
                    onChange={(event) => void updateRole(profile.id, event.target.value as UserRole)}
                    className="rounded-lg border border-ash-mid bg-ash-light px-3 py-1.5 font-body text-xs font-medium text-nearblack focus:border-sapphire focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {ALL_USER_ROLES.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]} ({role})</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {!profiles.length && !errorMessage ? <tr><td colSpan={4} className="px-5 py-8 text-center text-sm text-steel">No profiles available.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
