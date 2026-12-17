import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Users } from "lucide-react";
import { Badge } from "@gdi/ui";

export const metadata: Metadata = {
  title: "About GDI | International Academy of Gem & Jewellery",
  description:
    "GDI Academy public profile. Institutional history, staff, campus, and program details are being reviewed before publication.",
};

export default function AboutPage() {
  return (
    <main className="surface-ash-blue min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-5xl space-y-10 px-6 lg:px-12">
        <section className="gem-card grid items-center gap-8 p-7 sm:p-10 md:grid-cols-[auto_1fr]">
          <img
            src="/images/gdi-logo.png"
            alt="GDI — International Academy of Gem and Jewellery"
            className="mx-auto h-36 w-auto object-contain md:mx-0"
          />
          <div className="space-y-4">
            <Badge tone="sapphire">About GDI</Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-nearblack sm:text-4xl">
              GDI International Academy of Gem &amp; Jewellery
            </h1>
            <p className="font-body text-base leading-7 text-steel">
              This page is the public profile for the Academy. Detailed
              organizational history, campus information, program offerings,
              and staff credentials are being checked with GDI before they are
              published here.
            </p>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-2">
          <article className="gem-card space-y-4 p-6 sm:p-7">
            <MapPin className="h-6 w-6 text-cherry" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-nearblack">
              Published postal address
            </h2>
            <address className="not-italic text-sm leading-6 text-steel">
              No. 265, Akkaravita, Gampaha, Sri Lanka.
            </address>
            <p className="text-xs leading-5 text-steel">
              This is the postal address supplied for this website. Other
              contact channels have not been verified for publication.
            </p>
          </article>

          <article id="lecturers" className="gem-card scroll-mt-28 space-y-4 p-6 sm:p-7">
            <Users className="h-6 w-6 text-sapphire" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-nearblack">
              Lecturer and staff profiles
            </h2>
            <p className="text-sm leading-6 text-steel">
              No individual names, titles, biographies, qualifications, or
              portraits are published until GDI-approved materials and image
              permissions are available.
            </p>
          </article>
        </section>

        <section className="gem-card flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-display text-xl font-bold text-nearblack">
              More public information
            </h2>
            <p className="mt-2 text-sm leading-6 text-steel">
              Course and academic details remain under review; no applications
              or enrollment actions are available through these pages.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/courses" className="btn-gem-blue">Course information</Link>
            <Link href="/academic" className="btn-ghost">
              Academic notice <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
