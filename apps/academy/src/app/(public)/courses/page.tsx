"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { isSupabaseConfigured, type Course } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";
import { CourseExplorer } from "@/components/CourseExplorer";
import { SEED_COURSES } from "@/data/fallback-catalog";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return;
    }

    const supabase = createBrowserSupabaseClient();
    supabase
      .from("courses")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (data && data.length > 0) {
          setCourses(data);
        }
        setLoading(false);
      });
  }, []);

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
              <Link href="/register" className="btn-gem-red">
                <Sparkles className="h-4 w-4" />
                <span>Apply for 2026–2027 Intake</span>
              </Link>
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
          <div className="gem-card p-12 text-center font-body text-sm text-steel">
            Loading courses from Supabase…
          </div>
        ) : (
          <CourseExplorer courses={courses} />
        )}
      </div>
    </div>
  );
}
