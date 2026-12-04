import Link from "next/link";
import { ArrowUpRight, Clock, Layers } from "lucide-react";
import type { Course } from "@gdi/supabase";
import { Badge } from "@gdi/ui";

export function CourseCard({ course }: { course: Course }) {
  const href = `/courses/${encodeURIComponent(course.slug ?? course.id)}`;

  return (
    <article className="gem-card gem-card-interactive flex flex-col justify-between p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-body text-[11px] font-bold uppercase tracking-[0.1em] text-sapphire">
            {course.category.replace("-", " ")}
          </span>
          {course.nvq_level ? (
            <Badge tone="cherry">{course.nvq_level}</Badge>
          ) : null}
        </div>

        <Link href={href} className="mt-3 block">
          <h3 className="font-body text-[19px] font-semibold leading-snug text-nearblack transition hover:text-sapphire">
            {course.title}
          </h3>
        </Link>

        {course.description ? (
          <p className="mt-3 line-clamp-3 font-body text-[15px] leading-relaxed text-steel">
            {course.description}
          </p>
        ) : null}

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-ash-light pt-4 font-body text-xs text-steel">
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-sapphire" />
            <span>{course.duration || "Flexible"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-cherry" />
            <span className="truncate">{course.format}</span>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-ash-light pt-4">
        <div>
          <span className="block font-body text-[11px] font-medium uppercase tracking-wider text-steel">
            Tuition Fee
          </span>
          <span className="font-body text-base font-bold text-nearblack">
            {course.currency} {Number(course.price).toLocaleString("en-US")}
          </span>
        </div>

        <Link href={href} className="btn-gem-blue !px-4 !py-2.5 !text-xs">
          <span>Enroll Now</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
