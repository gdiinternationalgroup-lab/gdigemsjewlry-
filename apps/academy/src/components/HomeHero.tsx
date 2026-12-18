"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";

const HERO_SLIDES = [
  {
    src: "/images/hero-students-lab.webp",
    alt: "Illustrative gem-observation scene with people working at microscopes; not GDI personnel or premises.",
    label: "Gem observation · illustrative",
    caption: "Illustrative image only; course delivery and facilities are not confirmed.",
  },
  {
    src: "/images/hero-sapphire-arrangement.webp",
    alt: "Illustrative arrangement of blue gemstones; identity, treatment and origin are not verified.",
    label: "Gemstone colour · illustrative",
    caption: "Illustrative gemstone imagery; no identification, treatment or origin claim is made.",
  },
  {
    src: "/images/jewellery-design-cad.webp",
    alt: "Illustrative jewellery workbench with a ring and computer-aided design view; software and facilities are not specified in the guide.",
    label: "Jewellery design · illustrative",
    caption: "Illustrative design imagery only; the supplied guide does not name software or facilities.",
  },
] as const;

export function HomeHero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = HERO_SLIDES[activeSlide];

  function moveSlide(direction: -1 | 1) {
    setActiveSlide((current) =>
      (current + direction + HERO_SLIDES.length) % HERO_SLIDES.length,
    );
  }

  return (
    <section className="home-hero" aria-labelledby="home-heading">
      <div className="home-hero__image" aria-live="polite">
        <Image
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          fill
          priority
          sizes="100vw"
          className="home-hero__photo object-cover"
        />
      </div>
      <div className="home-hero__overlay" aria-hidden="true" />
      <div className="home-hero__grain" aria-hidden="true" />

      <div className="home-hero__content">
        <p className="eyebrow eyebrow--on-dark">GDI International Academy · Sri Lanka</p>
        <p className="home-hero__slide-label" aria-live="polite">{slide.label}</p>
        <h1 id="home-heading" className="font-editorial text-5xl leading-[1.02] text-white sm:text-6xl lg:text-7xl">
          A closer look at <span className="text-champagne-light">gems</span> &amp; jewellery.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
          Explore twelve proposed course outlines from the supplied GDI guide, presented for private academic review.
        </p>
        <p className="mt-3 max-w-2xl text-xs leading-5 text-white/65">
          Draft learning outlines only. Course delivery, availability, qualifications and certification terms are not confirmed.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/courses" className="btn-jewel">
            Explore all courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/about" className="btn-jewel btn-jewel--glass">
            Discover GDI
          </Link>
        </div>

        <div className="home-hero__controls">
          <div className="home-hero__slide-caption" aria-live="polite">{slide.caption}</div>
          <div className="home-hero__control-group" role="group" aria-label="Hero image controls">
            <button type="button" className="hero-control" aria-label="Previous image" onClick={() => moveSlide(-1)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="hero-dots" role="group" aria-label="Choose a hero image">
              {HERO_SLIDES.map((item, index) => (
                <button
                  key={item.src}
                  type="button"
                  className={`hero-dot ${activeSlide === index ? "is-active" : ""}`}
                  aria-label={`Show image ${index + 1} of ${HERO_SLIDES.length}: ${item.label}`}
                  aria-pressed={activeSlide === index}
                  onClick={() => setActiveSlide(index)}
                />
              ))}
            </div>
            <button type="button" className="hero-control" aria-label="Next image" onClick={() => moveSlide(1)}>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <a className="home-hero__scroll" href="#explore-courses">
        <span>Explore the guide</span><ArrowDown className="h-4 w-4" aria-hidden="true" />
      </a>
    </section>
  );
}
