"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Database as DatabaseIcon,
  Globe2,
  QrCode,
  TrendingUp,
} from "lucide-react";
import {
  isSupabaseConfigured,
  type Course,
  type FeedbackPost,
  type GemEvent,
  type LibraryItem as LibraryItemRow,
} from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";
import { CourseExplorer } from "@/components/CourseExplorer";
import { FeedbackWall } from "@/components/FeedbackWall";
import { LibraryItem } from "@/components/LibraryItem";

export interface AcademyHomeInitialData {
  courses: Course[];
  libraryItems: LibraryItemRow[];
  feedbackPosts: FeedbackPost[];
  events: GemEvent[];
  dbConnected: boolean;
}

const GEM_SHOWCASE = [
  {
    name: "Royal Blue Sapphire",
    variety: "Natural Corundum · Ratnapura",
    note: "Sri Lanka's signature deep velvety sapphire prized by global auction houses.",
    image: "/images/gem-blue-sapphire.jpg",
  },
  {
    name: "Padparadscha Sapphire",
    variety: "Lotus Pink-Orange Corundum",
    note: "Named after the sacred lotus blossom — the rarest and most coveted Ceylon variety.",
    image: "/images/gem-padparadscha.jpg",
  },
  {
    name: "Ceylon Ruby",
    variety: "Vivid Crimson Corundum",
    note: "Luminous raspberry-to-cherry red crystals formed in Sri Lanka's highland marbles.",
    image: "/images/gem-ruby.jpg",
  },
  {
    name: "Ceylon Star Sapphire",
    variety: "Six-Rayed Asterism",
    note: "Intersecting rutile silk needles create a sharp silver-blue star across the cabochon dome.",
    image: "/images/gem-star-sapphire.jpg",
  },
  {
    name: "Cat's Eye Chrysoberyl",
    variety: "Chatoyant Cymophane",
    note: "Honey-golden dome bisected by a razor-sharp luminescent eye — a Sri Lankan specialty.",
    image: "/images/gem-cats-eye.jpg",
  },
  {
    name: "Natural Alexandrite",
    variety: "Color-Change Chrysoberyl",
    note: "Emerald by day, ruby by incandescent light — sought by elite collectors worldwide.",
    image: "/images/gem-alexandrite.jpg",
  },
];

