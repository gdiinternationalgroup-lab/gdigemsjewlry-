import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, GraduationCap, ShieldCheck } from "lucide-react";
import { Badge } from "@gdi/ui";

export const metadata: Metadata = {
  title: "Academic Information | GDI Academy",
  description:
    "Academic and qualification information is being reviewed and will be published after GDI approval.",
};

export default function AcademicPage() {
  return (
    <main className="surface-ash-blue min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-5xl space-y-8 px-6 lg:px-12">
        <section className="gem-card space-y-5 p-7 sm:p-10">
          <Badge tone="sapphire">Academic information under review</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-nearblack sm:text-5xl">
            GDI Academy academic information
          </h1>
          <p className="max-w-3xl text-base leading-7 text-steel">
            Course outlines, study formats, locations, fees, intake dates,
            eligibility, and qualification details are being verified before
            they are published. This page makes no accreditation, NVQ,
            diploma, or postgraduate-pathway claim.
          </p>
          <Link href="/courses" className="btn-gem-blue">
            Course information <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <section className="grid gap-5 sm:grid-cols-2">
          <article className="gem-card space-y-4 p-6 sm:p-7">
            <GraduationCap className="h-7 w-7 text-sapphire" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-nearblack">
              Programs and qualifications
            </h2>
            <p className="text-sm leading-6 text-steel">
              No course or credential details are advertised here until
              supporting, owner-approved information is available.
            </p>
          </article>
          <article className="gem-card space-y-4 p-6 sm:p-7">
            <ShieldCheck className="h-7 w-7 text-cherry" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-nearblack">
              Service Hub · Coming Soon
            </h2>
            <p className="text-sm leading-6 text-steel">
              This informational notice does not accept lab requests,
              quotations, bookings, or export-service inquiries.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
