"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { isSupabaseConfigured, type Course } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";
import { CourseExplorer } from "@/components/CourseExplorer";
import { AdmissionsLink } from "@/components/AdmissionsLink";

export default function CoursesPage() {
  const supabaseConfigured = isSupabaseConfigured();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(supabaseConfigured);
  const [loadError, setLoadError] = useState(!supabaseConfigured);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;

    if (!isSupabaseConfigured()) {
      setLoading(false);
      setLoadError(true);
      return () => {
        cancelled = true;
      };
    }

    async function loadCourses() {
      setLoading(true);
      setLoadError(false);
      try {
        const supabase = createBrowserSupabaseClient();
        const { data, error } = await supabase
          .from("courses")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: true });
        if (error) throw error;
        if (!cancelled) setCourses(data ?? []);
      } catch {
        if (!cancelled) {
          setCourses([]);
          setLoadError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadCourses();
    return () => {
      cancelled = true;
    };
  }, [reload]);

  return (
    <div className="surface-ash-blue min-h-screen pb-20">
      {/* Visual Photo Hero Banner */}
      <section className="relative overflow-hidden border-b border-sapphire/15 py-14 sm:py-16">
        <img
          src="/images/hero-students-lab.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.10]"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-6 lg:grid-cols-12 lg:px-12">
          <div className="space-y-4 lg:col-span-7">
            <Badge tone="sapphire">6 Accredited Learning Formats</Badge>
            <h1 className="font-display text-3xl font-black leading-tight text-nearblack sm:text-5xl">
              Gemology, Lapidary &amp; Fine Jewellery Courses
            </h1>
            <p className="max-w-2xl font-body text-base leading-relaxed text-steel">
              Train online or on campus in Colombo &amp; Ratnapura — from
              20-Day laboratory intensives and precision sapphire cutting to
              Full-Time NVQ Diplomas and VIP 1-on-1 mentorship.
            </p>
            <div className="pt-1">
              <AdmissionsLink className="btn-gem-red" disabledLabel="Contact Admissions">
                <Sparkles className="h-4 w-4" />
                <span>Apply for Program</span>
              </AdmissionsLink>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <img
              src="/images/hero-students-lab.jpg"
              alt="Gemology Microscope Lab"
              className="aspect-[4/3] w-full rounded-2xl border-2 border-white object-cover shadow-card"
            />
            <img
              src="/images/gem-cutting-lapidary.jpg"
              alt="Gem Cutting Workshop"
              className="aspect-[4/3] w-full rounded-2xl border-2 border-white object-cover shadow-card"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-6 pt-14 lg:px-12">
        <SectionHeader
          align="center"
          eyebrow="Interactive Filter"
          title="Select Your Preferred Study Track"
        />

        {loading ? (
          <div role="status" className="gem-card p-12 text-center font-body text-sm text-steel">
            Loading active course information…
          </div>
        ) : loadError ? (
          <div className="gem-card space-y-4 p-10 text-center">
            <p role="alert" className="font-body text-sm text-steel">
              Course information is temporarily unavailable. No registration or enrollment was submitted.
            </p>
            <div className="flex justify-center gap-3">
              <button type="button" onClick={() => setReload((value) => value + 1)} className="btn-gem-blue">
                Retry
              </button>
              <a href="mailto:admissions@gdigems.lk" className="btn-ghost">Contact Admissions</a>
            </div>
          </div>
        ) : (
          <CourseExplorer courses={courses} />
        )}
      </div>
    </div>
  );
}
