'use client'

import React, { useState } from 'react'

type CourseCategory =
  | 'All'
  | 'Certificate'
  | '20-Day'
  | 'Diploma'
  | 'Weekend'
  | 'Boarding'
  | 'VIP'

const NAV_LINKS = [
  { label: 'Courses', href: '#courses' },
  { label: 'Platforms', href: '#platforms' },
  { label: 'Gem Showcase', href: '#gems' },
  { label: 'Academic', href: '#about' },
  { label: 'Online Library', href: '#library' },
  { label: 'Contact', href: '#footer' },
]

const PLATFORMS = [
  {
    id: 'academy',
    badge: 'EDUCATION & ACCREDITATION',
    title: 'GDI Academy',
    subtitle: 'International Gemology & Jewellery Education',
    accent: 'border-t-4 border-sapphire',
    badgeClass: 'bg-sapphire/10 text-sapphire-deep',
    btnClass: 'bg-sapphire hover:bg-sapphire-deep text-white',
    cta: 'Explore Study Pathways',
    href: '#courses',
    image: '/images/hero-students-lab.jpg',
    description:
      'Accredited hands-on training in gem identification, diamond grading, precision lapidary faceting, and 3D CAD/CAM jewellery design across Colombo and Ratnapura laboratories.',
    highlights: [
      'Six tailored pathways: Certificate, 20-Day, Diploma, Weekend, Boarding & VIP',
      'Binocular microscopy, refractometry, Raman & FTIR spectroscopy practice',
      'QR-verified academic transcripts & bilingual digital study resources',
    ],
  },
  {
    id: 'service-hub',
    badge: 'GEMOLOGICAL LABORATORY',
    title: 'GDI Service Hub',
    subtitle: 'Testing, Origin Reports & Industry Advisory',
    accent: 'border-t-4 border-cherry',
    badgeClass: 'bg-cherry/10 text-cherry',
    btnClass: 'bg-cherry hover:bg-cherry-deep text-white',
    cta: 'Book Lab Verification',
    href: '#register',
    image: '/images/gem-spectroscopy-tech.jpg',
    description:
      'Independent scientific gemstone testing, natural vs. synthetic screening, thermal treatment detection, and sealed provenance certificates trusted by exporters and collectors.',
    highlights: [
      'Natural corundum, chrysoberyl, spinel & coloured stone identification',
      'Heat-treatment, beryllium diffusion & clarity enhancement detection',
      'Export compliance guidance aligned with Sri Lankan & global trade standards',
    ],
  },
  {
    id: 'online-shop',
    badge: 'PROVENANCE SHOWCASE',
    title: 'GDI Online Shop',
    subtitle: 'Certified Natural Ceylon Gems & Fine Jewellery',
    accent: 'border-t-4 border-navy',
    badgeClass: 'bg-navy/10 text-navy',
    btnClass: 'bg-navy hover:bg-sapphire-deep text-white',
    cta: 'View Certified Specimens',
    href: '#gems',
    image: '/images/jewellery-design-cad.jpg',
    description:
      'Curated gallery of ethically mined Sri Lankan sapphires, rubies, alexandrites, and master-crafted bespoke jewellery accompanied by complete GDI laboratory dossiers.',
    highlights: [
      'Direct Ratnapura & Elahera mine-to-market ethical provenance',
      'Individually sealed GDI Gemological Dossier with every specimen',
      'Bespoke fine jewellery commissioning & private trade consultations',
    ],
  },
]

const STATS = [
  {
    value: '2,500+',
    label: 'Certified Alumni',
    detail: 'Graduates leading gem labs & trade houses worldwide',
  },
  {
    value: '25+ Yrs',
    label: 'Ceylon Gem Heritage',
    detail: 'Bridging Ratnapura field mastery & modern science',
  },
  {
    value: '6 Tracks',
    label: 'Accredited Pathways',
    detail: 'Certificate, 20-Day, Diploma, Weekend, Boarding & VIP',
  },
  {
    value: '40+',
    label: 'Global Trade Markets',
    detail: 'International alumni & buyer network across 4 continents',
  },
]

