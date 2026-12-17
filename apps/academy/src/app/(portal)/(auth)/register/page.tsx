"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, QrCode, Smartphone, UserPlus } from "lucide-react";
import { isSupabaseConfigured, type Course } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge } from "@gdi/ui";
import { courseSelfEnrollmentEnabled, studentRegistrationEnabled } from "@/lib/features";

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
  const [successInfo, setSuccessInfo] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured() || !courseSelfEnrollmentEnabled) return;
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
        setError("Registration could not be completed. Check the information or retry shortly.");
        return;
      }

      if (data.session && data.user) {
        const { data: studentRow, error: studentLookupError } = await supabase
          .from("students")
          .select("id")
          .eq("profile_id", data.user.id)
          .maybeSingle();

        if (studentLookupError || !studentRow) {
          setError("Your account was created, but the student profile is not ready. Sign in later or contact support.");
          return;
        }

        if (selectedCourseId && courseSelfEnrollmentEnabled) {
          const { error: enrollmentError } = await supabase.rpc("enroll_current_student", {
            p_course_id: selectedCourseId,
          });
          if (enrollmentError) {
            setError("Your account was created, but course interest could not be recorded. Contact Admissions before retrying.");
            return;
          }
        }
        router.push("/student");
        return;
      }

      setSuccessInfo(true);
    } catch {
      setError("Registration could not be completed. Retry shortly or contact support.");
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
          Please check <strong>{email}</strong> to confirm your email address. Your admission is reviewed by Academy staff; QR passes and course access are available only after approval.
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
          <label className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-nearblack">
            Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Kasun Perera"
            className="w-full rounded-xl border border-sapphire/20 bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-nearblack">
            Phone / WhatsApp
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
            className="w-full rounded-xl border border-sapphire/20 bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-nearblack">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            className="w-full rounded-xl border border-sapphire/20 bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="registration-password" className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-nearblack">
            Password (12+ characters)
          </label>
          <input
            id="registration-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-sapphire/20 bg-white px-3.5 py-2.5 font-body text-sm text-nearblack placeholder-steel/60 focus:border-sapphire focus:outline-none"
          />
        </div>
      </div>

      {courseSelfEnrollmentEnabled ? (
        <div>
          <label className="mb-1.5 block font-body text-xs font-bold uppercase tracking-wider text-nearblack">
            Preferred Course Track (Optional)
          </label>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="w-full rounded-xl border border-ash-mid bg-[#ECEEF3] px-3.5 py-2.5 font-body text-sm text-nearblack focus:border-sapphire focus:outline-none"
          >
            <option value="">Select a course for pending review…</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.duration || c.category})
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-50 p-3.5 font-body text-xs text-amber-900">
          Course selection is paused while enrollment safeguards are verified. Admissions can help you choose a course.
        </p>
      )}

      {error ? (
        <div role="alert" className="rounded-xl border border-cherry/30 bg-cherry/10 p-3.5 font-body text-xs font-semibold text-cherry">
          {error}
        </div>
      ) : null}
      <button type="submit" disabled={loading} className="btn-gem-red w-full">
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
          className="font-bold text-sapphire hover:underline"
        >
          Sign in to your Student Portal →
        </Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="surface-ash-blue py-14 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-6 lg:grid-cols-12 lg:px-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="gem-card space-y-5 p-7 text-center">
            <img
              src="/images/gdi-logo.webp"
              alt="GDI — International Academy of Gem and Jewellery"
              className="mx-auto h-36 w-auto object-contain drop-shadow-[0_12px_24px_rgba(13,62,138,0.2)]"
            />
            <Badge tone="cherry">Admissions Information</Badge>
            <h1 className="font-display text-2xl font-black text-nearblack sm:text-3xl">
              Join Sri Lanka&apos;s International Gem &amp; Jewellery Academy
            </h1>
            <p className="font-body text-sm leading-relaxed text-steel">
              Student accounts, QR passes and companion-app access are subject to
              identity verification and approval. Online registration is only
              available when the secure application workflow is enabled.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border-2 border-white shadow-card">
            <img
              src="/images/hero-students-lab.webp"
              alt="GDI Gemology Lab Students"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-sapphire/15 bg-white p-3.5 shadow-sm">
              <QrCode className="h-6 w-6 shrink-0 text-sapphire" />
              <p className="font-body text-xs font-medium text-steel">
                QR passes follow admission approval and verified private-access controls.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-sapphire/15 bg-white p-3.5 shadow-sm">
              <Smartphone className="h-6 w-6 shrink-0 text-cherry" />
              <p className="font-body text-xs font-medium text-steel">
                Mobile-app details are shared after admission approval.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {studentRegistrationEnabled ? (
            <Suspense
              fallback={
                <div className="gem-card p-8 text-center font-body text-sm text-steel">
                  Loading registration form…
                </div>
              }
            >
              <RegisterFormInner />
            </Suspense>
          ) : (
            <div className="gem-card space-y-5 p-8 text-center">
              <h2 className="font-display text-xl font-bold text-nearblack">
                Online registration is temporarily unavailable
              </h2>
              <p className="font-body text-sm leading-relaxed text-steel">
                Student registration is paused while account, course-enrollment
                and email safeguards are being verified. No account will be
                created from this page.
              </p>
              <Link href="/#contact" className="btn-gem-blue">
                View published contact information
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
