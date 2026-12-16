import Link from "next/link";
import { ArrowRight, Award, Clock, Layers } from "lucide-react";
import type { Course, CourseCategory } from "@gdi/supabase";
import { Badge } from "@gdi/ui";

const COURSE_CATEGORY_IMAGES: Record<CourseCategory, string> = {
  online: "/images/course-online-cohort.jpg",
  "20-day": "/images/gem-cutting-lapidary.jpg",
  "full-time": "/images/hero-students-lab.jpg",
  weekend: "/images/jewellery-design-cad.jpg",
  residential: "/images/course-field-mining.jpg",
  "vip-1-on-1": "/images/course-vip-mentorship.jpg",
};

const CATEGORY_LABELS: Record<CourseCategory, string> = {
  online: "Online Cohort",
  "20-day": "20-Day Intensive",
  "full-time": "Full-Time Diploma",
  weekend: "Weekend Executive",
  residential: "Field & Campus",
  "vip-1-on-1": "1-on-1 Mentorship",
};

export function getCourseImage(course: Course): string {
  const titleLower = course.title.toLowerCase();
  if (titleLower.includes("cut") || titleLower.includes("lapidary")) {
    return "/images/gem-cutting-lapidary.jpg";
  }
  if (titleLower.includes("jewel") || titleLower.includes("cad")) {
    return "/images/jewellery-design-cad.jpg";
  }
  return (
    COURSE_CATEGORY_IMAGES[course.category] ?? "/images/hero-students-lab.jpg"
  );
}

export function CourseCard({ course }: { course: Course }) {
  const href = `/courses/${encodeURIComponent(course.slug ?? course.id)}`;
  const coverImage = getCourseImage(course);
  const categoryLabel =
    CATEGORY_LABELS[course.category] ?? course.category.replace("-", " ");

  return (
    <article className="gem-card gem-card-interactive group flex flex-col justify-between">
      <div>
        {/* Editorial Academic Program Photograph */}
        <Link
          href={href}
          className="relative block aspect-[16/10] overflow-hidden"
        >
          <img
            src={coverImage}
            alt={course.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B224B]/65 via-transparent to-transparent" />

          <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md border border-white/70 bg-white/95 px-2.5 py-1 font-display text-[11px] font-bold tracking-[0.04em] text-sapphire-deep shadow-sm backdrop-blur">
              {categoryLabel}
            </span>
            {course.nvq_level ? (
              <Badge tone="cherry">{course.nvq_level}</Badge>
            ) : null}
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-medium text-white">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0B224B]/70 px-2.5 py-1 backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5 text-sapphire-ice" />
              {course.duration || "Structured Intake"}
            </span>
          </div>
        </Link>

        <div className="p-6 pb-5">
          <Link href={href} className="block">
            <h3 className="font-display text-[19px] font-bold leading-snug tracking-[-0.015em] text-nearblack transition group-hover:text-sapphire">
              {course.title}
            </h3>
          </Link>

          {course.description ? (
            <p className="mt-2.5 line-clamp-3 font-body text-[14px] leading-relaxed text-steel">
              {course.description}
            </p>
          ) : null}

          <div className="mt-4 space-y-2 border-t border-sapphire/10 pt-3.5 font-body text-xs text-steel">
            <div className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 shrink-0 text-sapphire" />
              <span className="truncate font-medium text-nearblack/85">
                {course.format}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-3.5 w-3.5 shrink-0 text-cherry" />
              <span className="font-medium text-nearblack/85">
                {course.nvq_level
                  ? `${course.nvq_level} & GDI Official Credential`
                  : "GDI Accredited Academic Certificate"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-ash-mid/70 bg-[#EEF0F4] px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="font-display text-xs font-semibold text-nearblack">
            Program Information
          </span>
        </div>

        <Link
          href={href}
          className="inline-flex items-center gap-1.5 font-display text-[13px] font-bold text-sapphire transition group-hover:translate-x-0.5 group-hover:text-cherry"
        >
          <span>View Program</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
