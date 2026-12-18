import type { Metadata } from "next";
import { Landmark } from "lucide-react";
import { Badge } from "@gdi/ui";

export const metadata: Metadata = {
  title: "Government and Regulatory Information | GDI",
  description:
    "Regulatory references are being reviewed. This GDI website is not an official government source.",
};

export default function GovernmentPage() {
  return (
    <main className="surface-ash-blue min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-6 lg:px-12">
        <section className="gem-card space-y-5 p-7 sm:p-10">
          <Landmark className="h-8 w-8 text-sapphire" aria-hidden="true" />
          <Badge tone="sapphire">Reference information under review</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-nearblack sm:text-5xl">
            Government and regulatory information
          </h1>
          <p className="max-w-3xl text-base leading-7 text-steel">
            This website is not a government publication and does not issue
            licensing, export, customs, or accreditation guidance. References
            will be added only after their official sources and current status
            have been checked.
          </p>
          <p className="text-sm leading-6 text-steel">
            For regulatory decisions, consult the relevant official authority
            directly. No regulatory service or representation is provided by
            this page.
          </p>
        </section>
      </div>
    </main>
  );
}
