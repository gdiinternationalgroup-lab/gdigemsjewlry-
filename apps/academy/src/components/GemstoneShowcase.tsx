"use client";

import { useState } from "react";
import Image from "next/image";

const VISUAL_STUDIES = [
  {
    src: "/images/gem-blue-sapphire.webp",
    label: "Cool blue",
    alt: "Illustrative faceted blue gemstone; identity and origin are not verified.",
  },
  {
    src: "/images/gem-ruby.webp",
    label: "Ruby red",
    alt: "Illustrative faceted red gemstone; identity and origin are not verified.",
  },
  {
    src: "/images/gem-padparadscha.webp",
    label: "Warm peach",
    alt: "Illustrative pink-orange gemstone; identity and origin are not verified.",
  },
  {
    src: "/images/gem-cats-eye.webp",
    label: "Band of light",
    alt: "Illustrative gemstone with a visible band of reflected light; identity is not verified.",
  },
] as const;

export function GemstoneShowcase() {
  const [active, setActive] = useState(0);
  const item = VISUAL_STUDIES[active];

  return (
    <section className="gem-showcase" aria-labelledby="gem-showcase-title">
      <div className="gem-showcase__visual">
        <Image
          key={item.src}
          src={item.src}
          alt={item.alt}
          fill
          sizes="(max-width: 1023px) 100vw, 52vw"
          className="object-cover transition-opacity duration-500 motion-reduce:transition-none"
        />
        <span className="course-photo-label">Illustrative image</span>
        <span className="gem-showcase__index">0{active + 1} / 0{VISUAL_STUDIES.length}</span>
      </div>
      <div className="gem-showcase__copy">
        <p className="eyebrow">Interactive visual reference</p>
        <h2 id="gem-showcase-title" className="mt-3 font-editorial text-3xl leading-tight text-nearblack sm:text-4xl">
          Colour, light &amp; the language of a gem.
        </h2>
        <p className="mt-4 text-sm leading-6 text-steel">
          Move through a small selection of illustrative gemstone photographs. They are not verified specimens, product listings, or claims of origin, grade, treatment or availability.
        </p>
        <div className="gem-showcase__selectors" role="group" aria-label="Choose an illustrative gemstone colour study">
          {VISUAL_STUDIES.map((study, index) => (
            <button
              key={study.src}
              type="button"
              className={`gem-showcase__selector ${active === index ? "is-active" : ""}`}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
            >
              <span className="gem-showcase__swatch" aria-hidden="true">
                <Image src={study.src} alt="" fill sizes="56px" className="object-cover" />
              </span>
              {study.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
