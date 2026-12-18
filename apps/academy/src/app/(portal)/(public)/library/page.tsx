import type { Metadata } from "next";
import { BookOpen, LockKeyhole } from "lucide-react";
import { Badge } from "@gdi/ui";

export const metadata: Metadata = {
  title: "Library Information | GDI Academy",
  description:
    "Library resources and access controls are being reviewed. No downloads are available from this public page.",
};

export default function LibraryPage() {
  return (
    <main className="surface-ash-blue min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-6 lg:px-12">
        <section className="gem-card space-y-5 p-7 sm:p-10">
          <BookOpen className="h-8 w-8 text-sapphire" aria-hidden="true" />
          <Badge tone="sapphire">Library information</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-nearblack sm:text-5xl">
            GDI Academy library
          </h1>
          <p className="max-w-3xl text-base leading-7 text-steel">
            Public resources and their source information are being reviewed.
            Restricted publications and downloads are not available through
            this public-only site.
          </p>
          <p className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            No private library files are linked or downloaded from this page.
          </p>
        </section>
      </div>
    </main>
  );
}
