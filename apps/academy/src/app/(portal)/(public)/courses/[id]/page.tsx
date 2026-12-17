import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@gdi/ui";

export const metadata: Metadata = {
  title: "Program Details | GDI Academy",
  description:
    "Program details are not currently published while GDI Academy course information is being reviewed.",
};

export default function CourseDetailPage() {
  return (
    <main className="surface-ash-blue min-h-screen py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-6">
        <section className="gem-card space-y-5 p-8 text-center sm:p-10">
          <Badge tone="sapphire">Program information under review</Badge>
          <h1 className="font-display text-2xl font-bold text-nearblack sm:text-3xl">
            Program details are not currently published
          </h1>
          <p className="text-sm leading-6 text-steel">
            No course, qualification, intake, price, campus, or enrollment
            details are available through this public route. The page does not
            access student or enrollment records.
          </p>
          <Link href="/courses" className="btn-ghost">
            <ArrowLeft className="h-4 w-4" /> Back to course information
          </Link>
        </section>
      </div>
    </main>
  );
}
