"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge } from "@gdi/ui";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useSupabaseAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [classes, setClasses] = useState<OnlineClass[]>([]);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    const supabase = createBrowserSupabaseClient();
    async function load() {
      const decoded = decodeURIComponent(id);
      const query = supabase.from("courses").select("*");
      const { data: courseRow } = UUID_REGEX.test(decoded)
        ? await query.eq("id", decoded).maybeSingle()
        : await query.eq("slug", decoded).maybeSingle();

      setCourse(courseRow ?? null);

      if (courseRow && user) {
        const [{ data: studentRow }, { data: classRows }] = await Promise.all([
          supabase
            .from("students")
            .select("id")
            .eq("profile_id", user.id)
            .maybeSingle(),
          supabase
            .from("online_classes")
            .select("*")
            .eq("course_id", courseRow.id)
            .order("scheduled_at", { ascending: true }),
        ]);

        setClasses(classRows ?? []);

        if (studentRow) {
          const { data: enrollmentRow } = await supabase
            .from("enrollments")
            .select("id")
            .eq("student_id", studentRow.id)
            .eq("course_id", courseRow.id)
            .maybeSingle();
          setEnrolled(Boolean(enrollmentRow));
        }
      }

      setLoading(false);
    }

    void load();
  }, [id, user]);

  async function handleEnroll() {
    if (!course) return;
    if (!user) {
      router.push(
        `/register?course=${encodeURIComponent(course.slug ?? course.id)}`
      );
      return;
    }

    setEnrolling(true);
    setMessage(null);

    try {
      const supabase = createBrowserSupabaseClient();
      const { data: studentRow } = await supabase
        .from("students")
        .select("id")
        .eq("profile_id", user.id)
        .maybeSingle();

      if (!studentRow) {
        setMessage(
          "Student record not found on your account. Register with a student account to enroll."
        );
        return;
      }

      const { error } = await supabase.from("enrollments").insert({
        student_id: studentRow.id,
        course_id: course.id,
        status: "active",
      });

      if (error) {
        setMessage(error.message);
      } else {
        setEnrolled(true);
        setMessage(
          "Successfully enrolled! View your course and QR pass in your Student Portal."
        );
      }
    } finally {
      setEnrolling(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center font-body text-sm text-steel">
        Loading program details…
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

  return (
    <div className="bg-ash-light py-14 sm:py-20">
      <div className="mx-auto max-w-6xl space-y-8 px-6 lg:px-12">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 font-body text-xs font-semibold uppercase tracking-wider text-sapphire hover:text-sapphire-deep"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to All Courses
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="gem-card space-y-6 p-8 lg:col-span-8">
            <div className="flex flex-wrap gap-2">
              <Badge tone="sapphire">{course.category}</Badge>
              {course.nvq_level ? (
                <Badge tone="cherry">{course.nvq_level}</Badge>
              ) : null}
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight text-nearblack sm:text-4xl">
              {course.title}
            </h1>

            <p className="font-body text-base leading-[1.7] text-steel">
              {course.description}
            </p>

            <div className="grid gap-4 rounded-xl border border-ash-mid bg-ash-light p-5 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-sapphire" />
                <div>
                  <p className="font-body text-xs text-steel">Duration</p>
                  <p className="font-body text-sm font-semibold text-nearblack">
                    {course.duration || "Flexible"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Layers className="h-5 w-5 text-cherry" />
                <div>
                  <p className="font-body text-xs text-steel">Delivery Format</p>
                  <p className="font-body text-sm font-semibold text-nearblack">
                    {course.format}
                  </p>
                </div>
              </div>
            </div>

            {enrolled && classes.length > 0 ? (
              <div className="space-y-3 rounded-xl border border-sapphire/30 bg-sapphire-crystal/60 p-6">
                <div className="flex items-center gap-2 text-sapphire-deep">
                  <Video className="h-4 w-4" />
                  <span className="font-body text-xs font-bold uppercase tracking-widest">
                    Scheduled Online Classes &amp; Cohort Links
                  </span>
                </div>
                {classes.map((cls) => (
                  <div
                    key={cls.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ash-mid bg-white p-4 text-sm shadow-sm"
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
                      {cls.zoom_link ? (
                        <a
                          href={cls.zoom_link}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-gem-blue !px-3.5 !py-2 !text-xs"
                        >
                          Join Zoom
                        </a>
                      ) : null}
                      {cls.whatsapp_group ? (
                        <a
                          href={cls.whatsapp_group}
                          target="_blank"
                          rel="noreferrer"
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
          </div>

          <aside className="lg:col-span-4">
            <div className="gem-card sticky top-24 space-y-5 p-7">
              <div>
                <span className="font-body text-xs font-semibold uppercase tracking-wider text-steel">
                  Program Tuition
                </span>
                <p className="mt-1 font-display text-3xl font-black bg-gem-text bg-clip-text text-transparent">
                  {course.currency}{" "}
                  {Number(course.price).toLocaleString("en-US")}
                </p>
              </div>

              {message ? (
                <div className="rounded-xl border border-sapphire/30 bg-sapphire-crystal p-3.5 font-body text-xs text-sapphire-deep">
                  {message}
                </div>
              ) : null}

              {enrolled ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 font-body text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Enrolled in this program</span>
                  </div>
                  <Link href="/student" className="btn-gem-blue w-full">
                    Open Student Portal →
                  </Link>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={enrolling}
                  onClick={handleEnroll}
                  className="btn-gem-blue w-full"
                >
                  <GraduationCap className="h-4 w-4" />
                  <span>
                    {enrolling
                      ? "Enrolling…"
                      : user
                        ? "Enroll Now"
                        : "Register to Enroll"}
                  </span>
                </button>
              )}

              <p className="font-body text-xs leading-relaxed text-steel">
                Includes Student QR Attendance Pass, Online Library access, and
                attendance voucher eligibility.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
