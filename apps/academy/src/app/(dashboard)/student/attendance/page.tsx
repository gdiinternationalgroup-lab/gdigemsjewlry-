"use client";

import { useEffect, useState } from "react";
import { CalendarCheck2, Gift } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import type { Attendance, Voucher } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge } from "@gdi/ui";

export default function StudentAttendancePage() {
  const { user } = useSupabaseAuth();
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const supabase = createBrowserSupabaseClient();

    async function load() {
      const { data: studentRow } = await supabase
        .from("students")
        .select("id")
        .eq("profile_id", user!.id)
        .maybeSingle();

      if (studentRow) {
        const [attRes, vouRes] = await Promise.all([
          supabase
            .from("attendance")
            .select("*")
            .eq("student_id", studentRow.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("vouchers")
            .select("*")
            .eq("student_id", studentRow.id)
            .order("created_at", { ascending: false }),
        ]);
        setAttendance(attRes.data ?? []);
        setVouchers(vouRes.data ?? []);
      }
      setLoading(false);
    }

    void load();
  }, [user]);

  const progressTowardNext = attendance.length % 5;

  if (loading) {
    return (
      <div className="gem-card p-10 text-center font-body text-sm text-steel">
        Loading attendance &amp; voucher history…
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="gem-card space-y-5 p-6 lg:col-span-7">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="h-5 w-5 text-sapphire" />
            <h2 className="font-display text-lg font-bold text-nearblack">
              Attendance Log
            </h2>
          </div>
          <Badge tone="sapphire">{attendance.length} Total Scans</Badge>
        </div>

        <div className="rounded-xl border border-ash-mid bg-ash-light p-4">
          <div className="flex items-center justify-between font-body text-xs text-steel">
            <span>Progress to next LKR 2,500 Attendance Reward Voucher</span>
            <span className="font-bold text-sapphire">
              {progressTowardNext} / 5 scans
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-gem-blue transition-all"
              style={{ width: `${(progressTowardNext / 5) * 100}%` }}
            />
          </div>
        </div>

        {attendance.length === 0 ? (
          <p className="py-6 text-center font-body text-sm text-steel">
            No classroom scans logged yet. Present your QR code at reception to
            record attendance.
          </p>
        ) : (
          <div className="space-y-2.5">
            {attendance.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-xl border border-ash-mid bg-white px-4 py-3 font-body text-sm"
              >
                <span className="font-medium uppercase text-nearblack">
                  {row.method} Scan · {row.date}
                </span>
                <span className="text-xs text-steel">
                  {new Date(row.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="gem-card space-y-5 p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-cherry" />
            <h2 className="font-display text-lg font-bold text-nearblack">
              Earned Vouchers
            </h2>
          </div>
          <Badge tone="cherry">{vouchers.length} Issued</Badge>
        </div>

        {vouchers.length === 0 ? (
          <p className="py-6 text-center font-body text-sm text-steel">
            Vouchers unlocked via attendance milestones or issued by GDI Master
            OS appear here automatically.
          </p>
        ) : (
          <div className="space-y-3">
            {vouchers.map((voucher) => (
              <div
                key={voucher.id}
                className="rounded-xl border border-sapphire/30 bg-sapphire-crystal/60 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-sapphire-deep">
                    {voucher.code}
                  </span>
                  <Badge tone={voucher.is_used ? "silver" : "emerald"}>
                    {voucher.is_used ? "Redeemed" : "Active"}
                  </Badge>
                </div>
                <p className="mt-1 font-display text-base font-bold text-nearblack">
                  LKR {Number(voucher.value).toLocaleString()} Reward Credit
                </p>
                <p className="mt-1 font-body text-xs text-steel">
                  Issued {new Date(voucher.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
