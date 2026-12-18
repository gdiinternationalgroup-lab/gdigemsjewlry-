import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3, WalletCards } from "lucide-react";
import type { AcademyCourse } from "@/lib/courses";
import { CourseSaveButton } from "@/components/CourseSaveButton";

function feeLabel(course: AcademyCourse) {
  return course.feeLkr === "TBC" ? "Fee to be confirmed" : `LKR ${course.feeLkr}`;
}

export function CourseCard({ course }: { course: AcademyCourse }) {
  return (
    <article
      data-course-slug={course.slug}
      className="course-card group flex h-full flex-col"
    >
      <div className="course-card__media relative isolate aspect-[16/10] overflow-hidden">
        <Image
          src={course.image.src}
          alt={course.image.alt}
          fill
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="course-card__image object-cover"
        />
        <div className="course-card__image-shade" aria-hidden="true" />
        <span className="course-photo-label">Illustrative image</span>
        <span className="course-number">{String(course.number).padStart(2, "0")}</span>
        <CourseSaveButton
          slug={course.slug}
          courseTitle={course.title}
          className="course-card__save"
        />
        <span className="course-category-pill">{course.category}</span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex-1">
          <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-sapphire-deep">
            <span className="h-px w-5 bg-sapphire" aria-hidden="true" />
            Course {String(course.number).padStart(2, "0")} of 12
          </div>
          <h3 className="font-editorial text-[1.35rem] leading-tight text-nearblack sm:text-2xl">
            <Link href={`/courses/${course.slug}`} className="course-card__title-link">
              {course.title}
            </Link>
          </h3>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-steel">
            {course.introduction}
          </p>
        </div>

        <div className="my-5 grid grid-cols-2 gap-3 border-y border-blueash-mid py-4">
          <div className="flex items-start gap-2 text-xs text-steel">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-sapphire" aria-hidden="true" />
            <span>
              <span className="block font-semibold text-nearblack">{course.hours} hours</span>
              <span className="mt-0.5 block text-[11px]">Training hours</span>
            </span>
          </div>
          <div className="flex items-start gap-2 text-xs text-steel">
            <WalletCards className="mt-0.5 h-4 w-4 shrink-0 text-sapphire" aria-hidden="true" />
            <span>
              <span className="block font-semibold text-nearblack">{feeLabel(course)}</span>
              <span className="mt-0.5 block text-[11px]">Individual guide fee</span>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-steel">
            {course.category}
          </span>
          <Link href={`/courses/${course.slug}`} className="btn-jewel btn-jewel--sapphire btn-jewel--compact">
            View course <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
