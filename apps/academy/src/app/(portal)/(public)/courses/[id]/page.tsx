import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Clock3, GraduationCap, Languages, MapPin, ShieldAlert, WalletCards } from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import { CourseSaveButton } from "@/components/CourseSaveButton";
import {
  COURSES,
  COURSE_DETAIL_FIELDS_NOT_PROVIDED,
  COURSE_FEE_NOTICE,
  COURSE_LESSON_SEQUENCE_NOTICE,
  COURSE_SOURCE_NOTICE,
  getCourseBySlug,
} from "@/lib/courses";

type CoursePageProps = {
  params: Promise<{ id: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return COURSES.map((course) => ({ id: course.slug }));
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { id: slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) return { title: "Course not found" };

  const description = `${course.introduction} ${course.hours} training hours. Proposed outline for private academic review.`;
  return {
    title: course.title,
    description,
    alternates: { canonical: `/courses/${course.slug}` },
    robots: { index: false, follow: false, noarchive: true },
    openGraph: {
      title: `${course.title} | GDI International Academy of Gem and Jewellery`,
      description,
      type: "article",
      images: [{ url: course.image.src, alt: course.image.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${course.title} | GDI International Academy of Gem and Jewellery`,
      description,
      images: [course.image.src],
    },
  };
}

function CourseFacts({ course }: { course: (typeof COURSES)[number] }) {
  const facts = [
    {
      label: "Training hours",
      value: `${course.hours} hours`,
      icon: Clock3,
    },
    {
      label: "Training days",
      value: course.trainingDays ?? "Not specified in the guide",
      icon: BookOpen,
    },
    {
      label: "Individual fee (LKR)",
      value: course.feeLkr,
      icon: WalletCards,
    },
    {
      label: "Delivery and location",
      value: "Not specified in the guide",
      icon: MapPin,
    },
    {
      label: "Language of instruction",
      value: "Not specified in the guide",
      icon: Languages,
    },
    {
      label: "Qualification or certification",
      value: "Terms not supplied; no accreditation is claimed",
      icon: GraduationCap,
    },
  ];

  return (
    <dl className="course-facts-grid">
      {facts.map((fact) => {
        const Icon = fact.icon;
        return (
          <div key={fact.label} className="course-fact">
            <dt>
              <Icon className="h-4 w-4 text-sapphire-deep" aria-hidden="true" />
              {fact.label}
            </dt>
            <dd>{fact.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export default async function CourseDetailPage({ params }: CoursePageProps) {
  const { id: slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) notFound();

  const relatedCourses = [
    ...COURSES.filter((item) => item.category === course.category && item.slug !== course.slug),
    ...COURSES.filter((item) => item.category !== course.category && item.slug !== course.slug),
  ].slice(0, 3);
  const gallery = [course.image, ...course.gallery];

  return (
    <main className="academy-page course-detail-page">
      <div className="mx-auto w-full max-w-7xl px-5 pt-7 sm:px-8 lg:px-12">
        <nav aria-label="Breadcrumb" className="course-breadcrumb">
          <Link href="/" className="hover:text-sapphire-deep">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/courses" className="hover:text-sapphire-deep">Courses</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{course.title}</span>
        </nav>
      </div>

      <section className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[minmax(0,1.04fr)_minmax(380px,0.96fr)] lg:items-center lg:gap-14 lg:px-12 lg:py-16">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow">Course {String(course.number).padStart(2, "0")} of 12</span>
            <span className="course-detail-category">{course.category}</span>
          </div>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-blueash-mid bg-blueash px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-sapphire-deep">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            Proposed outline · Private review
          </p>
          <h1 className="mt-5 max-w-3xl font-editorial text-4xl leading-[1.04] text-nearblack sm:text-5xl lg:text-[3.75rem]">
            {course.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-steel sm:text-lg">
            {course.introduction}
          </p>
          <p className="mt-4 max-w-2xl text-xs leading-5 text-steel/90">
            The supplied document identifies this as a proposed learning outline. It is not an official accredited syllabus, and delivery or availability is not confirmed.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <CourseSaveButton
              slug={course.slug}
              courseTitle={course.title}
              variant="label"
              className="course-save-button--large"
            />
            <Link href="/#contact" className="btn-jewel">
              Contact Academy <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-3 text-xs leading-5 text-steel">
            Contact opens published postal information only; it does not send a message, application or personal data.
          </p>
        </div>

        <figure className="course-detail-hero-image">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem]">
            <Image
              src={course.image.src}
              alt={course.image.alt}
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 48vw"
              className="object-cover"
            />
            <span className="course-photo-label">Illustrative image</span>
          </div>
          <figcaption className="px-1 pt-3 text-xs leading-5 text-steel">
            {course.image.caption}
          </figcaption>
        </figure>
      </section>

      <section className="bg-blueash py-12 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mb-6 max-w-3xl">
            <p className="eyebrow">Course overview</p>
            <h2 className="mt-2 font-editorial text-3xl text-nearblack sm:text-4xl">At a glance</h2>
          </div>
          <CourseFacts course={course} />
          {course.feeNote ? (
            <p className="mt-4 rounded-xl border border-blueash-mid bg-white/80 px-4 py-3 text-xs leading-5 text-steel">
              {course.feeNote}
            </p>
          ) : null}
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1.22fr)_minmax(280px,0.78fr)] lg:gap-14 lg:px-12">
        <div>
          <p className="eyebrow">Proposed learning outline</p>
          <h2 className="mt-2 font-editorial text-3xl text-nearblack sm:text-4xl">Topics, practice &amp; outcomes</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-steel">
            The source supplies proposed topics and activities, not a confirmed lesson plan. Each section can be opened for review.
          </p>

          <div className="mt-7 space-y-3">
            <details className="course-disclosure" open>
              <summary>
                <span><span className="course-disclosure__index">01</span> What you will study</span>
                <span className="course-disclosure__toggle" aria-hidden="true">+</span>
              </summary>
              <ul className="course-outline-list">
                {course.topics.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </details>

            <details className="course-disclosure">
              <summary>
                <span><span className="course-disclosure__index">02</span> Proposed practical learning activities</span>
                <span className="course-disclosure__toggle" aria-hidden="true">+</span>
              </summary>
              <ul className="course-outline-list">
                {course.practicalActivities.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </details>

            <details className="course-disclosure">
              <summary>
                <span><span className="course-disclosure__index">03</span> Expected learning outcomes</span>
                <span className="course-disclosure__toggle" aria-hidden="true">+</span>
              </summary>
              <ul className="course-outline-list">
                {course.learningOutcomes.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </details>
          </div>

          <aside className="mt-5 rounded-2xl border border-blueash-mid bg-pearl-soft p-5">
            <h3 className="font-semibold text-nearblack">Lesson and module sequence</h3>
            <p className="mt-2 text-sm leading-6 text-steel">{COURSE_LESSON_SEQUENCE_NOTICE}</p>
          </aside>
        </div>

        <aside className="space-y-5">
          <section className="course-review-panel">
            <p className="eyebrow eyebrow--on-dark">For review before publication</p>
            <h2 className="mt-3 font-editorial text-2xl text-white">Details not supplied</h2>
            <p className="mt-3 text-sm leading-6 text-white/75">
              The guide does not state the following. They are shown as unconfirmed rather than inferred.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-white/90">
              {COURSE_DETAIL_FIELDS_NOT_PROVIDED.map((item) => <li key={item} className="flex gap-2"><span aria-hidden="true" className="text-sapphire-ice">—</span>{item}</li>)}
              <li className="flex gap-2"><span aria-hidden="true" className="text-sapphire-ice">—</span>Availability and intake dates</li>
              <li className="flex gap-2"><span aria-hidden="true" className="text-sapphire-ice">—</span>Separate lesson/module sequence</li>
            </ul>
          </section>

          <section className="course-source-note">
            <p className="eyebrow">Source and approval</p>
            <p className="mt-2 text-sm leading-6 text-steel">{COURSE_SOURCE_NOTICE}</p>
            <p className="mt-3 text-sm leading-6 text-steel">{COURSE_FEE_NOTICE}</p>
          </section>
        </aside>
      </section>

      <section className="bg-pearl-soft py-14 sm:py-18">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Visual reference</p>
              <h2 className="mt-2 font-editorial text-3xl text-nearblack sm:text-4xl">A closer look</h2>
            </div>
            <p className="max-w-lg text-xs leading-5 text-steel">Illustrative imagery from the existing GDI repository. Images do not represent GDI facilities, staff, enrolled learners, equipment access, or a delivered course.</p>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {gallery.map((image, index) => (
              <figure key={`${image.src}-${index}`} className="course-gallery-item">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-blueash">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 hover:scale-[1.03] motion-reduce:transition-none"
                  />
                </div>
                <figcaption className="px-1 pt-2 text-[11px] leading-5 text-steel">{image.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-18 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Continue exploring</p>
            <h2 className="mt-2 font-editorial text-3xl text-nearblack sm:text-4xl">Related course outlines</h2>
          </div>
          <Link href="/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-sapphire-deep underline underline-offset-4">
            All 12 courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {relatedCourses.map((related) => <CourseCard key={related.slug} course={related} />)}
        </div>
        <div className="mt-10 flex justify-center">
          <Link href="/courses" className="btn-jewel btn-jewel--light">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to all courses
          </Link>
        </div>
      </section>
    </main>
  );
}
