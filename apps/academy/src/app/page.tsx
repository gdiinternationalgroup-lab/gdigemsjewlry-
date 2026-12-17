"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import { AdmissionsLink } from "@/components/AdmissionsLink";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Academy", href: "/academy" },
  { label: "Service Hub Preview", href: "/service-hub" },
  { label: "Shop Preview", href: "/shop" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
];

const PLATFORM_CARDS = [
  {
    icon: "🎓",
    tag: "Platform 01 · Academy",
    title: "GDI International Academy",
    description:
      "Explore the Academy and gem and jewellery learning information.",
    cta: "Explore Academy →",
    href: "/academy",
  },
  {
    icon: "💎",
    tag: "Platform 02 · Preview only",
    title: "Gem & Jewellery Service Hub",
    description:
      "Information preview only. Service requests, bookings, quotations, payments, and tracking are not available.",
    cta: "View Preview →",
    href: "/service-hub",
  },
  {
    icon: "🛍️",
    tag: "Platform 03 · Preview only",
    title: "Online Gem Shop",
    description:
      "Concept preview only. No products are listed for sale, and purchase or inquiry workflows are unavailable.",
    cta: "View Preview →",
    href: "/shop",
  },
];

const FOCUS_AREAS = [
  "Academy learning",
  "Sri Lankan gem heritage",
  "Service Hub preview only",
  "Shop preview only",
];

const GEM_IMAGES = [
  "/images/gem-blue-sapphire.jpg",
  "/images/gem-star-sapphire.jpg",
  "/images/gem-cats-eye.jpg",
  "/images/gem-padparadscha.jpg",
];

