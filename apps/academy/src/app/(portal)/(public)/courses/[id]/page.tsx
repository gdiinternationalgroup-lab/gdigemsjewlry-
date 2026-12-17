"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  Video,
} from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import {
  isSupabaseConfigured,
  type Course,
  type OnlineClass,
} from "@gdi/supabase";
import { getSafeHttpsUrl } from "@gdi/supabase/security";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge } from "@gdi/ui";
import { getCourseImage } from "@/components/CourseCard";
import { AdmissionsLink } from "@/components/AdmissionsLink";
import { studentOnlineClassesEnabled } from "@/lib/features";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useSupabaseAuth();
  const supabaseConfigured = isSupabaseConfigured();

  const [course, setCourse] = useState<Course | null>(null);
  const [classes, setClasses] = useState<OnlineClass[]>([]);
  const [enrollmentStatus, setEnrollmentStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);
  const [loadError, setLoadError] = useState(!supabaseConfigured);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;

    if (!isSupabaseConfigured()) {
      setLoadError(true);
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }

    const supabase = createBrowserSupabaseClient();
    async function load() {
      setLoading(true);
      setLoadError(false);
      setCourse(null);
      setClasses([]);
      setEnrollmentStatus(null);

      try {
        const courseQuery = supabase
          .from("courses")
          .select("*")
          .eq("is_active", true);
        const { data: courseRow, error: courseError } = UUID_REGEX.test(id)
          ? await courseQuery.eq("id", id).maybeSingle()
          : await courseQuery.eq("slug", id).maybeSingle();

        if (courseError) throw courseError;
        if (cancelled) return;
        setCourse(courseRow ?? null);

        if (!courseRow || !user) return;

        const { data: studentRow } = await supabase
          .from("students")
          .select("id")
          .eq("profile_id", user.id)
          .maybeSingle();
        if (!studentRow || cancelled) return;

        const { data: enrollmentRow } = await supabase
          .from("enrollments")
          .select("id,status")
          .eq("student_id", studentRow.id)
          .eq("course_id", courseRow.id)
          .maybeSingle();
        if (cancelled) return;

        const status = enrollmentRow?.status ?? null;
        setEnrollmentStatus(status);
        if (status === "active" && studentOnlineClassesEnabled) {
          const { data: classRows } = await supabase
            .from("online_classes")
            .select("*")
            .eq("course_id", courseRow.id)
            .order("scheduled_at", { ascending: true });
          if (!cancelled) setClasses(classRows ?? []);
        }
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [id, user, reload]);


  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center font-body text-sm text-steel">
        Loading program details…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-nearblack">
          Course information is temporarily unavailable
        </h1>
        <p className="font-body text-sm text-steel">
          The public course catalog could not be reached. Please retry or contact Admissions.
        </p>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => setReload((value) => value + 1)} className="btn-gem-blue">
            Retry
          </button>
          <a href="mailto:admissions@gdigems.lk" className="btn-ghost">Contact Admissions</a>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-nearblack">
          Program Not Found
        </h1>
        <Link href="/courses" className="btn-ghost">
          <ArrowLeft className="h-4 w-4" /> Back to Course Catalog
        </Link>
      </div>
    );
  }

  const coverImage = getCourseImage(course);

  return (
    <div className="surface-ash-blue py-12 sm:py-16">
      <div className="mx-auto max-w-6xl space-y-8 px-6 lg:px-12">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 font-body text-xs font-extrabold uppercase tracking-wider text-sapphire hover:text-sapphire-deep"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to All Courses
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="gem-card overflow-hidden lg:col-span-8">
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img
                src={coverImage}
                alt={course.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09224C]/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-6 flex flex-wrap gap-2">
                <Badge tone="sapphire">{course.category}</Badge>
                {course.nvq_level ? (
                  <Badge tone="cherry">{course.nvq_level}</Badge>
                ) : null}
              </div>
            </div>

            <div className="space-y-6 p-8">
              <h1 className="font-display text-3xl font-black leading-tight text-nearblack sm:text-4xl">
                {course.title}
              </h1>

              <p className="font-body text-base leading-[1.7] text-steel">
                {course.description}
              </p>

              <div className="grid gap-4 rounded-2xl border border-ash-mid bg-[#ECEEF3] p-5 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-sapphire" />
                  <div>
                    <p className="font-body text-xs text-steel">Duration</p>
                    <p className="font-body text-sm font-bold text-nearblack">
                      {course.duration || "Flexible"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Layers className="h-5 w-5 text-cherry" />
                  <div>
                    <p className="font-body text-xs text-steel">
                      Delivery Format
                    </p>
                    <p className="font-body text-sm font-bold text-nearblack">
                      {course.format}
                    </p>
                  </div>
                </div>
              </div>

              {enrollmentStatus === "active" && classes.length > 0 ? (
                <div className="space-y-3 rounded-2xl border border-sapphire/30 bg-sapphire-crystal/60 p-6">
                  <div className="flex items-center gap-2 text-sapphire-deep">
                    <Video className="h-4 w-4" />
                    <span className="font-body text-xs font-extrabold uppercase tracking-widest">
                      Scheduled Online Classes &amp; Cohort Links
                    </span>
                  </div>
                  {classes.map((cls) => (
                    <div
                      key={cls.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sapphire/15 bg-white p-4 text-sm shadow-sm"
                    >
                      <div>
                        <p className="font-body font-semibold text-nearblack">
                          {cls.title || "Live Cohort Session"}
                        </p>
                        <p className="font-body text-xs text-steel">
                          {new Date(cls.scheduled_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {getSafeHttpsUrl(cls.zoom_link) ? (
                          <a
                            href={getSafeHttpsUrl(cls.zoom_link)!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-gem-blue !px-3.5 !py-2 !text-xs"
                          >
                            Join Zoom
                          </a>
                        ) : null}
                        {getSafeHttpsUrl(cls.whatsapp_group) ? (
                          <a
                            href={getSafeHttpsUrl(cls.whatsapp_group)!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-ghost !px-3.5 !py-2 !text-xs"
                          >
                            WhatsApp Group
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
              {enrollmentStatus === "active" && !studentOnlineClassesEnabled ? (
                <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 font-body text-xs text-amber-900">
                  Online class links are temporarily unavailable while enrollment and private-access controls are verified.
                </p>
              ) : null}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="gem-card sticky top-28 space-y-5 p-7">
              <div className="flex items-center gap-3 border-b border-ash-mid pb-4">
                <img
                  src="/images/gdi-logo.png"
                  alt="GDI Emblem"
                  className="h-14 w-auto object-contain"
                />
                <div>
                  <span className="font-display text-[11px] font-bold uppercase tracking-wider text-sapphire">
                    Program Admissions
                  </span>
                  <p className="font-display text-lg font-bold text-nearblack">
                    Current Academic Intake
                  </p>
                </div>
              </div>

              <dl className="space-y-2.5 rounded-xl border border-ash-mid bg-[#ECEEF3] p-4 font-body text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-steel">Credential</dt>
                  <dd className="font-semibold text-nearblack">
                    {course.nvq_level || "GDI Official Diploma"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-steel">Duration</dt>
                  <dd className="font-semibold text-nearblack">
                    {course.duration || "Structured Schedule"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-steel">Campus</dt>
                  <dd className="font-semibold text-nearblack">
                    Colombo &amp; Ratnapura
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-steel">Prospectus &amp; Scholarships</dt>
                  <dd className="font-semibold text-sapphire-deep">
                    Issued Upon Inquiry
                  </dd>
                </div>
              </dl>

              {enrollmentStatus === "active" ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-50 px-4 py-3 font-body text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Enrolled in this program</span>
                  </div>
                  <Link href="/student" className="btn-gem-blue w-full">
                    Open Student Portal →
                  </Link>
                </div>
              ) : enrollmentStatus === "pending" ? (
                <div role="status" className="rounded-xl border border-amber-500/30 bg-amber-50 px-4 py-3 font-body text-xs font-semibold text-amber-800">
                  Application received and awaiting staff review.
                </div>
              ) : (
                <AdmissionsLink
                  href={`/register?course=${encodeURIComponent(course.slug ?? course.id)}`}
                  className="btn-gem-red w-full"
                >
                  <GraduationCap className="h-4 w-4" />
                  <span>Contact Admissions</span>
                </AdmissionsLink>
              )}

              <p className="font-body text-xs leading-relaxed text-steel">
                Admission and student-service availability are confirmed by GDI.
                Online enrollment remains paused unless the verified application
                workflow is explicitly enabled.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
