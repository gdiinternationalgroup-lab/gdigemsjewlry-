"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Globe2,
  GraduationCap,
  Landmark,
  Microscope,
  QrCode,
  ShieldCheck,
  Sparkles,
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

const ACADEMIC_DEPARTMENTS = [
  {
    code: "01 · Gemmology",
    title: "Gemmological Science & Microscopy",
    desc: "Practical identification of natural, treated, and synthetic gemstones using binocular microscopes, refractometers, polariscopes, and spectroscopy.",
    image: "/images/academy-lab.jpg",
    href: "/courses",
  },
  {
    code: "02 · Lapidary",
    title: "Precision Sapphire Cutting & Faceting",
    desc: "Master international optical proportions, rough crystal orientation, preforming, and mirror polishing on modern faceting wheels.",
    image: "/images/gem-cutting-lapidary.jpg",
    href: "/courses",
  },
  {
    code: "03 · Jewellery Arts",
    title: "3D Jewellery CAD & Fine Setting",
    desc: "Digital 3D CAD modelling, rapid prototyping, precious-metal bench craft, and precision gemstone setting for luxury houses.",
    image: "/images/jewellery-design-cad.jpg",
    href: "/courses",
  },
  {
    code: "04 · Field Study",
    title: "Ratnapura Mine-to-Market Expeditions",
    desc: "Supervised field study in Sri Lanka's alluvial gem deposits, rough parcel grading, and international export standards.",
    image: "/images/course-field-mining.jpg",
    href: "/academic",
  },
];