export default function EntranceHomePage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, profile } = useSupabaseAuth();

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-[#161922]">
      {/* ━━━ 1. STICKY LIGHT-ASH GLASS NAV ━━━ */}
      <header
        className="sticky top-0 z-50 border-b border-[#D4D9E2]/80 bg-[#F4F5F7]/95 shadow-[0_8px_26px_-18px_rgba(37,42,52,0.35)] ice-glow-bottom backdrop-blur-xl transition-all"
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          {/* Left: GDI Logo (height 48px) */}
          <Link href="/" className="flex items-center gap-3.5 shrink-0 group">
            <img
              src="/logo.png"
              alt="GDI — International Academy of Gem and Jewellery"
              className="h-12 w-auto object-contain drop-shadow-[0_2px_10px_rgba(91,184,255,0.4)] transition-transform duration-300 group-hover:scale-105"
            />
            <div className="hidden sm:block leading-tight">
              <span className="block font-display text-[10px] font-semibold uppercase tracking-[0.24em] text-[#145CA6]">
                International Academy of
              </span>
              <span className="block font-display text-sm lg:text-[15px] font-bold tracking-[0.12em] text-[#252A34]">
                GEM &amp; JEWELLERY
              </span>
            </div>
          </Link>

          {/* Center: Navigation Links */}
          <nav
            aria-label="Main Entrance Navigation"
            className="hidden lg:flex items-center gap-7 xl:gap-9"
          >
            {NAV_LINKS.map((link) => {
              const isHash = link.href.startsWith("#");
              return isHash ? (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm font-semibold tracking-wide text-[#424B59] transition-colors hover:text-[#145CA6]"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-sm font-semibold tracking-wide text-[#424B59] transition-colors hover:text-[#145CA6]"
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Register Blue Gem Button */}
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/student"
                className="btn-gem-blue !px-5 !py-2.5 !text-xs sm:!text-sm"
              >
                {profile?.full_name || "Student Portal"}
              </Link>
            ) : (
              <AdmissionsLink className="btn-gem-blue !px-6 !py-2.5 !text-xs sm:!text-sm">
                Register
              </AdmissionsLink>
            )}

            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex lg:hidden items-center justify-center rounded-lg border border-[#C9CFD8] bg-white/70 p-2 text-[#424B59] transition hover:bg-[#E8EBF0] hover:text-[#145CA6]"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#D4D9E2] bg-[#F4F5F7]/98 px-6 py-5 space-y-2.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-[#424B59] transition hover:bg-white hover:text-[#145CA6]"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ━━━ 2. HERO (Full-height, centered copy on a soft ash gradient) ━━━ */}
        <section
          className="relative flex min-h-[calc(100vh-80px)] items-center overflow-hidden py-14 sm:py-20"
          style={{
            background:
              "linear-gradient(135deg, #EFF4FA 0%, #FFFFFF 50%, #E7F3FF 100%)",
          }}
        >
          <div className="relative z-10 mx-auto grid min-h-[calc(100vh-80px)] w-full max-w-7xl grid-cols-1 items-center px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
            <div className="hero-copy space-y-6 text-center lg:col-span-8 lg:col-start-3">
              <p className="font-display text-xs sm:text-sm font-bold uppercase tracking-[0.26em] text-[#111318]">
                Learn about Sri Lanka&apos;s Gem Heritage
              </p>

              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl xl:text-[68px] font-black tracking-[-0.01em] text-[#111318] leading-[1.08]">
                Gem &amp; Jewellery Education from Sri Lanka
              </h1>

              <p className="mx-auto max-w-xl font-body text-base sm:text-lg lg:text-[19px] font-normal leading-relaxed text-[#20242B]">
                Explore the Academy and information about Sri Lanka’s gem heritage. The Service Hub and Shop are previews only.
              </p>

              {/* Two Primary CTA Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                <Link
                  href="/academy"
                  className="btn-gem-blue !px-8 !py-4 !text-sm sm:!text-[15px]"
                >
                  Explore Academy
                </Link>
                <Link
                  href="/shop"
                  className="btn-gem-red !px-8 !py-4 !text-sm sm:!text-[15px]"
                >
                  View Shop Preview
                </Link>
              </div>

            </div>

          </div>
        </section>

        {/* ━━━ SRI LANKA TO THE WORLD · INTERNATIONAL GEM MARKETS ━━━ */}
        <section className="relative overflow-hidden border-y border-[#DDE2E8] bg-gradient-to-r from-[#ECEFF3] via-white to-[#E8EDF3] py-12 sm:py-16">
          <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
            <div className="lg:col-span-6">
              <p className="font-display text-xs font-extrabold uppercase tracking-[0.22em] text-[#145CA6]">Sri Lanka to the world</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.04em] text-[#252A34] sm:text-4xl">Ceylon gems. A worldwide story.</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#565F6E] sm:text-base">Explore information about Sri Lanka’s gem heritage and the wider gem trade. The destinations below are drawn from cited public sources; their inclusion does not imply GDI activity or affiliation.</p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-[#424B59]">
                <span className="rounded-full border border-[#D9DEE6] bg-white/80 px-3 py-1.5">Sri Lankan gem heritage</span>
                <span className="rounded-full border border-[#D9DEE6] bg-white/80 px-3 py-1.5">Public market data</span>
                <span className="rounded-full border border-[#D9DEE6] bg-white/80 px-3 py-1.5">No representation implied</span>
              </div>
            </div>
            <div className="lg:col-span-6">
              <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#687281]">Global gem markets in focus</p>
              <div className="flex flex-wrap gap-2">
                {[
                  "United States",
                  "Thailand",
                  "China",
                  "Hong Kong",
                  "India",
                  "Switzerland",
                  "United Arab Emirates",
                  "Singapore",
                  "France",
                  "United Kingdom",
                ].map((country) => (
                  <span key={country} className="rounded-full border border-white bg-white/75 px-3 py-2 text-xs font-bold text-[#424B59] shadow-[0_8px_22px_-18px_rgba(37,42,52,0.45)]">
                    {country}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-[11px] leading-5 text-[#687281]">Ten selected gem destinations, informed by Sri Lanka NGJA 2023 export data and EDB-listed major markets. Market representation does not imply formal affiliation.</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                <a href="https://ngja.gov.lk/wp-content/uploads/2020/07/EXPORT-DATA-2023.pdf" target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-[#145CA6] underline decoration-[#145CA6]/30 underline-offset-2 hover:decoration-[#145CA6]">NGJA export data ↗</a>
                <a href="https://www.srilankabusiness.com/gem-diamond-and-jewellery/main-export-markets.html" target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-[#145CA6] underline decoration-[#145CA6]/30 underline-offset-2 hover:decoration-[#145CA6]">EDB gem markets ↗</a>
              </div>
            </div>
          </div>
        </section>

        {/* ━━━ 3. THREE PLATFORM CARDS (White Background) ━━━ */}
        <section id="platforms" className="bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <p className="font-display text-xs font-bold uppercase tracking-[0.26em] text-[#1A6FD4] mb-3">
                GDI International Group Ecosystem
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0A1428]">
                Our Platforms
              </h2>
              <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-gradient-to-r from-[#0D3E8A] via-[#1A6FD4] to-[#5BB8FF]" />
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              {PLATFORM_CARDS.map((card) => (
                <article
                  key={card.title}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#D2D7E0]/85 bg-white shadow-[0_8px_30px_rgba(10,20,40,0.06)] transition-all duration-300 hover:-translate-y-2 hover:border-[#5BB8FF] hover:shadow-[0_24px_48px_-12px_rgba(26,111,212,0.22),0_0_26px_rgba(91,184,255,0.28)]"
                >
                  {/* Top Blue Gem Gradient Line */}
                  <div
                    className="h-1.5 w-full"
                    style={{
                      background:
                        "linear-gradient(90deg, #0D3E8A 0%, #1A6FD4 50%, #5BB8FF 100%)",
                    }}
                  />

                  <div className="flex flex-1 flex-col p-8 sm:p-9">
                    <div className="mb-6 flex items-center justify-between">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#5BB8FF]/40 bg-gradient-to-br from-[#E8F4FF] via-white to-[#F0F4F8] text-2xl shadow-[0_6px_18px_rgba(26,111,212,0.12)] transition-transform duration-300 group-hover:scale-110"
                      >
                        {card.icon}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5B6472]">
                        {card.tag}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-[22px] font-bold text-[#0A1428] leading-snug mb-3.5">
                      {card.title}
                    </h3>

                    <p className="flex-1 font-body text-sm sm:text-[15px] leading-relaxed text-[#5B6472] mb-8">
                      {card.description}
                    </p>

                    <Link
                      href={card.href}
                      className="inline-flex items-center justify-between rounded-xl border border-[#1A6FD4]/25 bg-[#F4F8FD] px-5 py-3.5 font-display text-sm font-bold text-[#0D3E8A] transition-all duration-300 group-hover:bg-gradient-to-r group-hover:from-[#1A6FD4] group-hover:to-[#0D3E8A] group-hover:text-white group-hover:border-transparent group-hover:shadow-[0_10px_24px_-6px_rgba(26,111,212,0.5)]"
                    >
                      <span>{card.cta.replace(" →", "")}</span>
                      <span className="transition-transform duration-300 group-hover:translate-x-1">
                        →
                      </span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-label="GDI focus areas"
          className="relative overflow-hidden bg-[#252A34] py-12 sm:py-16 ice-glow-top ice-glow-bottom"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(26,111,212,0.38) 0%, rgba(10,20,40,0) 70%)",
            }}
          />
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:divide-x lg:divide-white/10">
              {FOCUS_AREAS.map((area) => (
                <div key={area} className="px-3 text-center sm:px-4">
                  <p className="font-display text-base font-bold text-white sm:text-xl">
                    {area}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#F0F4F8] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="mb-3 font-display text-xs font-bold uppercase tracking-[0.26em] text-[#1A6FD4]">
                Illustrative imagery
              </p>
              <h2 className="font-display text-3xl font-bold text-[#0A1428] sm:text-4xl lg:text-[42px]">
                A glimpse of Sri Lanka&apos;s gem heritage
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#5B6472] sm:text-base">
                Images are for visual context only. They are not product listings and do not confirm origin, certification, stock, or availability.
              </p>
              <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-gradient-to-r from-[#0D3E8A] via-[#1A6FD4] to-[#5BB8FF]" />
            </div>

            <div className="grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-4">
              {GEM_IMAGES.map((image, index) => (
                <div
                  key={image}
                  className="overflow-hidden rounded-2xl border border-[#D2D7E0] bg-white p-3 shadow-[0_6px_22px_rgba(10,20,40,0.06)]"
                >
                  <img
                    src={image}
                    alt={`Illustrative gemstone image ${index + 1}`}
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ━━━ 6. ABOUT TEASER (White Background, Split: Image Left, Text Right) ━━━ */}
        <section id="about" className="bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
              {/* Image Left */}
              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border border-[#D2D7E0] bg-[#F0F4F8] p-3 shadow-[0_20px_50px_-14px_rgba(10,20,40,0.14)]">
                  <img
                    src="/images/academy-lab.jpg"
                    alt="Illustrative gem education image"
                    className="w-full rounded-xl object-cover aspect-[16/11]"
                  />
                </div>
              </div>

              {/* Text Right */}
              <div className="lg:col-span-6 space-y-6">
                <p className="font-display text-xs font-bold uppercase tracking-[0.26em] text-[#1A6FD4]">
                  About GDI
                </p>

                <h2 className="font-display text-3xl sm:text-4xl lg:text-[40px] font-bold leading-[1.18] text-[#0A1428]">
                  Gem &amp; Jewellery Education from Sri Lanka
                </h2>

                <p className="font-body text-base sm:text-lg leading-relaxed text-[#4A5568]">
                  Explore the Academy and information about gem and jewellery learning. Review current course details in the Academy catalogue before making application decisions.
                </p>

                <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E5E8EE] bg-[#F8FAFC] p-4">
                    <p className="font-display text-xs font-bold uppercase tracking-wider text-[#0A1428]">
                      Academy
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5B6472]">
                      Browse the Academy pages for course information currently presented on this site.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E8EE] bg-[#F8FAFC] p-4">
                    <p className="font-display text-xs font-bold uppercase tracking-wider text-[#0A1428]">
                      Service Hub &amp; Shop
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5B6472]">
                      These are informational previews only. Service and purchase workflows are not available.
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <Link href="/about" className="btn-ghost">
                    About GDI →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ━━━ 7. DARK NAVY FOOTER (Ice-Blue Glow Line Top) ━━━ */}
      <footer
        id="contact"
        className="bg-[#252A34] text-slate-100 ice-glow-top pt-16 pb-10"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          {/* Row 1: Logo + Tagline */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border-b border-white/10 pb-10">
            <Link href="/" className="flex items-center gap-4">
              <img
                src="/logo.png"
                alt="GDI International Group Logo"
                className="h-14 w-auto object-contain drop-shadow-[0_2px_10px_rgba(91,184,255,0.35)]"
              />
              <div>
                <span className="block font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#5BB8FF]">
                  GDI International Group
                </span>
                <span className="block font-display text-base sm:text-lg font-bold text-white">
                  International Academy of Gem &amp; Jewellery
                </span>
              </div>
            </Link>
            <p className="font-display text-sm sm:text-base font-semibold tracking-wide text-[#9AD4FF]">
              Empowering Gem Excellence Worldwide
            </p>
          </div>

          {/* Row 2: Academy links, platform previews, and contact */}
          <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-3">
            {/* Column 1: Academy Links */}
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.22em] text-white mb-5">
                Academy
              </h3>
              <ul className="space-y-3 text-sm text-slate-300">
                <li>
                  <Link
                    href="/academy"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    Academy Portal
                  </Link>
                </li>
                <li>
                  <Link
                    href="/courses"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    Course Catalogue
                  </Link>
                </li>
                <li>
                  <Link
                    href="/academic"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    Academic Information
                  </Link>
                </li>
                <li>
                  <Link
                    href="/library"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    Online Gemmological Library
                  </Link>
                </li>
                <li>
                  <Link
                    href="/jobs"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    Global Career Placements
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-5 font-display text-xs font-bold uppercase tracking-[0.22em] text-white">
                Platform Previews
              </h3>
              <ul className="space-y-3 text-sm text-slate-300">
                <li>
                  <Link href="/service-hub" className="transition hover:text-[#5BB8FF]">
                    Service Hub preview
                  </Link>
                </li>
                <li>
                  <Link href="/shop" className="transition hover:text-[#5BB8FF]">
                    Shop preview
                  </Link>
                </li>
                <li>
                  <Link href="/international-market" className="transition hover:text-[#5BB8FF]">
                    International market information
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact */}
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.22em] text-white mb-5">
                Contact
              </h3>
              <ul className="space-y-3 text-sm text-slate-300">
                <li>GDI International Group</li>
                <li>No. 265, Akkaravita, Gampaha, Sri Lanka.</li>
                <li>
                  <a
                    href="mailto:admissions@gdigems.lk"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    admissions@gdigems.lk
                  </a>
                </li>
                <li className="pt-2">
                  <AdmissionsLink className="btn-gem-blue !px-5 !py-2.5 !text-xs">
                    Student Registration →
                  </AdmissionsLink>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="border-t border-white/10 pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© 2026 GDI International Group. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link href="/academy" className="hover:text-white transition">
                Academy
              </Link>
              <Link href="/service-hub" className="hover:text-white transition">
                Service Hub preview
              </Link>
              <Link href="/shop" className="hover:text-white transition">
                Shop preview
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
