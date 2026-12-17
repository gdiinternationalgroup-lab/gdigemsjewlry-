import Link from "next/link";
import { ArrowRight, BookOpen, Gem, Users } from "lucide-react";
import { Badge } from "@gdi/ui";

export default function AcademyHomeClient() {
  return (
    <div className="bg-[#F5F7FA]">
      <section className="border-b border-ash-mid/70 bg-gradient-to-b from-white via-[#F7F8FB] to-[#F1F3F7] py-12 sm:py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-12 lg:px-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-4 rounded-2xl border border-ash-mid/80 bg-white p-3.5 pr-5 shadow-sm">
              <img
                src="/images/gdi-logo.png"
                alt="GDI — International Academy of Gem and Jewellery"
                className="h-20 w-auto object-contain sm:h-24"
              />
              <div className="border-l border-ash-mid/70 pl-4">
                <Badge tone="sapphire">Public information</Badge>
                <p className="mt-2 font-display text-sm font-bold text-nearblack">
                  GDI International Academy of Gem &amp; Jewellery
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-[-0.03em] text-nearblack sm:text-5xl">
                Academy information, reviewed before publication
              </h1>
              <p className="max-w-2xl font-body text-base leading-7 text-steel sm:text-lg">
                Course listings, current intakes, locations, lecturer profiles,
                and credential details are being confirmed with GDI. No
                application or enrollment can be submitted from this public
                information page.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/courses" className="btn-gem-blue">
                <BookOpen className="h-4 w-4" />
                Course information
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/about" className="btn-ghost">
                About GDI
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-ash-mid/80 bg-white p-3 shadow-card">
              <img
                src="/images/hero-sapphire-arrangement.jpg"
                alt="Illustrative gemstone image; not a product or origin claim"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <p className="px-2 pb-1 pt-3 text-xs leading-5 text-steel">
                Illustrative imagery only. It does not confirm gemstone origin,
                grading, certification, stock, or availability.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-6 py-12 sm:grid-cols-3 lg:px-12 lg:py-16">
        {[
          {
            icon: BookOpen,
            title: "Course information",
            copy: "Program names, dates, locations, fees, and qualifications are not published until approved.",
            href: "/courses",
            label: "View notice",
          },
          {
            icon: Users,
            title: "Lecturer profiles",
            copy: "Names, titles, biographies, and portraits will appear only after GDI approval.",
            href: "/about#lecturers",
            label: "About GDI",
          },
          {
            icon: Gem,
            title: "Industry information",
            copy: "Market, regulatory, and career information is being reviewed and is not professional advice.",
            href: "/international-market",
            label: "Read notice",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.title} className="gem-card flex flex-col p-6 sm:p-7">
              <Icon className="h-6 w-6 text-sapphire" aria-hidden="true" />
              <h2 className="mt-4 font-display text-lg font-bold text-nearblack">
                {item.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-steel">{item.copy}</p>
              <Link href={item.href} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-sapphire-deep hover:text-cherry">
                {item.label} <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          );
        })}
      </section>
    </div>
  );
}
