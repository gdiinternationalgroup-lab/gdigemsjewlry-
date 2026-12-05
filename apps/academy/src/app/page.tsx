"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Academy", href: "/academy" },
  { label: "Service Hub", href: "/service-hub" },
  { label: "Online Shop", href: "/shop" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
];

const PLATFORM_CARDS = [
  {
    icon: "🎓",
    tag: "Platform 01 · Education",
    title: "GDI International Academy",
    description:
      "World-class gem education. Online, full-time, weekend, residential and VIP courses.",
    cta: "Explore Courses →",
    href: "/academy",
  },
  {
    icon: "💎",
    tag: "Platform 02 · Laboratory & Trade",
    title: "Gem & Jewellery Service Hub",
    description:
      "Certifications, valuations, bulk purchasing, export guidance and international events.",
    cta: "View Services →",
    href: "/service-hub",
  },
  {
    icon: "🛍️",
    tag: "Platform 03 · Immersive Provenance",
    title: "360° Online Gem Shop",
    description:
      "Browse and buy certified Sri Lankan gems in an immersive VR shopping experience.",
    cta: "Shop Now →",
    href: "/shop",
  },
];

const STATS = [
  { number: "500+", label: "Students" },
  { number: "20+", label: "Courses" },
  { number: "15+", label: "Countries" },
  { number: "1000+", label: "Gems Certified" },
];