const REFERENCE_COLLECTION = [
  {
    name: "Royal Blue Sapphire",
    classification: "Natural Corundum · Ratnapura",
    note: "Studied for velvety colour zoning, rutile silk inclusions, and unheated vs. heat-treated diagnostic features.",
    image: "/images/gem-blue-sapphire.jpg",
  },
  {
    name: "Padparadscha Sapphire",
    classification: "Pink-Orange Corundum · Ceylon",
    note: "Examined for delicate lotus pink-orange saturation, colour stability tests, and international lab grading criteria.",
    image: "/images/gem-padparadscha.jpg",
  },
  {
    name: "Natural Ceylon Ruby",
    classification: "Chromium Corundum · Highland",
    note: "Analysed under UV fluorescence, inclusion photomicrography, and trace-element origin determination.",
    image: "/images/gem-ruby.jpg",
  },
  {
    name: "Ceylon Star Sapphire",
    classification: "Asteriated Corundum",
    note: "Used in lapidary classes to master cabochon dome orientation over intersecting rutile needle networks.",
    image: "/images/gem-star-sapphire.jpg",
  },
  {
    name: "Cat's Eye Chrysoberyl",
    classification: "Chatoyant Cymophane",
    note: "Evaluated for sharp milk-and-honey chatoyancy, crystal symmetry, and precision cabochon cutting.",
    image: "/images/gem-cats-eye.jpg",
  },
  {
    name: "Natural Alexandrite",
    classification: "Colour-Change Chrysoberyl",
    note: "Tested across daylight and incandescent spectra to quantify pleochroism and physiological colour shift.",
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
    <div className="bg-[#F5F7FA]">
      {/* =====================================================================
          1. HERO — Clean Uniform Light Surface + Full GDI Emblem + Lab Stage
         ===================================================================== */}
      <section className="border-b border-ash-mid/70 bg-gradient-to-b from-white via-[#F7F8FB] to-[#F1F3F7] py-12 sm:py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:gap-10 lg:px-12">
          {/* Left Column: Full Original GDI Logo + Headline + CTAs + Uniform Light Stat Cards */}
          <div className="space-y-6 lg:col-span-6">
            {/* Uniform Light Showcase Card with Full Original GDI Emblem */}
            <div className="inline-flex flex-wrap items-center gap-4 rounded-2xl border border-ash-mid/80 bg-white p-3.5 pr-5 shadow-sm">
              <img
                src="/images/gdi-logo.png"
                alt="GDI — International Academy of Gem and Jewellery"
                className="h-24 w-auto object-contain sm:h-28"
              />
              <div className="space-y-1 border-l border-ash-mid/70 pl-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-50 px-3 py-0.5 font-display text-[11px] font-bold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  2026 Intake Open
                </span>
                <p className="font-display text-sm font-bold text-nearblack">
                  Sri Lanka&apos;s Premier Gem &amp; Jewellery Institute
                </p>
                <p className="font-body text-xs text-steel">
                  Colombo &amp; Ratnapura · TVEC / NVQ Level 3–5 Accredited
                </p>
              </div>
            </div>

            <h1 className="font-display text-[34px] font-extrabold leading-[1.12] tracking-[-0.025em] text-nearblack sm:text-[46px] xl:text-[52px]">
              World-Class Education in Gemmology, Lapidary &amp; Fine Jewellery
            </h1>

            <p className="max-w-xl font-body text-[16px] leading-[1.72] text-steel sm:text-[17px]">
              Train directly at the source of natural Ceylon sapphires. Master{" "}
              <strong className="font-semibold text-nearblack">
                laboratory microscopy, precision stone faceting, and 3D
                jewellery CAD
              </strong>{" "}
              under senior gemmologists with internationally recognized diplomas.
            </p>

            {/* Primary & Secondary Highlighted 3D Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link href="/register" className="btn-gem-red">
                <Sparkles className="h-4 w-4" />
                <span>Register Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/courses" className="btn-gem-blue">
                <GraduationCap className="h-4 w-4" />
                <span>Explore Courses</span>
              </Link>
            </div>

            {/* 3 IDENTICAL UNIFORM LIGHT METRIC CARDS (No multi-colored / dark boxes!) */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { value: "NVQ 3–5", label: "Accredited Pathways" },
                { value: "100% Lab", label: "Real Gem Specimens" },
                { value: "6 Tracks", label: "Campus · Field · Online" },
              ].map((stat) => (
                <div
                  key={stat.value}
                  className="rounded-xl border border-ash-mid/80 bg-white px-4 py-3.5 shadow-sm"
                >
                  <p className="font-display text-lg font-extrabold text-nearblack">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 font-body text-xs font-medium text-steel">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Clean White-Framed Bento Visual Showcase */}
          <div className="space-y-4 lg:col-span-6">
            <div className="group overflow-hidden rounded-3xl border border-ash-mid/80 bg-white p-2.5 shadow-card">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                <img
                  src="/images/hero-students-lab.jpg"
                  alt="Students examining natural gemstones under microscopes in the GDI laboratory"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/80 bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold text-nearblack shadow-sm backdrop-blur">
                  <Microscope className="h-3.5 w-3.5 text-sapphire" />
                  <span>Practical Gemmology Laboratory · Colombo</span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 rounded-xl border border-white/80 bg-white/95 p-3.5 shadow-md backdrop-blur">
                  <div>
                    <p className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-sapphire">
                      Hands-On Bench Training
                    </p>
                    <p className="mt-0.5 font-display text-sm font-bold text-nearblack sm:text-base">
                      Microscopy, Origin Grading &amp; Spectroscopy
                    </p>
                  </div>
                  <Link
                    href="/courses"
                    className="hidden shrink-0 rounded-lg border border-ash-mid bg-[#F5F7FA] px-3.5 py-2 font-display text-xs font-bold text-nearblack transition hover:bg-sapphire hover:text-white sm:inline-flex"
                  >
                    View Labs →
                  </Link>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3.5">
              {[
                {
                  img: "/images/gem-cutting-lapidary.jpg",
                  tag: "Lapidary",
                  title: "Sapphire Cutting",
                },
                {
                  img: "/images/jewellery-design-cad.jpg",
                  tag: "CAD & Craft",
                  title: "Jewellery Design",
                },
                {
                  img: "/images/course-field-mining.jpg",
                  tag: "Field Study",
                  title: "Ratnapura Mines",
                },
              ].map((card) => (
                <Link
                  key={card.title}
                  href="/courses"
                  className="group overflow-hidden rounded-2xl border border-ash-mid/80 bg-white p-1.5 shadow-sm transition hover:-translate-y-1 hover:border-sapphire/40"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                    <img
                      src={card.img}
                      alt={card.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="px-2 pt-2 pb-1">
                    <span className="block font-display text-[10px] font-bold uppercase tracking-wider text-sapphire">
                      {card.tag}
                    </span>
                    <span className="block truncate font-display text-xs font-bold text-nearblack sm:text-[13px]">
                      {card.title}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. UNIFORM LIGHT INSTITUTIONAL CREDENTIALS STRIP
         ===================================================================== */}
      <section className="border-b border-ash-mid/70 bg-[#F5F7FA] py-10">
        <div className="mx-auto grid max-w-7xl gap-5 px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-12">
          {[
            {
              icon: ShieldCheck,
              title: "Government & NVQ Aligned",
              desc: "Structured under TVEC & NGJA national competency standards",
            },
            {
              icon: Microscope,
              title: "Research-Grade Instruments",
              desc: "Binocular microscopes, refractometers, polariscopes & FTIR",
            },
            {
              icon: Globe2,
              title: "International Standards",
              desc: "Curriculum aligned with Swiss, European & Asian gem hubs",
            },
            {
              icon: Award,
              title: "Global Career Placement",
              desc: "Direct pathways to gem labs, auction houses & export desks",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-ash-mid/80 bg-white p-5 shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1F4F9] text-sapphire">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-nearblack">
                    {item.title}
                  </h2>
                  <p className="mt-1 font-body text-xs leading-relaxed text-steel">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          2B. THREE GDI DIGITAL PLATFORMS — Unified Under GDI International Group
         ===================================================================== */}
      <section className="border-b border-ash-mid/70 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
          <SectionHeader
            align="center"
            eyebrow="GDI Digital Ecosystem"
            title="Three Interconnected Gem & Jewellery Platforms"
            description="Powered by a unified cloud architecture connecting accredited gemmology education, B2B/B2C laboratory & trade services, and certified natural Ceylon gemstones."
          />

          <div className="grid gap-7 lg:grid-cols-3">
            {[
              {
                badge: "Platform 01 · Live",
                title: "GDI Academy",
                subtitle: "Accredited Gemmology, Lapidary & Jewellery CAD",
                desc: "NVQ Level 3–5 pathways, 20-Day intensive bench labs, online cohorts, student QR attendance passes, and the GDI Digital Gemological Library.",
                image: "/images/hero-students-lab.jpg",
                href: "/courses",
                cta: "Explore Academy Courses",
                primary: true,
              },
              {
                badge: "Platform 02 · Trade & Lab",
                title: "GDI Service Hub",
                subtitle: "Gem Testing, Rough Valuation & Global Export",
                desc: "Independent gemmological identification, custom sapphire faceting, 3D jewellery manufacturing, NGJA export documentation, and trade delegations.",
                image: "/images/global-gem-trade.jpg",
                href: "/international-market",
                cta: "Explore Trade & Services",
                primary: false,
              },
              {
                badge: "Platform 03 · Certified Gems",
                title: "GDI Online Shop",
                subtitle: "360° Verified Natural Ceylon Gemstones & Jewellery",
                desc: "Ethically sourced unheated sapphires, padparadscha, chrysoberyl, and bespoke fine jewellery accompanied by laboratory origin reports.",
                image: "/images/hero-gems.jpg",
                href: "/library",
                cta: "View Reference Vault",
                primary: false,
              },
            ].map((platform) => (
              <article
                key={platform.title}
                className="gem-card gem-card-interactive group flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={platform.image}
                    alt={platform.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full border border-white/85 bg-white/95 px-3 py-1 font-display text-[10.5px] font-bold uppercase tracking-wider text-sapphire-deep shadow-sm">
                    {platform.badge}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div className="space-y-2">
                    <p className="font-body text-xs font-semibold uppercase tracking-wider text-cherry">
                      {platform.subtitle}
                    </p>
                    <h3 className="font-display text-xl font-bold text-nearblack">
                      {platform.title}
                    </h3>
                    <p className="font-body text-sm leading-relaxed text-steel">
                      {platform.desc}
                    </p>
                  </div>

                  <div className="pt-6">
                    <Link
                      href={platform.href}
                      className={
                        platform.primary
                          ? "btn-gem-blue w-full !py-3 !text-xs"
                          : "btn-ghost w-full !py-3 !text-xs"
                      }
                    >
                      <span>{platform.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. FOUR CORE ACADEMIC SCHOOLS (Uniform Light Surface)
         ===================================================================== */}
      <section className="border-b border-ash-mid/70 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
          <SectionHeader
            eyebrow="Academic Schools & Studios"
            title="Four Specialized Faculties Under One International Roof"
            description="Every GDI student trains directly with natural gemstone parcels, modern optical instruments, precision faceting machines, and 3D CAD workstations."
            action={
              <Link href="/academic" className="btn-ghost">
                <span>Academic &amp; NVQ</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ACADEMIC_DEPARTMENTS.map((dept) => (
              <Link
                key={dept.title}
                href={dept.href}
                className="gem-card gem-card-interactive group flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={dept.image}
                    alt={dept.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3.5 rounded-md border border-white/80 bg-white/95 px-2.5 py-1 font-display text-[10.5px] font-bold uppercase tracking-wider text-sapphire-deep shadow-sm">
                    {dept.code}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-[17px] font-bold leading-snug tracking-[-0.01em] text-nearblack group-hover:text-sapphire">
                      {dept.title}
                    </h3>
                    <p className="mt-2 font-body text-[13.5px] leading-relaxed text-steel">
                      {dept.desc}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-display text-xs font-bold text-sapphire group-hover:text-cherry">
                    <span>Explore Faculty</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. COURSES & DIPLOMAS (Exact 6 Course Categories · No Prices)
         ===================================================================== */}
      <section className="border-b border-ash-mid/70 bg-[#F5F7FA] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-10 px-6 lg:px-12">
          <SectionHeader
            eyebrow="Courses & Study Formats"
            title="Structured Study Tracks for Beginners & Professionals"
            description="Choose from Online Courses, 20-Day Courses, Full-Time Courses, Weekend Courses, Residential (Boarding) Courses, or Individual / VIP 1-on-1 Courses."
            action={
              <Link href="/courses" className="btn-gem-blue">
                <span>View All Courses</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />

          <CourseExplorer courses={courses} />
        </div>
      </section>

      {/* =====================================================================
          5. DIPLOMA GRADUATION, FULL LOGO SEAL & DIGITAL CAMPUS (Uniform Light)
         ===================================================================== */}
      <section className="border-b border-ash-mid/70 bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-ash-mid/80 bg-[#F5F7FA] p-3 shadow-card">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <img
                  src="/images/graduation-diploma.jpg"
                  alt="GDI Academy graduates holding accredited gemmology diplomas"
                  className="h-full w-full object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center gap-4 rounded-2xl border border-white/90 bg-white/95 p-3.5 shadow-lg backdrop-blur">
                  <img
                    src="/images/gdi-logo.png"
                    alt="GDI Official Seal"
                    className="h-16 w-auto shrink-0 object-contain"
                  />
                  <div>
                    <p className="font-display text-[11px] font-bold uppercase tracking-wider text-cherry">
                      Official GDI Credential
                    </p>
                    <p className="mt-0.5 font-display text-sm font-bold text-nearblack">
                      Recognized by international gem laboratories, export desks
                      &amp; luxury jewellers
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <SectionHeader
              eyebrow="Modern Campus & Digital Ecosystem"
              title="From Practical Bench Mastery to Your Verified QR Student ID"
              description="Every admitted student receives supervised laboratory bench hours paired with GDI's digital student credential and online library."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: Award,
                  title: "NVQ Level 3–5 Progression",
                  desc: "Competency-based progression from foundation identification to advanced origin grading.",
                },
                {
                  icon: QrCode,
                  title: "Verified QR Student Pass",
                  desc: "Instant digital classroom check-in, bench allocation, and verified student status.",
                },
                {
                  icon: BookOpen,
                  title: "Online Library Access",
                  desc: "24/7 access to inclusion atlases, spectroscopy monographs, and recorded masterclasses.",
                },
                {
                  icon: Briefcase,
                  title: "Global Jobs Desk",
                  desc: "Direct introductions to partner laboratories, trading houses, and CAD studios.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-ash-mid/80 bg-[#F7F8FB] p-5 shadow-sm"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-sapphire shadow-sm">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 font-display text-[15px] font-bold text-nearblack">
                      {item.title}
                    </h3>
                    <p className="mt-1 font-body text-xs leading-relaxed text-steel">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. NATURAL CEYLON GEMSTONE TEACHING COLLECTION (Uniform Light)
         ===================================================================== */}
      <section className="border-b border-ash-mid/70 bg-[#F5F7FA] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
          <SectionHeader
            align="center"
            eyebrow="Laboratory Reference Specimens"
            title="Natural Ceylon Gemstones Examined in Our Classrooms"
            description="Students gain hands-on diagnostic experience on Sri Lanka's celebrated corundum and chrysoberyl varieties."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {REFERENCE_COLLECTION.map((gem) => (
              <article
                key={gem.name}
                className="gem-card gem-card-interactive group overflow-hidden"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-white p-3">
                  <img
                    src={gem.image}
                    alt={gem.name}
                    className="h-full w-full rounded-xl object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-6 top-6 rounded-md border border-white/80 bg-white/95 px-2.5 py-1 font-display text-[10.5px] font-bold text-sapphire-deep shadow-sm">
                    {gem.classification}
                  </span>
                </div>
                <div className="border-t border-ash-mid/60 bg-white p-6">
                  <h3 className="font-display text-lg font-bold tracking-[-0.01em] text-nearblack">
                    {gem.name}
                  </h3>
                  <p className="mt-2 font-body text-[13.5px] leading-relaxed text-steel">
                    {gem.note}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. JOBS, INTERNATIONAL MARKET, GOVERNMENT, FUTURE & ONLINE LIBRARY
         ===================================================================== */}
      <section className="border-b border-ash-mid/70 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
          <SectionHeader
            eyebrow="Industry, Policy & Global Outlook"
            title="Explore Every Pillar of the GDI Academy Ecosystem"
            description="Direct access to global gemmology jobs, international market insights, government industry guidance, and future outlook."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                href: "/jobs",
                icon: Briefcase,
                image: "/images/hero-students-lab.jpg",
                title: "Jobs",
                desc: "Open gemmologist, rough valuer, and jewellery CAD roles across Geneva, Hong Kong, Bangkok, Dubai, and Colombo.",
                cta: "Explore Jobs →",
              },
              {
                href: "/international-market",
                icon: Globe2,
                image: "/images/global-gem-trade.jpg",
                title: "International Market",
                desc:
                  events.length > 0
                    ? `${events.length} upcoming international trade delegations including ${events[0].title}.`
                    : "Global gem trading corridors, export procedures, and international buyer insights.",
                cta: "Explore Market →",
              },
              {
                href: "/government",
                icon: Landmark,
                image: "/images/course-field-mining.jpg",
                title: "Government",
                desc: "National Gem & Jewellery Authority (NGJA), TVEC NVQ framework, and Sri Lankan regulatory standards.",
                cta: "View Government Info →",
              },
              {
                href: "/future",
                icon: TrendingUp,
                image: "/images/gem-spectroscopy-tech.jpg",
                title: "Future",
                desc: "Outlook on the Sri Lankan and global gem industry, spectroscopy innovation, and 360° digital provenance.",
                cta: "Read Future Outlook →",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="gem-card gem-card-interactive group flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <img
                        src={card.image}
                        alt={card.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute bottom-3 left-3.5 flex h-9 w-9 items-center justify-center rounded-lg border border-white/80 bg-white/95 text-sapphire shadow">
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                    <div className="p-5 pb-3">
                      <h3 className="font-display text-lg font-bold text-nearblack group-hover:text-sapphire">
                        {card.title}
                      </h3>
                      <p className="mt-2 font-body text-[13.5px] leading-relaxed text-steel">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <span className="inline-block font-display text-xs font-bold text-sapphire group-hover:text-cherry">
                      {card.cta}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {libraryItems.length > 0 ? (
            <div className="space-y-6 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-xl font-bold text-nearblack">
                  Online Library Highlights
                </h3>
                <Link
                  href="/library"
                  className="btn-ghost !py-2.5 !px-5 !text-xs"
                >
                  Open Online Library →
                </Link>
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                {libraryItems.slice(0, 2).map((item) => (
                  <LibraryItem key={item.id} item={item} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* =====================================================================
          8. LIVE FEEDBACK WALL (Uniform Light Surface)
         ===================================================================== */}
      <section className="border-b border-ash-mid/70 bg-[#F5F7FA] py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <FeedbackWall initialPosts={feedbackPosts} platformOrigin="academy" />
        </div>
      </section>

      {/* =====================================================================
          8B. ABOUT GDI INTERNATIONAL GROUP TEASER (Uniform Light Surface)
         ===================================================================== */}
      <section className="border-b border-ash-mid/70 bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:px-12">
          <div className="space-y-5 lg:col-span-6">
            <Badge tone="sapphire">About GDI International Group</Badge>
            <h2 className="font-display text-2xl font-bold leading-tight text-nearblack sm:text-4xl">
              2,500 Years of Ceylon Gem Heritage Meets Modern Laboratory Science
            </h2>
            <p className="font-body text-base leading-relaxed text-steel">
              Rooted in Sri Lanka&apos;s world-renowned sapphire corridors of
              Colombo and Ratnapura,{" "}
              <strong className="font-semibold text-nearblack">
                GDI — International Academy of Gem and Jewellery
              </strong>{" "}
              bridges traditional mine-to-market wisdom with accredited NVQ
              competency standards, advanced spectroscopy, and global export
              entrepreneurship.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link href="/academic" className="btn-gem-blue">
                <span>About Academic Standards</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/government" className="btn-ghost">
                <span>NGJA &amp; NVQ Alignment</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <img
              src="/images/academy-lab.jpg"
              alt="GDI Gemmological Laboratory"
              className="aspect-[4/3] w-full rounded-2xl border border-ash-mid/80 bg-white p-1.5 object-cover shadow-card"
            />
            <img
              src="/images/gem-cutting-lapidary.jpg"
              alt="Precision Sapphire Cutting Studio"
              className="aspect-[4/3] w-full rounded-2xl border border-ash-mid/80 bg-white p-1.5 object-cover shadow-card"
            />
          </div>
        </div>
      </section>

      {/* =====================================================================
          9. ADMISSIONS CALL TO ACTION — Clean Uniform Light Card + Full GDI Logo
         ===================================================================== */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6 lg:px-12">
          <div className="gem-card overflow-hidden p-8 sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="flex justify-center lg:col-span-4">
                <img
                  src="/images/gdi-logo.png"
                  alt="GDI — International Academy of Gem and Jewellery"
                  className="h-48 w-auto object-contain sm:h-52"
                />
              </div>

              <div className="space-y-4 text-center lg:col-span-8 lg:text-left">
                <Badge tone="sapphire">Admissions Open · 2026–2027</Badge>
                <h2 className="font-display text-2xl font-extrabold leading-tight tracking-[-0.02em] text-nearblack sm:text-[34px]">
                  Begin Your Academic Journey at GDI International Academy
                </h2>
                <p className="font-body text-[15.5px] leading-relaxed text-steel">
                  Register online to connect with our admissions faculty,
                  receive your official{" "}
                  <strong className="font-semibold text-nearblack">
                    GDI Student ID &amp; QR Attendance Pass
                  </strong>
                  , and unlock foundation gemmology study materials.
                </p>

                <div className="flex flex-wrap justify-center gap-4 pt-2 lg:justify-start">
                  <Link href="/register" className="btn-gem-red">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Register Student Account</span>
                  </Link>
                  <Link href="/courses" className="btn-gem-blue">
                    <span>Explore All Courses</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