const GEMS = [
  {
    name: 'Royal Ceylon Blue Sapphire',
    variety: 'Natural Corundum · Al₂O₃',
    origin: 'Ratnapura, Sri Lanka',
    specs: 'Mohs 9.0 · RI 1.762–1.770',
    image: '/images/gem-blue-sapphire.jpg',
    description:
      'Celebrated worldwide for its velvety cornflower-to-royal blue saturation, exceptional brilliance, and classic Sri Lankan crystal clarity.',
  },
  {
    name: 'Padparadscha Sapphire',
    variety: 'Lotus-Blossom Corundum',
    origin: 'Elahera & Ratnapura',
    specs: 'Mohs 9.0 · Pink-Orange Sunset Hue',
    image: '/images/gem-padparadscha.jpg',
    description:
      'Among Earth’s rarest gem varieties, prized for its delicate marriage of lotus pink and golden sunset orange unique to ancient Ceylon gravels.',
  },
  {
    name: 'Ceylon Ruby',
    variety: 'Chromium Corundum',
    origin: 'Balangoda & Rakwana',
    specs: 'Mohs 9.0 · Natural Fluorescence',
    image: '/images/gem-ruby.jpg',
    description:
      'Vibrant crimson-red corundum exhibiting lively internal glow, high transparency, and diagnostic rutile silk inclusions.',
  },
  {
    name: 'Ceylon Star Sapphire',
    variety: 'Asteriated Corundum',
    origin: 'Ratnapura Alluvial Deposits',
    specs: 'Mohs 9.0 · Sharp Six-Ray Star',
    image: '/images/gem-star-sapphire.jpg',
    description:
      'Precision-oriented cabochons displaying a centered six-rayed star caused by intersecting microscopic rutile needles.',
  },
  {
    name: 'Color-Change Alexandrite',
    variety: 'Chrysoberyl · BeAl₂O₄',
    origin: 'Southern Province, Sri Lanka',
    specs: 'Mohs 8.5 · Daylight Green to Ruby Red',
    image: '/images/gem-alexandrite.jpg',
    description:
      'Dramatic optical phenomenon shifting from emerald-teal in daylight to warm raspberry-violet under incandescent illumination.',
  },
  {
    name: "Chrysoberyl Cat's Eye",
    variety: 'Chatoyant Cymophane',
    origin: 'Pelmadulla & Deniyaya',
    specs: 'Mohs 8.5 · Milk & Honey Effect',
    image: '/images/gem-cats-eye.jpg',
    description:
      'Renowned for its razor-sharp luminous eye gliding smoothly across a rich honey-gold cabochon dome.',
  },
]

const COURSES: Array<{
  title: string
  category: Exclude<CourseCategory, 'All'>
  duration: string
  mode: string
  summary: string
}> = [
  {
    title: 'Foundations of Ceylon Gemstones',
    category: 'Certificate',
    duration: '8 Weeks',
    mode: 'Colombo Lab & Hybrid',
    summary:
      'Core optical crystallography, 10x loupe grading, refractometer, polariscope, and dichroscope identification on natural Sri Lankan rough and cut stones.',
  },
  {
    title: 'Intensive Practical Gem Identification',
    category: '20-Day',
    duration: '20 Days Full-Time',
    mode: 'Colombo & Ratnapura Field',
    summary:
      'Fast-track laboratory immersion examining 300+ reference specimens, synthetic detection, heat-treatment indicators, and parcel valuation.',
  },
  {
    title: 'Diploma in Applied Gemology & Trade',
    category: 'Diploma',
    duration: '6 Months',
    mode: 'Full Laboratory Residency',
    summary:
      'Comprehensive professional qualification covering advanced spectroscopy, diamond grading, lapidary proportions, and international export documentation.',
  },
  {
    title: 'Executive Gem & Jewellery Appraisal',
    category: 'Weekend',
    duration: '12 Weekends',
    mode: 'Saturday & Sunday Sessions',
    summary:
      'Designed for working professionals, jewellers, and investors seeking rigorous laboratory verification skills without interrupting weekday commitments.',
  },
  {
    title: 'Residential Gemology & Mining Immersion',
    category: 'Boarding',
    duration: '12 Weeks Residential',
    mode: 'Campus Accommodation Included',
    summary:
      'All-inclusive residential fellowship for international and outstation scholars with supervised evening microscope labs and Ratnapura mine expeditions.',
  },
  {
    title: '1-on-1 Master Gemologist Mentorship',
    category: 'VIP',
    duration: 'Custom Schedule',
    mode: 'Private Suite & Mine Access',
    summary:
      'Bespoke private instruction tailored for gem house directors, diplomatic delegates, and private collectors with direct master gemologist guidance.',
  },
]

