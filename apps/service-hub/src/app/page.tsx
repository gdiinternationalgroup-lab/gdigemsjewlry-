import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { Badge } from "@gdi/ui";

export default function ServiceHubPage() {
  return (
    <main className="min-h-[70vh] bg-gradient-to-b from-white to-ash-light py-16 sm:py-24">
      <section className="mx-auto max-w-5xl px-6 lg:px-12">
        <div className="max-w-3xl space-y-6">
          <Badge tone="sapphire">Platform 02 · Coming Soon</Badge>
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em] text-nearblack sm:text-5xl">
            Gem &amp; Jewellery Service Hub — Coming Soon
          </h1>
          <p className="text-base leading-8 text-steel sm:text-lg">
            This page is an informational preview. It does not offer or confirm
            the availability of gem testing, certification, valuations, sourcing,
            export guidance, or event services.
          </p>
        </div>

        <aside
          aria-label="Service Hub availability"
          className="mt-10 flex gap-4 rounded-2xl border border-sapphire/20 bg-white p-6 shadow-sm sm:p-8"
        >
          <Info aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-sapphire" />
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-nearblack">
              Service workflows are unavailable
            </h2>
            <p className="text-sm leading-7 text-steel">
              Requests, bookings, quotations, payments, and request tracking are
              not available here. This page has no service inquiry form and does
              not submit or store service requests.
            </p>
          </div>
        </aside>

        <Link href="/" className="btn-gem-blue mt-8 inline-flex">
          Return to GDI Home <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
