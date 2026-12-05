"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import QRCode from "qrcode";
import { useSupabaseAuth } from "@gdi/auth";
import type { Student } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge } from "@gdi/ui";

export default function StudentQrPage() {
  const { user, profile } = useSupabaseAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [syncingStorage, setSyncingStorage] = useState(false);

  useEffect(() => {
    if (!user) return;
    const supabase = createBrowserSupabaseClient();

    async function load() {
      const { data } = await supabase
        .from("students")
        .select("*")
        .eq("profile_id", user!.id)
        .maybeSingle();

      if (data) {
        setStudent(data);
        const payload = data.qr_code || data.student_id_number;
        const pngUrl = await QRCode.toDataURL(payload, {
          width: 360,
          margin: 2,
          color: {
            dark: "#0A1428",
            light: "#FFFFFF",
          },
        });
        setQrDataUrl(pngUrl);
      }
    }

    void load();
  }, [user]);

  async function syncToSupabaseStorage() {
    if (!student) return;
    setSyncingStorage(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data } = await supabase.functions.invoke("generate-student-qr", {
        body: { student_id: student.id },
      });
      if (data?.qr_image_url) {
        setStudent({ ...student, qr_image_url: data.qr_image_url });
      }
    } finally {
      setSyncingStorage(false);
    }
  }

  if (!student) {
    return (
      <div className="gem-card p-10 text-center font-body text-sm text-steel">
        Loading your Student QR Pass…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="gem-card space-y-6 p-8 text-center">
        <img
          src="/images/gdi-logo.png"
          alt="GDI — International Academy of Gem and Jewellery"
          className="mx-auto h-28 w-auto object-contain"
        />
        <Badge tone="sapphire">Official GDI Student Pass</Badge>
        <div>
          <h2 className="font-display text-2xl font-bold text-nearblack">
            {profile?.full_name || "GDI Student"}
          </h2>
          <p className="mt-1 font-mono text-sm font-bold text-sapphire">
            {student.student_id_number}
          </p>
        </div>

        <div className="mx-auto flex h-64 w-64 items-center justify-center rounded-2xl border border-ash-mid bg-white p-4 shadow-card">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for ${student.student_id_number}`}
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="font-body text-xs text-steel">
              Rendering QR…
            </span>
          )}
        </div>

        <p className="font-mono text-xs text-steel">
          Payload: {student.qr_code || student.student_id_number}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          {qrDataUrl ? (
            <a
              href={qrDataUrl}
              download={`${student.student_id_number}-qr.png`}
              className="btn-gem-blue !px-5 !py-2.5 !text-xs"
            >
              <Download className="h-4 w-4" />
              <span>Download QR PNG</span>
            </a>
          ) : null}

          <button
            type="button"
            disabled={syncingStorage}
            onClick={syncToSupabaseStorage}
            className="btn-ghost !px-5 !py-2.5 !text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>
              {syncingStorage ? "Syncing…" : "Sync Pass to Cloud Storage"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