const COURSE_CATEGORIES: CourseCategory[] = [
  'All',
  'Certificate',
  '20-Day',
  'Diploma',
  'Weekend',
  'Boarding',
  'VIP',
]

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>('All')
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    pathway: 'Diploma — Applied Gemology & Trade',
    notes: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const filteredCourses =
    selectedCategory === 'All'
      ? COURSES
      : COURSES.filter((course) => course.category === selectedCategory)

  const handleRegisterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!formState.fullName.trim() || !formState.email.trim()) return
    setSubmitted(true)
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* 1. STICKY DARK NAVY NAV */}
      <header className="sticky top-0 z-50 bg-navy/95 backdrop-blur-md border-b border-white/10 shadow-lg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between gap-4">
            {/* Brand Logo */}
            <a href="#" className="flex items-center gap-3.5 group">
              <img
                src="/images/gdi-crest.png"
                alt="GDI International Academy of Gem and Jewellery Emblem"
                className="h-12 w-auto object-contain drop-shadow-[0_2px_8px_rgba(91,184,255,0.35)] transition-transform duration-300 group-hover:scale-105"
              />
              <div className="leading-tight">
                <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-sapphire-ice">
                  International Academy of
                </span>
                <span className="block font-display text-sm sm:text-base lg:text-lg font-bold tracking-wider text-white">
                  GEM &amp; JEWELLERY
                </span>
              </div>
            </a>

            {/* Desktop Nav Links */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-7"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-sm font-medium text-slate-200 hover:text-sapphire-ice transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Register CTA + Mobile Toggle */}
            <div className="flex items-center gap-3">
              <a
                href="#register"
                className="inline-flex items-center justify-center rounded-lg bg-cherry px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-cherry/30 transition hover:bg-cherry-deep"
              >
                Register Now
              </a>
              <button
                type="button"
                aria-label="Toggle navigation menu"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex lg:hidden items-center justify-center rounded-lg border border-white/15 p-2 text-slate-200 hover:bg-white/10 hover:text-white transition"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  {mobileMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-navy px-4 pt-3 pb-5 space-y-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-sapphire-ice"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#register"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 block w-full rounded-lg bg-cherry px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-cherry-deep"
            >
              Student Registration
            </a>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* 2. HERO SECTION (Heading + 2 Buttons + Gem Image) */}
        <section className="relative overflow-hidden bg-ash-light border-b border-ash-mid/70">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-sapphire/25 bg-white px-4 py-1.5 shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-cherry" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sapphire-deep">
                    Sri Lanka&apos;s Premier Gem &amp; Jewellery Ecosystem
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-navy leading-[1.14]">
                  Where Ancient Ceylon Gem Heritage Meets Scientific Mastery
                </h1>

                <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-2xl">
                  Welcome to{' '}
                  <strong className="font-semibold text-navy">
                    GDI — International Academy of Gem and Jewellery
                  </strong>
                  . Train on natural Sri Lankan corundum and chrysoberyl specimens,
                  verify provenance in our analytical laboratories, and connect
                  directly with global gem markets.
                </p>

                {/* 2 Primary Action Buttons */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#courses"
                    className="inline-flex items-center justify-center rounded-lg bg-sapphire px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-sapphire/25 transition hover:bg-sapphire-deep"
                  >
                    Explore Courses
                  </a>
                  <a
                    href="#register"
                    className="inline-flex items-center justify-center rounded-lg bg-cherry px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-cherry/25 transition hover:bg-cherry-deep"
                  >
                    Register Now
                  </a>
                </div>

                {/* Pathway Pills */}
                <div className="pt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">
                    Study Tracks:
                  </span>
                  {(['Certificate', '20-Day', 'Diploma', 'Weekend', 'Boarding', 'VIP'] as const).map(
                    (track) => (
                      <a
                        key={track}
                        href="#courses"
                        onClick={() => setSelectedCategory(track)}
                        className="rounded-full border border-ash-mid bg-white px-3 py-1 text-xs font-medium text-navy hover:border-sapphire hover:text-sapphire transition"
                      >
                        {track}
                      </a>
                    )
                  )}
                </div>
              </div>

              {/* Right Gem Image */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl bg-white p-3 shadow-xl border border-ash-mid">
                  <div className="overflow-hidden rounded-xl aspect-[4/3] bg-ash-light">
                    <img
                      src="/images/hero-gems.jpg"
                      alt="Natural Ceylon Blue Sapphire, Ruby, Padparadscha, and Golden Sapphire suite"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-4 px-2 py-1.5">
                    <div>
                      <p className="font-display text-xs sm:text-sm font-bold text-navy">
                        Natural Ceylon Corundum Suite
                      </p>
                      <p className="text-xs text-slate-600">
                        Royal Blue Sapphire · Ruby · Padparadscha · Yellow Sapphire
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-sapphire/10 px-2.5 py-1 text-[11px] font-semibold text-sapphire-deep">
                      GDI Lab Verified
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. THREE PLATFORM CARDS (Academy, Service Hub, Online Shop) */}
        <section id="platforms" className="py-16 sm:py-24 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sapphire mb-2">
                Unified Gemological Ecosystem
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-navy mb-4">
                Three Pillars of Excellence
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                GDI unites accredited gemological education, independent laboratory
                certification, and ethical Ceylon gemstone provenance under one
                trusted institution.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {PLATFORMS.map((platform) => (
                <article
                  key={platform.id}
                  className={`flex flex-col rounded-2xl bg-white border border-ash-mid shadow-md hover:shadow-xl transition-shadow overflow-hidden ${platform.accent}`}
                >
                  <div className="h-48 overflow-hidden bg-ash-light">
                    <img
                      src={platform.image}
                      alt={platform.title}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <span
                      className={`inline-block self-start rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider mb-3 ${platform.badgeClass}`}
                    >
                      {platform.badge}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-navy">
                      {platform.title}
                    </h3>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1 mb-3">
                      {platform.subtitle}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">
                      {platform.description}
                    </p>
                    <ul className="space-y-2.5 mb-7 flex-1">
                      {platform.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sapphire" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={platform.href}
                      className={`inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition ${platform.btnClass}`}
                    >
                      {platform.cta}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. STATS STRIP (Dark Navy) */}
        <section
          aria-label="GDI Institutional Impact"
          className="bg-navy text-white border-y border-white/10 py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
              {STATS.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`${idx > 0 ? 'pt-6 sm:pt-0 sm:pl-8' : ''} text-center sm:text-left`}
                >
                  <p className="font-display text-3xl sm:text-4xl font-bold text-sapphire-ice tracking-tight">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 font-display text-sm sm:text-base font-semibold text-white">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ACCREDITED STUDY PATHWAYS EXPLORER */}
        <section id="courses" className="py-16 sm:py-24 bg-ash-light border-b border-ash-mid/70">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sapphire mb-2">
                  GDI Academy Curriculum
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-navy">
                  Accredited Gemology &amp; Jewellery Programmes
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {COURSE_CATEGORIES.map((category) => {
                  const active = selectedCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? 'bg-navy text-white shadow-sm'
                          : 'bg-white text-slate-700 border border-ash-mid hover:border-sapphire hover:text-sapphire'
                      }`}
                    >
                      {category}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <div
                  key={course.title}
                  className="flex flex-col justify-between rounded-2xl bg-white p-6 border border-ash-mid shadow-sm hover:shadow-md transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="rounded-full bg-sapphire/10 px-3 py-1 text-xs font-semibold text-sapphire-deep">
                        {course.category}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {course.duration}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-navy mb-2">
                      {course.title}
                    </h3>
                    <p className="text-xs font-medium text-cherry mb-3">
                      {course.mode}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {course.summary}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-ash-light flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      Admissions Open
                    </span>
                    <a
                      href="#register"
                      onClick={() =>
                        setFormState((prev) => ({
                          ...prev,
                          pathway: `${course.category} — ${course.title}`,
                        }))
                      }
                      className="text-xs font-semibold text-sapphire hover:text-sapphire-deep"
                    >
                      Apply for Intake &rarr;
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. GEM SHOWCASE GRID */}
        <section id="gems" className="py-16 sm:py-24 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cherry mb-2">
                Ratna-Dweepa Reference Collection
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-navy mb-4">
                Signature Natural Ceylon Gemstones
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Every student at GDI examines authentic Sri Lankan corundum,
                chrysoberyl, and rare phenomenal gemstones under laboratory
                magnification and spectroscopy.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {GEMS.map((gem) => (
                <article
                  key={gem.name}
                  className="group rounded-2xl border border-ash-mid bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-ash-light">
                    <img
                      src={gem.image}
                      alt={gem.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sapphire">
                        {gem.variety}
                      </span>
                      <span className="rounded bg-ash-light px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {gem.origin}
                      </span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-navy mb-2">
                      {gem.name}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {gem.description}
                    </p>
                    <div className="pt-3 border-t border-ash-light flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-500">
                        {gem.specs}
                      </span>
                      <a
                        href="#register"
                        className="font-semibold text-sapphire hover:text-sapphire-deep"
                      >
                        Dossier Inquiry &rarr;
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. ABOUT TEASER + ONLINE LIBRARY & REGISTRATION */}
        <section
          id="about"
          className="py-16 sm:py-24 bg-ash-light border-t border-ash-mid/70"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
            {/* About Split Block */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden border border-ash-mid bg-white p-3 shadow-lg">
                  <img
                    src="/images/academy-lab.jpg"
                    alt="GDI senior gemologist mentoring students with binocular microscope"
                    className="w-full h-auto rounded-xl object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sapphire">
                  About GDI — International Academy of Gem &amp; Jewellery
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-navy leading-tight">
                  Shaping the Next Generation of Certified Gemologists &amp; Industry Leaders
                </h2>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  Rooted in Sri Lanka — revered for over two millennia as{' '}
                  <em>Ratna-Dweepa</em>, the Island of Gems — GDI bridges traditional
                  field knowledge from Ratnapura&apos;s alluvial gem deposits with
                  rigorous modern laboratory science in Colombo.
                </p>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Our curriculum is aligned with national TVEC &amp; NGJA benchmarks
                  and international gemological laboratory protocols, equipping
                  graduates to authenticate high-value stones, lead lapidary studios,
                  and trade confidently in Geneva, Bangkok, Hong Kong, Dubai, and
                  New York.
                </p>

                <div
                  id="library"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2"
                >
                  <div className="rounded-xl bg-white p-4 border border-ash-mid">
                    <p className="font-display text-sm font-bold text-navy">
                      Analytical Gem Labs
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Individual student workstations equipped with darkfield
                      microscopes, refractometers, and spectroscopy tools.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-4 border border-ash-mid">
                    <p className="font-display text-sm font-bold text-navy">
                      Digital Gem Library
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Inclusion photomicrography atlases, crystal habit guides, and
                      export compliance handbooks for enrolled scholars.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-4">
                  <a
                    href="#register"
                    className="inline-flex items-center justify-center rounded-lg bg-sapphire px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-sapphire-deep transition"
                  >
                    Schedule a Campus Tour
                  </a>
                  <a
                    href="#courses"
                    className="inline-flex items-center justify-center rounded-lg border border-navy/20 bg-white px-6 py-3 text-sm font-semibold text-navy hover:border-sapphire hover:text-sapphire transition"
                  >
                    View All Study Tracks
                  </a>
                </div>
              </div>
            </div>

            {/* Interactive Admissions & Lab Inquiry Card */}
            <div
              id="register"
              className="rounded-2xl bg-white border border-ash-mid shadow-xl overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-5 bg-navy text-white p-8 sm:p-10 flex flex-col justify-between">
                  <div>
                    <img
                      src="/images/gdi-logo.png"
                      alt="GDI Official Emblem"
                      className="h-24 w-auto object-contain mb-6"
                    />
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sapphire-ice mb-2">
                      Admissions &amp; Service Desk
                    </p>
                    <h3 className="font-display text-2xl font-bold text-white mb-4">
                      Register for Upcoming Intake or Laboratory Consultation
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Submit your details to receive the academic syllabus, campus
                      schedule, QR student onboarding guide, or Service Hub specimen
                      submission appointment.
                    </p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/10 space-y-2 text-xs text-slate-300">
                    <p>
                      <strong className="text-white">Colombo Campus:</strong> Cinnamon
                      Gardens Academic &amp; Spectroscopy Center, Colombo 07
                    </p>
                    <p>
                      <strong className="text-white">Ratnapura Campus:</strong> Gem
                      Field Study &amp; Lapidary Training Center, Ratnapura
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-7 p-8 sm:p-10">
                  {submitted ? (
                    <div className="h-full flex flex-col items-start justify-center space-y-4 py-8">
                      <span className="inline-flex items-center rounded-full bg-sapphire/10 px-3.5 py-1 text-xs font-semibold text-sapphire-deep">
                        Inquiry Received
                      </span>
                      <h4 className="font-display text-2xl font-bold text-navy">
                        Thank You, {formState.fullName}
                      </h4>
                      <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                        Your registration inquiry for{' '}
                        <strong className="text-navy">{formState.pathway}</strong>{' '}
                        has been logged with the GDI Admissions &amp; Gemological
                        Office. Our academic coordinator will contact you at{' '}
                        <strong className="text-navy">{formState.email}</strong> with
                        intake dates and campus details.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="rounded-lg bg-sapphire px-5 py-2.5 text-xs font-semibold text-white hover:bg-sapphire-deep transition"
                      >
                        Submit Another Inquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleRegisterSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="fullName"
                            className="block text-xs font-semibold uppercase tracking-wider text-navy mb-1.5"
                          >
                            Full Name *
                          </label>
                          <input
                            id="fullName"
                            type="text"
                            required
                            value={formState.fullName}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                fullName: e.target.value,
                              }))
                            }
                            placeholder="e.g., Kavindi Perera"
                            className="w-full rounded-lg border border-ash-mid bg-ash-light/50 px-4 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-sapphire focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="email"
                            className="block text-xs font-semibold uppercase tracking-wider text-navy mb-1.5"
                          >
                            Email Address *
                          </label>
                          <input
                            id="email"
                            type="email"
                            required
                            value={formState.email}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                email: e.target.value,
                              }))
                            }
                            placeholder="student@example.com"
                            className="w-full rounded-lg border border-ash-mid bg-ash-light/50 px-4 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-sapphire focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="phone"
                            className="block text-xs font-semibold uppercase tracking-wider text-navy mb-1.5"
                          >
                            Phone / WhatsApp
                          </label>
                          <input
                            id="phone"
                            type="tel"
                            value={formState.phone}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                phone: e.target.value,
                              }))
                            }
                            placeholder="+94 77 000 0000"
                            className="w-full rounded-lg border border-ash-mid bg-ash-light/50 px-4 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-sapphire focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="pathway"
                            className="block text-xs font-semibold uppercase tracking-wider text-navy mb-1.5"
                          >
                            Programme / Platform
                          </label>
                          <select
                            id="pathway"
                            value={formState.pathway}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                pathway: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-ash-mid bg-ash-light/50 px-4 py-2.5 text-sm text-navy focus:border-sapphire focus:bg-white focus:outline-none"
                          >
                            <option>Certificate — Foundations of Ceylon Gemstones</option>
                            <option>20-Day — Intensive Practical Gem Identification</option>
                            <option>Diploma — Applied Gemology &amp; Trade</option>
                            <option>Weekend — Executive Gem &amp; Jewellery Appraisal</option>
                            <option>Boarding — Residential Gemology Immersion</option>
                            <option>VIP — 1-on-1 Master Gemologist Mentorship</option>
                            <option>GDI Service Hub — Laboratory Testing &amp; Origin Report</option>
                            <option>GDI Online Shop — Certified Specimen Inquiry</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="notes"
                          className="block text-xs font-semibold uppercase tracking-wider text-navy mb-1.5"
                        >
                          Academic Goals or Inquiry Notes
                        </label>
                        <textarea
                          id="notes"
                          rows={3}
                          value={formState.notes}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              notes: e.target.value,
                            }))
                          }
                          placeholder="Tell us your preferred campus (Colombo or Ratnapura), study schedule, or laboratory service request..."
                          className="w-full rounded-lg border border-ash-mid bg-ash-light/50 px-4 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-sapphire focus:bg-white focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-cherry px-8 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-cherry-deep transition"
                      >
                        Submit Registration Inquiry
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. FOOTER */}
      <footer id="footer" className="bg-navy text-slate-300 border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3.5">
                <img
                  src="/images/gdi-crest.png"
                  alt="GDI Emblem"
                  className="h-12 w-auto object-contain"
                />
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-sapphire-ice">
                    International Academy of
                  </span>
                  <span className="block font-display text-base font-bold text-white">
                    GEM &amp; JEWELLERY
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
                Sri Lanka&apos;s integrated gemological academy, analytical
                testing laboratory, and certified natural Ceylon gemstone showcase.
              </p>
            </div>

            {/* Platforms Column */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-white">
                GDI Ecosystem
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#platforms" className="hover:text-sapphire-ice transition">
                    GDI Academy
                  </a>
                </li>
                <li>
                  <a href="#platforms" className="hover:text-sapphire-ice transition">
                    GDI Service Hub
                  </a>
                </li>
                <li>
                  <a href="#platforms" className="hover:text-sapphire-ice transition">
                    GDI Online Shop
                  </a>
                </li>
                <li>
                  <a href="#gems" className="hover:text-sapphire-ice transition">
                    Ceylon Gem Showcase
                  </a>
                </li>
                <li>
                  <a href="#library" className="hover:text-sapphire-ice transition">
                    Digital Gem Library
                  </a>
                </li>
              </ul>
            </div>

            {/* Study Tracks Column */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-white">
                Study Pathways
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#courses" className="hover:text-sapphire-ice transition">
                    Certificate Programmes
                  </a>
                </li>
                <li>
                  <a href="#courses" className="hover:text-sapphire-ice transition">
                    20-Day Intensive Lab
                  </a>
                </li>
                <li>
                  <a href="#courses" className="hover:text-sapphire-ice transition">
                    Diploma in Applied Gemology
                  </a>
                </li>
                <li>
                  <a href="#courses" className="hover:text-sapphire-ice transition">
                    Weekend Executive Track
                  </a>
                </li>
                <li>
                  <a href="#courses" className="hover:text-sapphire-ice transition">
                    Boarding &amp; VIP Mentorship
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Column */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-white">
                Campuses &amp; Contact
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-400">
                <li>Colombo 07 Academic &amp; Lab Center, Sri Lanka</li>
                <li>Ratnapura Gem Field &amp; Lapidary Campus</li>
                <li>admissions@gdigemsjewlry.com</li>
                <li>Mon – Sat · 8:30 AM – 5:30 PM (IST)</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              &copy; {new Date().getFullYear()} GDI — International Academy of Gem
              and Jewellery. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <a href="#about" className="hover:text-white transition">
                Academic Standards
              </a>
              <a href="#platforms" className="hover:text-white transition">
                Lab Verification
              </a>
              <a href="#register" className="hover:text-white transition">
                Admissions
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