const SHOWCASE_GEMS = [
  {
    name: "Blue Sapphire",
    origin: "Origin: Sri Lanka",
    variety: "Natural Corundum · Ratnapura",
    image: "/images/gem-blue-sapphire.jpg",
  },
  {
    name: "Star Sapphire",
    origin: "Origin: Sri Lanka",
    variety: "Six-Ray Asteriated Corundum",
    image: "/images/gem-star-sapphire.jpg",
  },
  {
    name: "Cat's Eye Chrysoberyl",
    origin: "Origin: Sri Lanka",
    variety: "Chatoyant Cymophane · Pelmadulla",
    image: "/images/gem-cats-eye.jpg",
  },
  {
    name: "Padparadscha Sapphire",
    origin: "Origin: Sri Lanka",
    variety: "Lotus Pink-Orange Corundum",
    image: "/images/gem-padparadscha.jpg",
  },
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
              <Link
                href="/register"
                className="btn-gem-blue !px-6 !py-2.5 !text-xs sm:!text-sm"
              >
                Register
              </Link>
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
        {/* ━━━ 2. HERO (100vh, Light Ash Gradient, Blue Radial Glow Orb, Floating Sapphire) ━━━ */}
        <section
          className="relative flex min-h-[calc(100vh-80px)] items-center overflow-hidden py-14 sm:py-20"
          style={{
            background:
              "linear-gradient(135deg, #EFF4FA 0%, #FFFFFF 50%, #E7F3FF 100%)",
          }}
        >
          {/* Full-bleed, naturally blended gemstone artwork (no display frame) */}
          <div aria-hidden="true" className="hero-gem-art pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src="/images/hero-natural-gemstones.png"
              alt=""
              className="h-full w-full object-cover object-right"
            />
            <img
              src="/images/hero-global-flags-wave.jpg"
              alt=""
              className="hero-flag-photo absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#F4F5F7]/90 via-[#F4F5F7]/65 to-transparent lg:from-[#F4F5F7]/80 lg:via-[#F4F5F7]/42" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#F4F5F7]/70 via-transparent to-white/20" />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-1/3 h-[520px] w-[520px] rounded-full blur-3xl" style={{ background: "radial-gradient(circle, rgba(26,111,212,0.12) 0%, rgba(255,255,255,0) 72%)" }} />

          <div className="relative z-10 mx-auto grid min-h-[calc(100vh-80px)] w-full max-w-7xl grid-cols-1 items-center px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
            {/* LEFT SIDE */}
            <div className="hero-copy lg:col-span-7 space-y-6">
              <p className="font-display text-xs sm:text-sm font-bold uppercase tracking-[0.26em] text-[#5B6472]">
                Bringing Sri Lankan Gems to the World
              </p>

              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl xl:text-[68px] font-black tracking-[-0.01em] text-[#0A1428] leading-[1.08]">
                Sri Lanka&apos;s Finest{" "}
                <span className="bg-gradient-to-r from-[#0D3E8A] via-[#1A6FD4] to-[#3B9EFF] bg-clip-text text-transparent">
                  Gem Education
                </span>
              </h1>

              <p className="max-w-xl font-body text-base sm:text-lg lg:text-[19px] font-normal leading-relaxed text-[#4A5568]">
                From certification to mastery — connecting Sri Lanka’s gem heritage with learners and gem professionals around the world.
              </p>

              {/* Two Primary CTA Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-3">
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
                  Browse Shop
                </Link>
              </div>

              {/* Subtle Pro Institutional Pillar Bar */}
              <div className="pt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#D2D7E0]/70 text-xs font-medium text-[#5B6472]">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#1A6FD4]" />
                  NVQ Level 3–5 &amp; Masters Pathways
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#5BB8FF]" />
                  Colombo &amp; Ratnapura Laboratories
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#C8102E]" />
                  Certified 360° Provenance
                </span>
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
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#565F6E] sm:text-base">GDI connects Sri Lanka’s gem heritage with international learning, gem services and trade guidance—helping learners and businesses explore opportunities across global gem markets.</p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-[#424B59]">
                <span className="rounded-full border border-[#D9DEE6] bg-white/80 px-3 py-1.5">International learning</span>
                <span className="rounded-full border border-[#D9DEE6] bg-white/80 px-3 py-1.5">Trade &amp; export guidance</span>
                <span className="rounded-full border border-[#D9DEE6] bg-white/80 px-3 py-1.5">Gem expertise worldwide</span>
              </div>
            </div>
            <div className="lg:col-span-6">
              <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#687281]">Global gem markets in focus</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { flag: "🇺🇸", country: "United States" },
                  { flag: "🇹🇭", country: "Thailand" },
                  { flag: "🇨🇳", country: "China" },
                  { flag: "🇭🇰", country: "Hong Kong" },
                  { flag: "🇮🇳", country: "India" },
                  { flag: "🇨🇭", country: "Switzerland" },
                  { flag: "🇦🇪", country: "United Arab Emirates" },
                  { flag: "🇸🇬", country: "Singapore" },
                  { flag: "🇫🇷", country: "France" },
                  { flag: "🇬🇧", country: "United Kingdom" },
                ].map((market) => (
                  <div key={market.country} className="flex min-h-[86px] flex-col items-center justify-center gap-2 rounded-2xl border border-white bg-white/75 px-3 py-3 text-center shadow-[0_8px_22px_-18px_rgba(37,42,52,0.45)]">
                    <span aria-hidden="true" className="text-2xl leading-none">{market.flag}</span>
                    <span className="text-[11px] font-bold leading-tight text-[#424B59]">{market.country}</span>
                  </div>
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

        {/* ━━━ 4. STATS STRIP (Dark Navy Background + Cinzel Gradient Numbers) ━━━ */}
        <section
          aria-label="GDI Global Impact"
          className="relative overflow-hidden bg-[#252A34] py-16 sm:py-20 ice-glow-top ice-glow-bottom"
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
            <div className="grid grid-cols-2 gap-8 lg:grid-cols-4 lg:divide-x lg:divide-white/10">
              {STATS.map((stat) => (
                <div key={stat.label} className="text-center px-4">
                  <p className="font-display text-3xl sm:text-5xl font-black tracking-tight bg-gradient-to-b from-white via-[#9AD4FF] to-[#5BB8FF] bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(91,184,255,0.28)]">
                    {stat.number}
                  </p>
                  <p className="mt-2 font-body text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ━━━ 5. GEM SHOWCASE (Ash Light Background + 4-Column Grid + Lift & Ice-Blue Glow) ━━━ */}
        <section className="bg-[#F0F4F8] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <p className="font-display text-xs font-bold uppercase tracking-[0.26em] text-[#1A6FD4] mb-3">
                Natural Certified Specimens
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0A1428]">
                Sri Lanka&apos;s Finest Gems
              </h2>
              <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-gradient-to-r from-[#0D3E8A] via-[#1A6FD4] to-[#5BB8FF]" />
            </div>

            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {SHOWCASE_GEMS.map((gem) => (
                <Link
                  key={gem.name}
                  href="/shop"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#D2D7E0] bg-white shadow-[0_6px_22px_rgba(10,20,40,0.06)] transition-all duration-300 hover:-translate-y-2.5 hover:border-[#5BB8FF] hover:shadow-[0_20px_44px_-10px_rgba(26,111,212,0.26),0_0_28px_rgba(91,184,255,0.42)]"
                >
                  <div className="aspect-square overflow-hidden bg-[#F8FAFC] p-3">
                    <div className="h-full w-full overflow-hidden rounded-xl">
                      <img
                        src={gem.image}
                        alt={gem.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                      />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between px-5 pb-6 pt-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0A1428] group-hover:text-[#0D3E8A] transition-colors">
                        {gem.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#5B6472]">{gem.variety}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#EEF2F7] pt-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A6FD4]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#5BB8FF]" />
                        {gem.origin}
                      </span>
                      <span className="text-xs font-semibold text-[#5B6472] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#0D3E8A]">
                        360° →
                      </span>
                    </div>
                  </div>
                </Link>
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
                    alt="GDI Gemmological Laboratory and Master Instruction"
                    className="w-full rounded-xl object-cover aspect-[16/11]"
                  />
                </div>
              </div>

              {/* Text Right */}
              <div className="lg:col-span-6 space-y-6">
                <p className="font-display text-xs font-bold uppercase tracking-[0.26em] text-[#1A6FD4]">
                  Heritage &amp; Accreditation
                </p>

                <h2 className="font-display text-3xl sm:text-4xl lg:text-[40px] font-bold leading-[1.18] text-[#0A1428]">
                  The World&apos;s Premier Gem Academy
                </h2>

                <p className="font-body text-base sm:text-lg leading-relaxed text-[#4A5568]">
                  Founded in Sri Lanka — the gem capital of the world — GDI
                  offers internationally recognized qualifications from NVQ
                  level through to Masters pathway.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="rounded-xl border border-[#E5E8EE] bg-[#F8FAFC] p-4">
                    <p className="font-display text-xs font-bold uppercase tracking-wider text-[#0A1428]">
                      Scientific Laboratories
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5B6472]">
                      Microscopy, refractometry, spectroscopy &amp; precision
                      sapphire lapidary training.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E8EE] bg-[#F8FAFC] p-4">
                    <p className="font-display text-xs font-bold uppercase tracking-wider text-[#0A1428]">
                      Global Recognition
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5B6472]">
                      Direct pathways into international gem testing houses,
                      auctions &amp; global trade hubs.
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

          {/* Row 2: 3 Columns (Academy Links | Service Hub Links | Contact) */}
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
                    All Accredited Courses
                  </Link>
                </li>
                <li>
                  <Link
                    href="/academic"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    NVQ &amp; Masters Pathways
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

            {/* Column 2: Service Hub Links */}
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.22em] text-white mb-5">
                Service Hub &amp; Shop
              </h3>
              <ul className="space-y-3 text-sm text-slate-300">
                <li>
                  <Link
                    href="/service-hub"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    Gem Certifications &amp; Lab Reports
                  </Link>
                </li>
                <li>
                  <Link
                    href="/service-hub"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    Valuations &amp; Bulk Purchasing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/service-hub"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    Export Guidance &amp; Trade Events
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    360° Online Gem Shop
                  </Link>
                </li>
                <li>
                  <Link
                    href="/international-market"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    International Market Insights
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
                <li>Colombo &amp; Ratnapura Campuses, Sri Lanka</li>
                <li>
                  <a
                    href="mailto:admissions@gdigems.lk"
                    className="transition hover:text-[#5BB8FF]"
                  >
                    admissions@gdigems.lk
                  </a>
                </li>
                <li className="pt-2">
                  <Link
                    href="/register"
                    className="btn-gem-blue !px-5 !py-2.5 !text-xs"
                  >
                    Student Registration →
                  </Link>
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
                Service Hub
              </Link>
              <Link href="/shop" className="hover:text-white transition">
                Online Shop
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
