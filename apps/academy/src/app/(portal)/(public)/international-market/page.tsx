import type { Metadata } from "next";
import { Badge } from "@gdi/ui";

export const metadata: Metadata = {
  title: "International Market Information | GDI",
  description:
    "International gem-market information is being reviewed before publication. This page does not provide trade or valuation services.",
};

export default function InternationalMarketPage() {
  return (
    <main className="surface-ash-blue min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-6 lg:px-12">
        <section className="gem-card space-y-5 p-7 sm:p-10">
          <Badge tone="sapphire">Information under review</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-nearblack sm:text-5xl">
            International market information
          </h1>
          <p className="max-w-3xl text-base leading-7 text-steel">
            Market statistics, destinations, pricing, valuations, export
            requirements, and related claims are being checked against
            authoritative sources before publication. No trade, export,
            valuation, brokerage, or booking service is offered through this
            page.
          </p>
          <p className="rounded-xl border border-amber-500/25 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            This page is not investment, legal, customs, valuation, or
            regulatory advice. Consult current official sources for decisions.
          </p>
        </section>
      </div>
    </main>
  );
}
