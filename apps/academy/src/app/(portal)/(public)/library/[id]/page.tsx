import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Badge } from "@gdi/ui";

export const metadata: Metadata = {
  title: "Library Item | GDI Academy",
  description:
    "Library item details and downloads are unavailable while the library access controls are being reviewed.",
};

export default function LibraryItemDetailPage() {
  return (
    <main className="surface-ash-blue min-h-screen py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-6">
        <section className="gem-card space-y-5 p-8 text-center sm:p-10">
          <LockKeyhole className="mx-auto h-8 w-8 text-cherry" aria-hidden="true" />
          <Badge tone="cherry">Library access paused</Badge>
          <h1 className="font-display text-2xl font-bold text-nearblack sm:text-3xl">
            This library item is not available
          </h1>
          <p className="text-sm leading-6 text-steel">
            No publication metadata or download is provided through this route
            while public and private library access controls are being checked.
          </p>
          <Link href="/library" className="btn-ghost">
            <ArrowLeft className="h-4 w-4" /> Library information
          </Link>
        </section>
      </div>
    </main>
  );
}
