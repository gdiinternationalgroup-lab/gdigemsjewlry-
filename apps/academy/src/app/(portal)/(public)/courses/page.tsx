import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ShieldAlert } from "lucide-react";
import { CourseCatalogue } from "@/components/CourseCatalogue";
import { COURSE_FEE_NOTICE, COURSE_PROGRAM_TOTALS, COURSE_SOURCE_NOTICE } from "@/lib/courses";

export const metadata: Metadata = {
  title: "Course Catalogue",
  description:
    "Explore twelve proposed gemmology, gemstone trade, lapidary and jewellery course outlines from the supplied GDI course guide. For private academic review.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "GDI International Academy of Gem and Jewellery · 12 Course Outlines",
    description:
      "A private-review catalogue of twelve proposed gem and jewellery learning outlines.",
    images: ["/images/hero-sapphire-arrangement.webp"],
  },
};

export default function CoursesPage() {
  return (
    <main className="academy-page">
      <section className="catalogue-hero">
        <div className="catalogue-hero__image" aria-hidden="true">
          <Image
            src="/images/hero-sapphire-arrangement.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="catalogue-hero__veil" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end lg:px-12 lg:py-24">
          <div className="max-w-3xl">
            <p className="eyebrow eyebrow--on-dark">GDI International Academy · Private review</p>
            <h1 className="mt-5 font-editorial text-4xl leading-[1.05] text-white sm:text-6xl lg:text-7xl">
              The complete <span className="text-sapphire-ice">course guide</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
              Twelve course outlines drawn from the supplied GDI guide. Search the proposed topics and save outlines privately in this browser.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="#catalogue" className="btn-jewel">
                Browse the 12 outlines <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/#contact" className="btn-jewel btn-jewel--glass">
                Contact information
              </Link>
            </div>
          </div>
          <aside className="review-stamp">
            <ShieldAlert className="h-5 w-5 text-sapphire-ice" aria-hidden="true" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sapphire-ice">Draft status</p>
              <p className="mt-1 text-sm font-semibold text-white">Not an official accredited syllabus</p>
            </div>
          </aside>
        </div>
      </section>

      <section id="catalogue" className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mb-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <p className="eyebrow">Course directory · 01—12</p>
            <h2 className="mt-3 font-editorial text-3xl leading-tight text-nearblack sm:text-4xl">
              Find a discipline to explore
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-steel sm:text-base">
              Course titles, hours and listed individual fees follow the supplied guide. Course availability, delivery, entry requirements, assessment and certification are not confirmed.
            </p>
          </div>
          <div className="catalogue-count-card">
            <BookOpen className="h-5 w-5 text-sapphire-deep" aria-hidden="true" />
            <span><strong>12</strong> proposed outlines</span>
            <span className="catalogue-count-card__divider" aria-hidden="true" />
            <span><strong>8</strong> browse filters</span>
          </div>
        </div>

        <Suspense fallback={
          <div role="status" className="space-y-5" aria-label="Loading course catalogue">
            <span className="sr-only">Loading catalogue filters…</span>
            <div className="h-14 animate-pulse rounded-2xl border border-blueash-mid bg-white" />
            <div className="h-10 animate-pulse rounded-xl bg-blueash" />
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => <div key={item} className="h-80 animate-pulse rounded-2xl border border-blueash-mid bg-white" />)}
            </div>
          </div>
        }>
          <CourseCatalogue />
        </Suspense>

        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <aside className="course-source-note">
            <p className="eyebrow">Academic review note</p>
            <p className="mt-2 text-sm leading-6 text-steel">{COURSE_SOURCE_NOTICE}</p>
          </aside>
          <aside className="course-source-note">
            <p className="eyebrow">Fee and program-total note</p>
            <p className="mt-2 text-sm leading-6 text-steel">{COURSE_FEE_NOTICE}</p>
            <p className="mt-2 text-sm leading-6 text-steel"><strong>Program duration:</strong> {COURSE_PROGRAM_TOTALS.hours}</p>
            <p className="mt-1 text-sm leading-6 text-steel">{COURSE_PROGRAM_TOTALS.subtotal}</p>
          </aside>
        </div>

        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-blueash-mid bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <p className="font-editorial text-xl text-nearblack">Interested in a course outline?</p>
            <p className="mt-1 text-sm leading-6 text-steel">The button opens published contact information only; it does not submit an enquiry or store personal details.</p>
          </div>
          <Link href="/#contact" className="btn-jewel btn-jewel--light shrink-0">
            View contact information <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
