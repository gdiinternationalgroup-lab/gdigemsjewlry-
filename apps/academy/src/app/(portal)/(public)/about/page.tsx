import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Gem,
  Globe2,
  GraduationCap,
  Microscope,
  Sparkles,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About GDI | International Academy of Gem & Jewellery",
  description:
    "Discover GDI’s Sri Lankan gem heritage, educational vision, academic departments and leadership community.",
};

const departments = [
  {
    number: "01",
    title: "Gemmological Science",
    copy: "Hands-on gemstone identification, microscopy, testing methods and laboratory practice.",
    image: "/images/academy-lab.jpg",
  },
  {
    number: "02",
    title: "Precision Lapidary",
    copy: "Crystal orientation, cutting, faceting and polishing, guided by optical principles.",
    image: "/images/gem-cutting-lapidary.jpg",
  },
  {
    number: "03",
    title: "Jewellery Arts & Design",
    copy: "A bridge between gem knowledge, jewellery craft and contemporary 3D design.",
    image: "/images/jewellery-design-cad.jpg",
  },
  {
    number: "04",
    title: "Field Study & Trade",
    copy: "Explore Sri Lanka’s gem heritage, mine-to-market knowledge and responsible trade.",
    image: "/images/course-field-mining.jpg",
  },
];

const people = [
  {
    id: "lecturers",
    eyebrow: "Teaching & Mentorship",
    title: "Lecturers & Gemmologists",
    copy: "GDI’s learning experience brings theory together with practical work: observing inclusions, testing gemstones, cutting rough and understanding jewellery design. The Academy’s faculty section is designed to introduce the specialists who guide each pathway.",
    image: "/images/hero-students-lab.jpg",
    imageAlt: "Gem education in a practical laboratory setting",
    icon: GraduationCap,
    reverse: false,
  },
  {
    id: "directors",
    eyebrow: "Institutional Leadership",
    title: "Directors & Academic Leadership",
    copy: "The leadership area is reserved for GDI’s verified directors and academic leads, with space for their official responsibilities, biographies and messages to learners and international partners.",
    image: "/images/global-gem-trade.jpg",
    imageAlt: "Sri Lankan gems connecting with the international trade community",
    icon: Globe2,
    reverse: true,
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#F4F5F7] text-[#252A34]">
      <section className="relative isolate overflow-hidden border-b border-[#D9DDE4] bg-gradient-to-br from-white via-[#F4F5F7] to-[#E6EBF1]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 top-1/2 -z-10 -translate-y-1/2 select-none text-[14rem] opacity-[0.075] grayscale sm:right-8 sm:text-[19rem] lg:right-[8%] lg:text-[25rem]"
        >
          🇱🇰
        </span>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-12 lg:px-12 lg:py-28">
          <div className="lg:col-span-8">
            <p className="font-display text-xs font-extrabold uppercase tracking-[0.24em] text-[#1A6FD4]">
              Our story · Sri Lanka
            </p>
            <h1 className="mt-4 max-w-4xl font-display text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-[#252A34] sm:text-6xl lg:text-7xl">
              A gem education shaped by the island that treasures gems.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#565F6E] sm:text-lg">
              Founded in Sri Lanka — the gem capital of the world — GDI offers
              internationally recognized qualifications from NVQ level through
              to Masters pathway. Our work brings education, gemmological
              practice and Sri Lanka’s gem heritage together.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#founder" className="btn-gem-blue !px-6 !py-3">
                Discover our story
              </Link>
              <Link href="/academy" className="btn-ghost !px-6 !py-3">
                Explore the Academy <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="relative lg:col-span-4">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-white/80 to-[#DDE7F0]/40 blur-2xl" />
            <div className="relative rounded-[1.75rem] border border-white/80 bg-white/65 p-6 shadow-[0_24px_64px_-32px_rgba(37,42,52,0.3)] backdrop-blur-sm sm:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F1FB] text-[#145CA6]">
                <Gem className="h-6 w-6" />
              </div>
              <p className="mt-6 font-display text-2xl font-bold leading-snug tracking-tight text-[#252A34]">
                Knowledge from the source. Standards for the world.
              </p>
              <p className="mt-3 text-sm leading-6 text-[#565F6E]">
                Built around gem science, skilled practice and pathways that
                connect learners with the wider gem and jewellery community.
              </p>
              <div className="mt-6 h-px bg-gradient-to-r from-[#1A6FD4]/50 via-[#D6DEE8] to-transparent" />
              <div className="mt-5 flex items-center gap-3 text-sm font-semibold text-[#424B59]">
                <Award className="h-4 w-4 text-[#1A6FD4]" />
                Learning · Laboratory · Heritage
              </div>
            </div>
          </div>
        </div>
        <nav aria-label="About page sections" className="border-t border-[#D9DDE4]/80 bg-white/60">
          <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-5 py-4 text-xs font-bold text-[#565F6E] sm:px-8 lg:px-12">
            {[
              ["Founder", "#founder"],
              ["Lecturers", "#lecturers"],
              ["Directors", "#directors"],
              ["Departments", "#departments"],
            ].map(([label, href]) => (
              <a key={href} href={href} className="shrink-0 transition hover:text-[#145CA6]">
                {label}
              </a>
            ))}
          </div>
        </nav>
      </section>

      <section id="founder" className="scroll-mt-24 bg-white py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-[#E9EDF2] lg:col-span-6">
            <img
              src="/images/graduation-diploma.jpg"
              alt="Gemmology education and qualification pathways at GDI"
              className="aspect-[4/3] h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#252A34]/55 via-transparent to-transparent" />
            <p className="absolute bottom-5 left-5 right-5 font-display text-sm font-semibold text-white sm:text-base">
              Sri Lankan gem heritage, carried forward through education.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#1A6FD4]">
              <Sparkles className="h-4 w-4" /> Founding vision
            </div>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#252A34] sm:text-4xl">
              The Founder
            </h2>
            <p className="mt-5 text-base leading-8 text-[#565F6E]">
              GDI’s story begins in Sri Lanka, where generations of gem
              knowledge meet a modern, international approach to education.
              The founding vision is to make gem and jewellery learning
              meaningful, practical and connected to opportunity.
            </p>
            <p className="mt-4 text-base leading-8 text-[#565F6E]">
              This section is intentionally prepared for the founder’s approved
              portrait, name and first-person message so the published profile
              reflects GDI accurately.
            </p>
          </div>
        </div>
      </section>

      {people.map((person) => {
        const Icon = person.icon;
        return (
          <section
            key={person.id}
            id={person.id}
            className={`scroll-mt-24 py-16 sm:py-24 ${person.reverse ? "bg-[#EDF0F4]" : "bg-[#F7F8FA]"}`}
          >
            <div className={`mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12 ${person.reverse ? "" : ""}`}>
              <div className={`overflow-hidden rounded-[1.75rem] bg-white shadow-[0_18px_48px_-30px_rgba(37,42,52,0.38)] lg:col-span-6 ${person.reverse ? "lg:order-2" : ""}`}>
                <img src={person.image} alt={person.imageAlt} className="aspect-[4/3] h-full w-full object-cover" />
              </div>
              <div className={`lg:col-span-6 ${person.reverse ? "lg:order-1" : ""}`}>
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#1A6FD4]">
                  <Icon className="h-4 w-4" /> {person.eyebrow}
                </div>
                <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#252A34] sm:text-4xl">
                  {person.title}
                </h2>
                <p className="mt-5 text-base leading-8 text-[#565F6E]">{person.copy}</p>
                <div className="mt-6 rounded-xl border border-[#DCE1E8] bg-white/75 px-4 py-3 text-sm leading-6 text-[#565F6E]">
                  Official names, portraits and individual biographies will be
                  added here once GDI-approved materials are supplied.
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <section id="departments" className="scroll-mt-24 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F1FB] text-[#145CA6]">
              <Microscope className="h-6 w-6" />
            </div>
            <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#1A6FD4]">
              Departments & teaching teams
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.04em] text-[#252A34] sm:text-5xl">
              Specialist learning, connected under one roof.
            </h2>
            <p className="mt-4 text-base leading-7 text-[#565F6E]">
              Explore the learning areas represented across the Academy and meet
              the people behind each one as official profiles are added.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {departments.map((department) => (
              <article key={department.number} className="group overflow-hidden rounded-2xl border border-[#DDE1E7] bg-[#F7F8FA] transition duration-300 hover:-translate-y-1 hover:border-[#9EBFE0] hover:shadow-[0_18px_42px_-26px_rgba(20,92,166,0.32)]">
                <div className="overflow-hidden">
                  <img src={department.image} alt={department.title} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#1A6FD4]">{department.number} · GDI Academy</p>
                  <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[#252A34]">{department.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#565F6E]">{department.copy}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/academic" className="btn-ghost !px-6 !py-3">
              View Academy pathways <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#E8EBF0] py-14">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 px-5 sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <div>
            <p className="font-display text-xl font-bold text-[#252A34]">Continue exploring GDI</p>
            <p className="mt-1 text-sm text-[#565F6E]">Choose a pathway into learning, gem services or the online collection.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/academy" className="btn-gem-blue !px-5 !py-3">Academy</Link>
            <Link href="/service-hub" className="btn-ghost !px-5 !py-3">Service Hub</Link>
            <Link href="/shop" className="btn-ghost !px-5 !py-3">Gem Shop</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
