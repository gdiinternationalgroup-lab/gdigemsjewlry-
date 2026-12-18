import type { Metadata } from "next";
import { TrendingUp } from "lucide-react";
import { Badge } from "@gdi/ui";

export const metadata: Metadata = {
  title: "Industry Outlook | GDI",
  description:
    "Industry outlook content is being reviewed and is not currently presented as a forecast or official guidance.",
};

export default function FuturePage() {
  return (
    <main className="surface-ash-blue min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-6 lg:px-12">
        <section className="gem-card space-y-5 p-7 sm:p-10">
          <TrendingUp className="h-8 w-8 text-sapphire" aria-hidden="true" />
          <Badge tone="sapphire">Industry information under review</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-nearblack sm:text-5xl">
            Gem and jewellery industry outlook
          </h1>
          <p className="max-w-3xl text-base leading-7 text-steel">
            Forecasts, sustainability claims, technology trends, and economic
            projections are not published here until supported by dated,
            authoritative sources and approved for public use. This page makes
            no market forecast or policy claim.
          </p>
        </section>
      </div>
    </main>
  );
}
