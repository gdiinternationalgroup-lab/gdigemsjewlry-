"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, QrCode, Smartphone, UserPlus } from "lucide-react";
import { isSupabaseConfigured, type Course } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge } from "@gdi/ui";

function RegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCourse = searchParams.get("course") ?? "";

  const [courses, setCourses] = useState<Course[]>([]);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    studentCode: string;
    emailConfirmationRequired: boolean;
  } | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();
    supabase
      .from("courses")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        const list = data ?? [];
        setCourses(list);
        if (preselectedCourse) {
          const match = list.find(
            (c) => c.slug === preselectedCourse || c.id === preselectedCourse
          );
          if (match) setSelectedCourseId(match.id);
        }
      });
  }, [preselectedCourse]);

  async function handleRegister(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            role: "student",
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session && data.user) {
        const { data: studentRow } = await supabase
          .from("students")
          .select("*")
          .eq("profile_id", data.user.id)
          .maybeSingle();

        if (studentRow && selectedCourseId) {
          await supabase.from("enrollments").insert({
            student_id: studentRow.id,
            course_id: selectedCourseId,
            status: "active",
          });
        }

        if (studentRow) {
          void supabase.functions.invoke("generate-student-qr", {
            body: { student_id: studentRow.id },
          });
          void supabase.functions.invoke("send-registration-email", {
            body: {
              email: email.trim(),
              full_name: fullName.trim(),
              student_code: studentRow.student_id_number,
              qr_code: studentRow.qr_code,
            },
          });
        }

        router.push("/student");
        return;
      }

      setSuccessInfo({
        studentCode: "Generated automatically upon verification",
        emailConfirmationRequired: true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  if (successInfo) {
    return (
      <div className="gem-card space-y-5 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h2 className="font-display text-2xl font-bold text-nearblack">
          Registration Submitted
        </h2>
        <p className="font-body text-sm leading-relaxed text-steel">
          Please check <strong>{email}</strong> to confirm your email address,
          then sign in to access your QR Student ID and Mobile Companion App
          download.
        </p>
        <Link href="/login" className="btn-gem-blue">
          Proceed to Sign In
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleRegister} className="gem-card space-y-5 p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-nearblack">
            Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Kasun Perera"
            className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-nearblack">
            Phone / WhatsApp
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+94 77 123 4567"
            className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-nearblack">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-nearblack">
            Password (min 6 chars)
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-nearblack">
          Preferred Course Track (Optional)
        </label>
        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="w-full rounded-lg border border-ash-mid bg-ash-light px-3.5 py-2.5 font-body text-sm text-nearblack focus:border-sapphire focus:outline-none"
        >
          <option value="">Select a course to enroll immediately…</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title} ({c.category} · {c.currency}{" "}
              {Number(c.price).toLocaleString()})
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <div className="rounded-xl border border-cherry/30 bg-cherry/10 p-3.5 font-body text-xs font-medium text-cherry">
          {error}
        </div>
      ) : null}

      <button type="submit" disabled={loading} className="btn-gem-blue w-full">
        <UserPlus className="h-4 w-4" />
        <span>
          {loading
            ? "Creating Student Account…"
            : "Complete Student Registration"}
        </span>
      </button>

      <p className="text-center font-body text-xs text-steel">
        Already registered?{" "}
        <Link
          href="/login"
          className="font-semibold text-sapphire hover:underline"
        >
          Sign in to your Student Portal →
        </Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="bg-hero py-16 sm:py-20">
      <div className="mx-auto max-w-3xl space-y-8 px-6">
        <div className="space-y-3 text-center">
          <Badge tone="cherry">Student Onboarding</Badge>
          <h1 className="font-display text-3xl font-black text-nearblack sm:text-4xl">
            Register for GDI Gems &amp; Jewellery Academy
          </h1>
          <p className="mx-auto max-w-xl font-body text-sm leading-relaxed text-steel">
            Registration automatically provisions your personal{" "}
            <strong className="text-nearblack">GDI Student Code</strong>,{" "}
            <strong className="text-nearblack">QR Attendance Pass</strong>, and{" "}
            <strong className="text-nearblack">Mobile Companion App</strong>{" "}
            access.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-ash-mid bg-white p-4 shadow-card">
            <QrCode className="h-6 w-6 shrink-0 text-sapphire" />
            <p className="font-body text-xs text-steel">
              Instant QR Code generation stored in Supabase for classroom scan
              attendance.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-ash-mid bg-white p-4 shadow-card">
            <Smartphone className="h-6 w-6 shrink-0 text-cherry" />
            <p className="font-body text-xs text-steel">
              Direct download link to the GDI Mobile Companion APK inside your
              dashboard.
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="gem-card p-8 text-center font-body text-sm text-steel">
              Loading registration form…
            </div>
          }
        >
          <RegisterFormInner />
        </Suspense>
      </div>
    </div>
  );
}
