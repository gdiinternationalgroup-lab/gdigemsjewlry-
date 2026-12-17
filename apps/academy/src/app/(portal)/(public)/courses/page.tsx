import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Badge } from "@gdi/ui";

export const metadata: Metadata = {
  title: "Course Information | GDI Academy",
  description:
    "GDI Academy course details and current availability are being confirmed before publication.",
};

export default function CoursesPage() {
  return (
    <main className="surface-ash-blue min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-5xl space-y-8 px-6 lg:px-12">
        <section className="gem-card grid items-center gap-8 p-7 sm:p-10 md:grid-cols-[auto_1fr]">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-[#E7F1FB] text-sapphire md:mx-0">
            <BookOpen className="h-9 w-9" aria-hidden="true" />
          </div>
          <div className="space-y-4">
            <Badge tone="sapphire">Course information under review</Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-nearblack sm:text-5xl">
              GDI Academy course information
            </h1>
            <p className="max-w-3xl text-base leading-7 text-steel">
              Course names, durations, locations, fees, intake dates,
              eligibility, and qualifications are being confirmed with GDI.
              No current course listing or accreditation claim is advertised
              on this page.
            </p>
          </div>
        </section>

        <section className="gem-card space-y-4 p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-nearblack">
            Admissions status
          </h2>
          <p className="text-sm leading-6 text-steel">
            Online registration and course enrollment are paused. The public
            site does not create accounts, collect applications, reserve
            places, or submit enrollment requests.
          </p>
          <Link href="/#contact" className="btn-gem-blue">
            View published contact information <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </main>
  );
}
