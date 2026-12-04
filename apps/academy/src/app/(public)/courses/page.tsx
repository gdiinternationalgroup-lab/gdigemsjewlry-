"use client";

import { useEffect, useState } from "react";
import { isSupabaseConfigured, type Course } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";
import { CourseExplorer } from "@/components/CourseExplorer";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    const supabase = createBrowserSupabaseClient();
    supabase
      .from("courses")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        setCourses(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="bg-hero py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
        <div className="space-y-4 text-center">
          <Badge tone="sapphire">Academy Curriculum</Badge>
          <SectionHeader
            align="center"
            eyebrow="6 Accredited Learning Formats"
            title="GDI Gemology & Jewellery Course Catalog"
            description="Explore Online, 20-Day Intensive, Full-Time NVQ Diploma, Weekend Executive, Residential Boarding, and VIP 1-on-1 mentorship programs."
          />
        </div>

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
