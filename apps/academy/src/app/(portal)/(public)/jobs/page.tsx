import type { Metadata } from "next";
import { BriefcaseBusiness } from "lucide-react";
import { Badge } from "@gdi/ui";

export const metadata: Metadata = {
  title: "Career Information | GDI Academy",
  description:
    "No verified job vacancies or placement commitments are currently published by GDI Academy.",
};

export default function JobsPage() {
  return (
    <main className="surface-ash-blue min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-6 lg:px-12">
        <section className="gem-card space-y-5 p-7 sm:p-10">
          <BriefcaseBusiness className="h-8 w-8 text-sapphire" aria-hidden="true" />
          <Badge tone="sapphire">Career information</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-nearblack sm:text-5xl">
            Career opportunities
          </h1>
          <p className="max-w-3xl text-base leading-7 text-steel">
            No verified vacancies, employer listings, salary benchmarks, or
            graduate-placement commitments are currently published on this
            page. No job placement or employment outcome is guaranteed.
          </p>
        </section>
      </div>
    </main>
  );
}
