"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import QRCode from "qrcode";
import { useSupabaseAuth } from "@gdi/auth";
import { parseAttendanceQrToken, type Student } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge } from "@gdi/ui";
import { studentQrEnabled } from "@/lib/features";

type StudentQrRecord = Pick<
  Student,
  "id" | "profile_id" | "student_id_number" | "status" | "enrolled_at" | "qr_code" | "qr_image_url"
>;

export default function StudentQrPage() {
  const { user, profile } = useSupabaseAuth();
  const [student, setStudent] = useState<StudentQrRecord | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [signedStorageUrl, setSignedStorageUrl] = useState<string | null>(null);
  const [syncingStorage, setSyncingStorage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!studentQrEnabled || !user) {
      setLoading(false);
      return;
    }
    const supabase = createBrowserSupabaseClient();
    let active = true;

    async function load() {
      try {
        const { data, error: queryError } = await supabase
          .from("students")
          .select("id,profile_id,student_id_number,status,enrolled_at,qr_code,qr_image_url")
          .eq("profile_id", user!.id)
          .maybeSingle();
        if (queryError) throw queryError;
        if (!data) throw new Error("Your student record is not available yet.");
        if (!active) return;
        setStudent(data);
        if (data.status !== "active") return;

        const token = parseAttendanceQrToken(data.qr_code);
        if (!token || !data.qr_code) {
          setError("Your pass needs a secure QR refresh. Use the button below to generate it.");
          return;
        }
        const pngUrl = await QRCode.toDataURL(data.qr_code, {
          width: 360,
          margin: 2,
          color: { dark: "#0A1428", light: "#FFFFFF" },
        });
        if (active) setQrDataUrl(pngUrl);
      } catch {
        if (active) setError("Student pass could not be loaded. Please retry in a moment.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [user]);

  async function syncToSupabaseStorage() {
    if (!student || !user || syncingStorage) return;
    if (student.status !== "active") {
      setError("Your admission is awaiting staff approval. QR passes are issued only for active students.");
      return;
    }
    setSyncingStorage(true);
    setError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error: invokeError } = await supabase.functions.invoke("generate-student-qr", {
        body: {},
      });
      if (invokeError || !data?.qr_code || !parseAttendanceQrToken(data.qr_code)) {
        throw new Error("Secure QR could not be generated. Please contact Academy support.");
      }

      const pngUrl = await QRCode.toDataURL(data.qr_code, {
        width: 360,
        margin: 2,
        color: { dark: "#0A1428", light: "#FFFFFF" },
      });
      setStudent({ ...student, qr_code: data.qr_code, qr_image_url: data.qr_image_url ?? null });
      setQrDataUrl(pngUrl);
      setSignedStorageUrl(data.qr_image_url ?? null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Secure QR could not be generated.");
    } finally {
      setSyncingStorage(false);
    }
  }

  if (!studentQrEnabled) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="gem-card space-y-4 p-8 text-center">
          <Badge tone="sapphire">Student pass paused</Badge>
          <h1 className="font-display text-xl font-bold text-nearblack">Private QR access is being verified</h1>
          <p role="status" className="font-body text-sm leading-relaxed text-steel">
            QR generation and downloads are unavailable until the deployed function and private storage controls are verified.
            Contact Academy support if you need attendance assistance.
          </p>
          <a href="mailto:admissions@gdigems.lk" className="btn-ghost">Contact Academy support</a>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="gem-card p-10 text-center font-body text-sm text-steel">Loading your Student QR Pass…</div>;
  }

  if (!student) {
    return <div className="gem-card p-10 text-center font-body text-sm text-steel">{error || "Student record unavailable."}</div>;
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="gem-card space-y-6 p-8 text-center">
        <img src="/images/gdi-logo.png" alt="GDI — International Academy of Gem and Jewellery" className="mx-auto h-28 w-auto object-contain" />
        <Badge tone={student.status === "active" ? "sapphire" : "cherry"}>
          {student.status === "active" ? "Official GDI Student Pass" : "Admission review pending"}
        </Badge>
        <div>
          <h2 className="font-display text-2xl font-bold text-nearblack">{profile?.full_name || "GDI Student"}</h2>
          <p className="mt-1 font-mono text-sm font-bold text-sapphire">{student.student_id_number}</p>
        </div>

        <div className="mx-auto flex h-64 w-64 items-center justify-center rounded-2xl border border-ash-mid bg-white p-4 shadow-card">
          {student.status !== "active" ? (
            <span className="font-body text-xs text-steel">Your QR pass will be available after Academy approval.</span>
          ) : qrDataUrl ? (
            <img src={qrDataUrl} alt="Private GDI attendance QR pass" className="h-full w-full object-contain" />
          ) : (
            <span className="font-body text-xs text-steel">Generate your secure QR pass below.</span>
          )}
        </div>

        {student.status !== "active" ? (
          <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-50 p-3 font-body text-xs text-amber-900">
            Attendance passes are issued only after admission approval. Contact Academy support if you need an update.
          </p>
        ) : null}
        {error ? <p role="alert" className="rounded-xl border border-cherry/30 bg-cherry/10 p-3 font-body text-xs font-semibold text-cherry">{error}</p> : null}
        {student.status === "active" ? (
          <>
            <p className="font-body text-xs text-steel">The pass contains a random token, not your student number. Keep it private.</p>
            <div className="flex flex-wrap justify-center gap-3">
              {qrDataUrl ? (
                <a href={qrDataUrl} download={`${student.student_id_number}-qr.png`} className="btn-gem-blue !px-5 !py-2.5 !text-xs">
                  <Download className="h-4 w-4" /><span>Download QR PNG</span>
                </a>
              ) : null}
              <button type="button" disabled={syncingStorage} onClick={syncToSupabaseStorage} className="btn-ghost !px-5 !py-2.5 !text-xs">
                <RefreshCw className={`h-3.5 w-3.5 ${syncingStorage ? "animate-spin" : ""}`} />
                <span>{syncingStorage ? "Generating…" : "Generate / Refresh Secure Pass"}</span>
              </button>
              {signedStorageUrl ? (
                <a href={signedStorageUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-5 !py-2.5 !text-xs">
                  Open private stored copy (60-second link)
                </a>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
