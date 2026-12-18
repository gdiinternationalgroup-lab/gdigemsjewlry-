import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ShieldAlert } from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import { AcademicTeamSection } from "@/components/AcademicTeamSection";
import { COURSES, COURSE_SOURCE_NOTICE } from "@/lib/courses";

export default function AcademyHomeClient() {
  return (
    <main className="academy-page">
      <section className="academy-landing-hero">
        <div className="academy-landing-hero__image" aria-hidden="true">
          <Image src="/images/hero-sapphire-arrangement.webp" alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
        <div className="academy-landing-hero__shade" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <p className="eyebrow eyebrow--on-dark">GDI International Academy · Private review</p>
          <h1 className="mt-5 max-w-4xl font-editorial text-4xl leading-[1.05] text-white sm:text-6xl">
            Explore the proposed course guide.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
            Twelve gemmology, trade, lapidary and jewellery outlines, transcribed from the supplied PDF for academic review.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/courses" className="btn-jewel">Browse all 12 courses <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <Link href="/about" className="btn-jewel btn-jewel--glass">About GDI</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="review-banner">
          <ShieldAlert className="h-5 w-5 shrink-0 text-sapphire-deep" aria-hidden="true" />
          <div>
            <p className="font-semibold text-nearblack">Draft learning outlines · not official accredited syllabuses</p>
            <p className="mt-1 text-sm leading-6 text-steel">{COURSE_SOURCE_NOTICE}</p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Selected outlines</p>
            <h2 className="mt-2 font-editorial text-3xl text-nearblack sm:text-4xl">Start with a subject.</h2>
          </div>
          <Link href="/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-sapphire-deep underline underline-offset-4">Full catalogue <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {COURSES.slice(0, 3).map((course) => <CourseCard key={course.slug} course={course} />)}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-14 sm:grid-cols-3 sm:px-8 lg:px-12">
        {[
          { title: "Proposed content", description: "Topics and activities are transcribed from the supplied course guide and require lecturer approval." },
          { title: "Terms not supplied", description: "Entry requirements, delivery, language, assessment and certification terms are shown as unconfirmed." },
          { title: "Public-only site", description: "Registration, enrollment, payment, student login and database actions remain unavailable." },
        ].map((item) => (
          <article key={item.title} className="academy-info-card">
            <BookOpen className="h-5 w-5 text-sapphire" aria-hidden="true" />
            <h3 className="mt-3 font-editorial text-xl text-nearblack">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-steel">{item.description}</p>
          </article>
        ))}
      </section>

      <AcademicTeamSection />
    </main>
  );
}