export function AcademyHomeClient({
  initialData,
}: {
  initialData: AcademyHomeInitialData;
}) {
  const [courses, setCourses] = useState<Course[]>(initialData.courses);
  const [libraryItems, setLibraryItems] = useState<LibraryItemRow[]>(
    initialData.libraryItems
  );
  const [feedbackPosts, setFeedbackPosts] = useState<FeedbackPost[]>(
    initialData.feedbackPosts
  );
  const [events, setEvents] = useState<GemEvent[]>(initialData.events);
  const [dbConnected, setDbConnected] = useState<boolean>(
    initialData.dbConnected
  );

  useEffect(() => {
    if (initialData.dbConnected || !isSupabaseConfigured()) {
      return;
    }

    let mounted = true;
    const supabase = createBrowserSupabaseClient();

    async function hydrateFromBrowser() {
      const [coursesRes, libraryRes, feedbackRes, eventsRes] =
        await Promise.all([
          supabase
            .from("courses")
            .select("*")
            .eq("is_active", true)
            .order("created_at", { ascending: true }),
          supabase
            .from("library_items")
            .select("*")
            .order("is_free", { ascending: false }),
          supabase
            .from("feedback_posts")
            .select("*")
            .eq("is_live", true)
            .order("created_at", { ascending: false })
            .limit(6),
          supabase
            .from("events")
            .select("*")
            .order("date", { ascending: true })
            .limit(4),
        ]);

      if (!mounted) return;

      if (!coursesRes.error) {
        setDbConnected(true);
        setCourses(coursesRes.data ?? []);
        setLibraryItems(libraryRes.data ?? []);
        setFeedbackPosts(feedbackRes.data ?? []);
        setEvents(eventsRes.data ?? []);
      }
    }

    void hydrateFromBrowser();

    return () => {
      mounted = false;
    };
  }, [initialData.dbConnected]);

  return (
    <div>
      {/* 1. HERO — Light Ash-to-Crystal Gradient, Text Left, Gem Photography Right */}
      <section className="relative overflow-hidden bg-hero py-16 lg:min-h-[85vh] lg:py-24">
        {/* Radial Sapphire Glow Orb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[4%] top-[8%] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(26,111,212,0.14)_0%,transparent_70%)]"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:gap-16 lg:px-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge tone="sapphire">Sri Lanka · Global Accreditation</Badge>
              <Badge tone={dbConnected ? "emerald" : "ice"}>
                <DatabaseIcon className="h-3 w-3" />
                <span>
                  {dbConnected
                    ? "Supabase Live Connected"
                    : "Syncing Ecosystem…"}
                </span>
              </Badge>
            </div>

            <div>
              <p className="font-display text-base font-semibold uppercase tracking-[0.18em] text-steel sm:text-lg">
                International Academy of
              </p>
              <h1 className="mt-2 font-display text-[36px] font-black leading-[1.08] tracking-tight text-nearblack sm:text-[54px] xl:text-[64px]">
                GEM AND{" "}
                <span className="bg-gem-text bg-clip-text text-transparent">
                  JEWELLERY
                </span>
              </h1>
            </div>

            <p className="max-w-xl font-body text-[15px] leading-[1.65] text-steel sm:text-[17px]">
              Master scientific gem identification, NVQ Level 3–5 diplomas,
              precision lapidary, and international gemstone trade in the
              world&apos;s premier sapphire island — connected by a unified QR
              student ecosystem.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href="/courses" className="btn-gem-blue">
                <span>Enroll Now</span>
              </Link>
              <Link href="/register" className="btn-gem-red">
                <QrCode className="h-4 w-4" />
                <span>Apply &amp; Get QR ID</span>
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-silver/40 bg-white shadow-[0_24px_60px_rgba(13,62,138,0.16)]">
              <img
                src="/images/hero-gems.jpg"
                alt="Faceted Ceylon Royal Blue Sapphire, Ruby, Padparadscha and Golden Chrysoberyl on white marble"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ash-mid bg-white/95 px-5 py-3.5 shadow-card backdrop-blur sm:mt-5">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-nearblack">
                <CheckCircle2 className="h-4 w-4 text-sapphire" />
                <span>
                  {courses.length || 6} Accredited Tracks ·{" "}
                  {libraryItems.length || 4} Library Monographs Live
                </span>
              </div>
              <Link
                href="/academic"
                className="font-body text-xs font-bold uppercase tracking-wider text-cherry hover:underline"
              >
                NVQ 3–5 Pathway →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATS STRIP — Dark Navy (#0A1428), 4 Gem-Gradient Numbers */}
      <section className="border-y border-sapphire-ice/20 bg-navy py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 px-6 md:grid-cols-4 lg:px-12">
          {[
            { number: "1,250+", label: "Certified Alumni" },
            { number: `${courses.length || 6}`, label: "Course Pathways" },
            { number: "18+", label: "Global Trade Hubs" },
            { number: "NVQ 5", label: "Diploma & Masters Track" },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className={`px-4 text-center ${
                idx < 3 ? "md:border-r md:border-white/10" : ""
              }`}
            >
              <p className="stat-number text-3xl sm:text-5xl">{stat.number}</p>
              <p className="mt-2 font-body text-[12px] font-medium uppercase tracking-[0.08em] text-white/55 sm:text-[13px]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. COURSES — White Background, Centered Cinzel H2, 3-Column Gem Cards */}
      <section id="courses" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
          <SectionHeader
            align="center"
            eyebrow="Platform 01 · Accredited Curriculum"
            title="Gemological & Jewellery Courses"
            description="Choose from Online cohorts, 20-Day laboratory intensives, Full-Time NVQ Diplomas, Weekend executive tracks, Ratnapura Residential field camps, and VIP 1-on-1 mentorship."
          />

          <CourseExplorer courses={courses} />
        </div>
      </section>

      {/* 4. ABOUT / ACADEMY LAB — Ash Light (#F0F4F8), Image Left, Text Right */}
      <section className="border-y border-ash-mid/70 bg-ash-light py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:gap-16 lg:px-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-silver/40 bg-white shadow-card">
              <img
                src="/images/academy-lab.jpg"
                alt="GDI gemology instructor and students inspecting a sapphire at a binocular microscope"
                className="aspect-[16/11] w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <p className="font-body text-xs font-bold uppercase tracking-[0.2em] text-cherry">
              Scientific Rigor &amp; Digital Attendance
            </p>
            <h2 className="font-display text-3xl font-bold leading-tight text-nearblack sm:text-[40px]">
              Hands-On Laboratory Mastery Meets Connected Campus Tech
            </h2>
            <p className="font-body text-base leading-[1.65] text-steel">
              Every GDI student works directly on natural Ceylon rough and cut
              specimens using polariscopes, calcite dichroscopes, refractometers,
              and FTIR/UV-Vis reference spectra — backed by our digital Student
              QR ecosystem.
            </p>

            <ul className="space-y-3 font-body text-[15px] text-nearblack">
              <li className="flex items-start gap-3">
                <Award className="mt-0.5 h-5 w-5 shrink-0 text-sapphire" />
                <span>
                  <strong>NVQ Level 3 to Level 5 Diploma</strong> with direct
                  postgraduate articulation.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-cherry" />
                <span>
                  <strong>Personal QR Student ID &amp; Mobile APK</strong> —
                  daily classroom scans automatically unlock tuition &amp; tool
                  vouchers.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-sapphire" />
                <span>
                  <strong>Dual-Tier Online Gem Library</strong> — open public
                  guides plus subscriber laboratory monographs.
                </span>
              </li>
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/academic" className="btn-gem-blue">
                Explore NVQ Pathway
              </Link>
              <Link href="/library" className="btn-ghost">
                Visit Online Library
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. GEM SHOWCASE GALLERY — White Background, Luxury Macro Gem Grid */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
          <SectionHeader
            align="center"
            eyebrow="Island of Gems · Macro Reference Vault"
            title="Iconic Gemstones of Sri Lanka"
            description="Over 70 gem varieties crystallize in Sri Lanka's ancient metamorphic highlands. Study authentic specimens across every GDI laboratory module."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {GEM_SHOWCASE.map((gem) => (
              <article
                key={gem.name}
                className="gem-card gem-card-interactive flex flex-col overflow-hidden"
              >
                <div className="aspect-square w-full overflow-hidden bg-white p-4">
                  <img
                    src={gem.image}
                    alt={gem.name}
                    className="h-full w-full rounded-xl object-cover"
                  />
                </div>
                <div className="border-t border-ash-light p-6">
                  <p className="font-body text-[11px] font-bold uppercase tracking-[0.1em] text-sapphire">
                    {gem.variety}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-nearblack">
                    {gem.name}
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-steel">
                    {gem.note}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. GLOBAL MARKET, CAREERS & LIBRARY — Dark Navy (#0A1428) Section */}
      <section className="border-y border-sapphire-ice/20 bg-navy py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
          <SectionHeader
            dark
            eyebrow="Global Ecosystem · Careers · Research"
            title="Beyond the Classroom: Global Trade & Career Pathways"
            description="GDI connects Sri Lankan graduates directly with international laboratories, overseas gem pavilions, and our shared Online Library."
          />

          <div className="grid gap-6 md:grid-cols-3">
            <Link
              href="/jobs"
              className="group rounded-2xl border border-sapphire-ice/20 bg-white/[0.04] p-7 transition hover:-translate-y-1 hover:border-sapphire-ice/50 hover:shadow-[0_0_32px_rgba(91,184,255,0.18)]"
            >
              <Briefcase className="h-7 w-7 text-sapphire-ice" />
              <h3 className="mt-4 font-display text-xl font-semibold text-white">
                Global Career Board
              </h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-white/65">
                Verified gemologist, rough valuer, and jewelry CAD openings in
                Geneva, Hong Kong, Bangkok, Dubai, and Colombo.
              </p>
              <span className="mt-5 inline-block font-body text-xs font-bold uppercase tracking-widest text-sapphire-ice group-hover:underline">
                View Salaries &amp; Roles →
              </span>
            </Link>

            <Link
              href="/international-market"
              className="group rounded-2xl border border-sapphire-ice/20 bg-white/[0.04] p-7 transition hover:-translate-y-1 hover:border-sapphire-ice/50 hover:shadow-[0_0_32px_rgba(91,184,255,0.18)]"
            >
              <Globe2 className="h-7 w-7 text-cherry-glow" />
              <h3 className="mt-4 font-display text-xl font-semibold text-white">
                International Gem Market
              </h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-white/65">
                {events.length > 0
                  ? `${events.length} upcoming international delegations including ${events[0].title}.`
                  : "Export valuation protocols, Swiss lab dossiers, and overseas trade pavilions."}
              </p>
              <span className="mt-5 inline-block font-body text-xs font-bold uppercase tracking-widest text-sapphire-ice group-hover:underline">
                Explore Trade Corridors →
              </span>
            </Link>

            <Link
              href="/future"
              className="group rounded-2xl border border-sapphire-ice/20 bg-white/[0.04] p-7 transition hover:-translate-y-1 hover:border-sapphire-ice/50 hover:shadow-[0_0_32px_rgba(91,184,255,0.18)]"
            >
              <TrendingUp className="h-7 w-7 text-sapphire-ice" />
              <h3 className="mt-4 font-display text-xl font-semibold text-white">
                2027–2035 Industry Outlook
              </h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-white/65">
                Ethical Ratnapura mine-to-market provenance, precision domestic
                lapidary, and 360° VR buyer inspection.
              </p>
              <span className="mt-5 inline-block font-body text-xs font-bold uppercase tracking-widest text-sapphire-ice group-hover:underline">
                Read Vision Report →
              </span>
            </Link>
          </div>

          {libraryItems.length > 0 ? (
            <div className="space-y-6 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-white">
                  Featured Online Library Monographs
                </h3>
                <Link
                  href="/library"
                  className="font-body text-xs font-bold uppercase tracking-widest text-sapphire-ice hover:underline"
                >
                  Open Full Archive →
                </Link>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {libraryItems.slice(0, 2).map((item) => (
                  <LibraryItem key={item.id} item={item} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* 7. TESTIMONIALS & LIVE FEEDBACK WALL — Ash Light (#F0F4F8) */}
      <section className="bg-ash-light py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <FeedbackWall initialPosts={feedbackPosts} platformOrigin="academy" />
        </div>
      </section>

      {/* 8. REGISTER CTA — Full-Width Radial Blue Glow on Ash/Crystal */}
      <section className="relative overflow-hidden border-t border-ash-mid bg-hero py-20 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(26,111,212,0.14)_0%,transparent_70%)]"
        />
        <div className="relative mx-auto max-w-3xl space-y-6 px-6 text-center">
          <Badge tone="cherry">Admissions Open · 2026–2027 Cohorts</Badge>
          <h2 className="font-display text-3xl font-black leading-tight text-nearblack sm:text-[42px]">
            Begin Your Accredited Journey in Gem &amp; Jewellery Science
          </h2>
          <p className="font-body text-base leading-relaxed text-steel">
            Create your student account in under a minute to receive your{" "}
            <strong className="text-nearblack">GDI-2026-XXXX</strong> Student
            ID, downloadable QR classroom pass, and Mobile Companion APK.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link href="/register" className="btn-gem-blue">
              Register Student Account
            </Link>
            <Link href="/courses" className="btn-gem-red">
              Compare All 6 Programs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
