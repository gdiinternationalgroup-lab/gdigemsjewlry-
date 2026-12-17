import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Gem, MapPin, Sparkles } from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import { GemstoneShowcase } from "@/components/GemstoneShowcase";
import { HomeHero } from "@/components/HomeHero";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { COURSE_CATEGORIES, COURSES } from "@/lib/courses";

export const metadata: Metadata = {
  title: "GDI International Academy of Gem & Jewellery",
  description:
    "Explore GDI Academy public information and twelve proposed gemmology, gemstone trade and jewellery learning outlines from the supplied course guide.",
  openGraph: {
    title: "GDI International Academy of Gem & Jewellery",
    description:
      "Twelve proposed gem and jewellery course outlines, presented for private academic review.",
    images: ["/images/hero-students-lab.webp"],
  },
};

const featuredSlugs = new Set([
  "gemmology-basic-level-1",
  "gem-cutting-lapidary-art",
  "jewellery-cad-cam",
]);

const disciplineDescriptions: Record<(typeof COURSE_CATEGORIES)[number], string> = {
  Gemmology: "Two proposed outlines introduce gemstone science, observation and evidence interpretation.",
  "Gem Trade": "A proposed outline covers responsible commerce, value factors and trade documentation.",
  Treatment: "A proposed conceptual outline addresses Geuda material, treatment awareness and disclosure.",
  Lapidary: "A proposed outline explores shaping, proportion, faceting and polishing concepts.",
  "Jewellery Design": "Manual design and CAD/CAM outlines cover visual communication and digital workflow concepts.",
  "Jewellery Production": "Master model making and casting outlines focus on workflow, quality and safety awareness.",
  "Stone Setting": "Two proposed outlines cover common setting styles and precision-focused inspection concepts.",
  Finishing: "An electroplating outline introduces decorative finishes, quality considerations and safety awareness.",
};

const disciplines = COURSE_CATEGORIES.map((category) => ({
  category,
  count: COURSES.filter((course) => course.category === category).length,
  description: disciplineDescriptions[category],
}));

export default function HomePage() {
  const featuredCourses = COURSES.filter((course) => featuredSlugs.has(course.slug));

  return (
    <div className="min-h-screen bg-[#F7F6F1]">
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <HomeHero />

        <section className="home-intro-band">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:px-8 md:grid-cols-[1fr_auto] md:items-center lg:px-12">
            <div className="flex items-start gap-4">
              <span className="home-intro-band__mark"><BookOpen className="h-5 w-5" aria-hidden="true" /></span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-champagne-deep">Private academic review · Source-led content</p>
                <p className="mt-1 max-w-3xl text-sm leading-6 text-steel">
                  The supplied document describes proposed learning outlines. Lecturer approval, availability, delivery, assessment and certification terms are not confirmed.
                </p>
              </div>
            </div>
            <Link href="/academic" className="inline-flex items-center gap-2 text-sm font-semibold text-sapphire-deep underline underline-offset-4">
              Review academic information <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section id="explore-courses" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_340px] md:items-end">
            <div>
              <p className="eyebrow">From the supplied course guide · 12 outlines</p>
              <h2 className="mt-3 max-w-3xl font-editorial text-4xl leading-tight text-nearblack sm:text-5xl">
                Study the material. Keep the claims precise.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-steel sm:text-base">
                Browse the full course catalogue for source-supported topics, proposed activities and expected learning outcomes. Missing programme details are identified rather than inferred.
              </p>
            </div>
            <Link href="/courses" className="btn-jewel md:justify-self-end">
              View all 12 courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {featuredCourses.map((course) => <CourseCard key={course.slug} course={course} />)}
          </div>
          <div className="mt-8 text-center">
            <Link href="/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-sapphire-deep underline underline-offset-4">
              See the complete directory <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="discipline-section">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
            <div className="max-w-2xl">
              <p className="eyebrow">Course disciplines · Derived from the 12 titles</p>
              <h2 className="mt-3 font-editorial text-4xl leading-tight text-nearblack sm:text-5xl">A connected field of study.</h2>
              <p className="mt-4 text-sm leading-7 text-steel sm:text-base">
                These browse categories group the course titles for navigation only; they are not separate qualifications or approved programme pathways.
              </p>
            </div>
            <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {disciplines.map((item, index) => (
                <Link
                  key={item.category}
                  href={`/courses?category=${encodeURIComponent(item.category)}`}
                  className="discipline-tile"
                >
                  <span className="discipline-tile__index">0{index + 1}</span>
                  <span className="discipline-tile__count">{item.count} {item.count === 1 ? "outline" : "outlines"}</span>
                  <h3 className="mt-4 font-editorial text-2xl text-nearblack">{item.category}</h3>
                  <p className="mt-2 text-xs leading-5 text-steel">{item.description}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-sapphire-deep">Explore discipline <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-12 lg:py-24">
          <div className="relative overflow-hidden rounded-[1.6rem] border border-[#D9D1C1] bg-white p-2 shadow-[0_24px_55px_-30px_rgba(24,38,57,.35)]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem]">
              <Image
                src="/images/course-field-mining.webp"
                alt="Illustrative field gem-study scene in a green landscape; not a GDI field trip, campus or named mine."
                fill
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-cover"
              />
              <span className="course-photo-label">Illustrative image</span>
            </div>
            <p className="px-3 pb-2 pt-3 text-[11px] leading-5 text-steel">Illustrative field-study imagery only; no mine, field course or GDI facility is represented.</p>
          </div>
          <div>
            <p className="eyebrow">Sri Lankan gem identity · Source-led</p>
            <h2 className="mt-3 font-editorial text-4xl leading-tight text-nearblack sm:text-5xl">Grounded in the language of gems.</h2>
            <p className="mt-5 text-sm leading-7 text-steel sm:text-base">
              The supplied course guide includes gemmology, responsible gem trading, Geuda heat-treatment awareness, lapidary art and jewellery-making subjects. This website presents those topics without claiming a particular facility, service, specimen origin or course currently being delivered.
            </p>
            <Link href="/courses" className="btn-jewel btn-jewel--light mt-6">
              Explore the guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="bg-[#F0EEE8] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-center">
              <div>
                <p className="eyebrow">Proposed practical learning</p>
                <h2 className="mt-3 font-editorial text-4xl leading-tight text-nearblack sm:text-5xl">Observation, making &amp; review.</h2>
                <p className="mt-4 text-sm leading-7 text-steel">
                  The source proposes supervised specimen work, comparison exercises, design concepts, sample reports and instructor-led demonstrations. Availability and lecturer approval remain to be confirmed.
                </p>
                <Link href="/courses" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-sapphire-deep underline underline-offset-4">
                  See each proposed outline <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { src: "/images/gem-spectroscopy-tech.webp", alt: "Illustrative laboratory instrument beside a gemstone display; model and facility are not associated with GDI.", label: "Observe" },
                  { src: "/images/gem-cutting-lapidary.webp", alt: "Illustrative lapidary workstation with a person shaping a gemstone; not a GDI workshop.", label: "Understand" },
                  { src: "/images/jewellery-design-cad.webp", alt: "Illustrative jewellery workbench showing a ring and CAD view; software is not specified in the guide.", label: "Design" },
                ].map((item) => (
                  <figure key={item.src} className="home-study-image">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                      <Image src={item.src} alt={item.alt} fill sizes="(max-width: 639px) 100vw, 33vw" className="object-cover" />
                      <span className="course-photo-label">Illustrative</span>
                    </div>
                    <figcaption className="pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-steel">{item.label}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <GemstoneShowcase />
        </div>

        <section className="about-preview">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-12 lg:py-24">
            <div className="about-preview__crest">
              <Image src="/images/gdi-crest.webp" alt="Original GDI crest" width={520} height={328} className="w-48 object-contain sm:w-60" />
              <span className="about-preview__orbit" aria-hidden="true" />
            </div>
            <div>
              <p className="eyebrow eyebrow--on-dark">About GDI · Verified information only</p>
              <h2 className="mt-3 font-editorial text-4xl leading-tight text-white sm:text-5xl">A story still being written with care.</h2>
              <p className="mt-5 text-sm leading-7 text-white/70 sm:text-base">
                The materials reviewed for this site identify GDI International Academy of Gem and Jewelry and provide a postal address. They do not supply owner-approved vision, mission, institutional history, campus details or staff biographies.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/about" className="btn-jewel">About GDI <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                <Link href="/academic" className="btn-jewel btn-jewel--glass">Academic information</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="mb-8 max-w-2xl">
            <p className="eyebrow">Other GDI platforms</p>
            <h2 className="mt-3 font-editorial text-4xl text-nearblack sm:text-5xl">More to come.</h2>
            <p className="mt-3 text-sm leading-6 text-steel">These pages are informational previews only. They do not accept service requests, orders, payments or bookings.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { title: "Gem & Jewellery Service Hub", href: "/service-hub", copy: "Coming Soon · No lab requests, quotations or bookings are accepted." },
              { title: "Online Store", href: "/shop", copy: "Coming Soon · No product listings, orders or payments are available." },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="coming-soon-card">
                <div className="flex items-center gap-3"><Gem className="h-5 w-5 text-champagne-deep" aria-hidden="true" /><span className="eyebrow">Coming Soon</span></div>
                <h3 className="mt-4 font-editorial text-2xl text-nearblack">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-steel">{item.copy}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sapphire-deep">Read status <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </section>

        <section id="contact" className="home-contact-band scroll-mt-24">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
            <div>
              <p className="eyebrow eyebrow--on-dark">Contact information</p>
              <p className="mt-2 flex items-center gap-2 text-base text-white"><MapPin className="h-4 w-4 text-champagne-light" aria-hidden="true" />No. 265, Akkaravita, Gampaha, Sri Lanka.</p>
              <p className="mt-1 text-xs text-white/60">Postal address supplied for this website; other contact channels await verification.</p>
            </div>
            <Link href="/about" className="btn-jewel btn-jewel--glass shrink-0"><Sparkles className="h-4 w-4" aria-hidden="true" />About the Academy</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
