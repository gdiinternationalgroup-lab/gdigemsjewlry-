"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, RotateCw, ShieldCheck } from "lucide-react";
import { Badge, SectionHeader } from "@gdi/ui";

interface GemSpecimen {
  id: string;
  name: string;
  variety: string;
  origin: string;
  cut: string;
  clarity: string;
  reportNo: string;
  image: string;
  notes: string;
}

const SPECIMENS: GemSpecimen[] = [
  {
    id: "ceylon-blue-sapphire",
    name: "Royal Ceylon Blue Sapphire",
    variety: "Natural Corundum (Al₂O₃)",
    origin: "Ratnapura, Sri Lanka",
    cut: "Cushion Mixed Cut",
    clarity: "Eye-Clean · Natural Silk",
    reportNo: "GDI-LAB-2026-0104",
    image: "/images/gem-blue-sapphire.jpg",
    notes:
      "Rich cornflower-to-royal saturation with classic Sri Lankan brilliance and full GDI spectroscopic origin dossier.",
  },
  {
    id: "ceylon-star-sapphire",
    name: "Ceylon Six-Ray Star Sapphire",
    variety: "Asteriated Natural Corundum",
    origin: "Ratnapura, Sri Lanka",
    cut: "High-Dome Cabochon",
    clarity: "Translucent · Centered Six-Ray Star",
    reportNo: "GDI-LAB-2026-0118",
    image: "/images/gem-star-sapphire.jpg",
    notes:
      "Crisp silver-white six-rayed asterism gliding symmetrically across a velvety blue cabochon dome.",
  },
  {
    id: "cats-eye-chrysoberyl",
    name: "Cat's Eye Chrysoberyl",
    variety: "Natural Cymophane (BeAl₂O₄)",
    origin: "Pelmadulla, Sri Lanka",
    cut: "Precision Oval Cabochon",
    clarity: "Sharp Milk-and-Honey Chatoyancy",
    reportNo: "GDI-LAB-2026-0132",
    image: "/images/gem-cats-eye.jpg",
    notes:
      "Exhibits a razor-sharp chatoyant band bisecting warm golden-honey body color under directional illumination.",
  },
  {
    id: "padparadscha-sapphire",
    name: "Padparadscha Sapphire",
    variety: "Lotus-Blossom Corundum",
    origin: "Elahera, Sri Lanka",
    cut: "Oval Brilliant Step Cut",
    clarity: "Loupe-Clean Transparency",
    reportNo: "GDI-LAB-2026-0149",
    image: "/images/gem-padparadscha.jpg",
    notes:
      "Rare natural marriage of lotus pink and sunset orange hues verified for color stability in the GDI laboratory.",
  },
  {
    id: "ceylon-ruby",
    name: "Natural Ceylon Ruby",
    variety: "Chromium Corundum",
    origin: "Balangoda, Sri Lanka",
    cut: "Cushion Brilliant Cut",
    clarity: "High Brilliance · Natural Fluorescence",
    reportNo: "GDI-LAB-2026-0163",
    image: "/images/gem-ruby.jpg",
    notes:
      "Vibrant crimson-red Sri Lankan ruby displaying lively red UV fluorescence and natural crystal inclusions.",
  },
  {
    id: "ceylon-alexandrite",
    name: "Color-Change Alexandrite",
    variety: "Natural Chrysoberyl",
    origin: "Southern Province, Sri Lanka",
    cut: "Modified Cushion Cut",
    clarity: "Strong Daylight-to-Incandescent Shift",
    reportNo: "GDI-LAB-2026-0177",
    image: "/images/gem-alexandrite.jpg",
    notes:
      "Shifts dramatically from forest-emerald green in daylight to regal raspberry-red under warm lighting.",
  },
];

export default function OnlineGemShopPage() {
  const [activeGem, setActiveGem] = useState<GemSpecimen>(SPECIMENS[0]);
  const [rotation, setRotation] = useState(0);
  const [inquirySent, setInquirySent] = useState(false);
  const [collectorEmail, setCollectorEmail] = useState("");

  return (
    <div className="space-y-20 py-14 sm:py-20">
      {/* Interactive 360° VR Gem Inspection Studio */}
      <section className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <Badge tone="cherry">Platform 03 · 360° Certified Gem Vault</Badge>
            <h1 className="font-cinzel text-3xl sm:text-5xl font-bold text-[#0A1428] leading-tight">
              360° Online Gem Shop
            </h1>
            <p className="text-base sm:text-lg text-steel leading-relaxed">
              Inspect lab-certified natural Sri Lankan gemstones in our
              interactive optical studio. Every specimen ships with a sealed GDI
              Gemmological Provenance Dossier.
            </p>

            {/* Selected Specimen Dossier Summary */}
            <div className="gem-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-sapphire">
                  {activeGem.reportNo}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sapphire/10 px-3 py-1 text-xs font-semibold text-sapphire-deep">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  GDI Lab Certified
                </span>
              </div>
              <h2 className="font-cinzel text-2xl font-bold text-[#0A1428]">
                {activeGem.name}
              </h2>
              <p className="text-sm text-steel">{activeGem.notes}</p>
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                <div className="rounded-lg bg-[#F5F7FA] p-2.5">
                  <span className="block text-steel">Origin</span>
                  <strong className="text-nearblack">{activeGem.origin}</strong>
                </div>
                <div className="rounded-lg bg-[#F5F7FA] p-2.5">
                  <span className="block text-steel">Cut &amp; Optical</span>
                  <strong className="text-nearblack">{activeGem.cut}</strong>
                </div>
              </div>

              {inquirySent ? (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-sapphire/10 p-3 text-xs font-semibold text-sapphire-deep">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Private viewing &amp; acquisition dossier sent to{" "}
                  {collectorEmail}.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!collectorEmail.trim()) return;
                    setInquirySent(true);
                  }}
                  className="flex flex-col sm:flex-row gap-2.5 pt-2"
                >
                  <input
                    type="email"
                    required
                    value={collectorEmail}
                    onChange={(e) => setCollectorEmail(e.target.value)}
                    placeholder="Enter email to request private acquisition dossier"
                    className="flex-1 rounded-xl border border-ash-mid bg-white px-4 py-2.5 text-xs sm:text-sm focus:border-sapphire focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-gem-red !px-5 !py-2.5 !text-xs shrink-0"
                  >
                    Request Dossier
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* 360° Interactive Optical Stage */}
          <div className="lg:col-span-6">
            <div className="gem-card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1428]">
                  <RotateCw className="h-4 w-4 text-sapphire" />
                  360° Optical Inspection Stage
                </span>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 45) % 360)}
                  className="rounded-lg border border-sapphire/30 bg-[#E8F4FF] px-3 py-1.5 text-xs font-semibold text-sapphire-deep transition hover:bg-sapphire hover:text-white"
                >
                  Rotate +45°
                </button>
              </div>

              <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-white border border-ash-mid/70 p-6">
                <img
                  src={activeGem.image}
                  alt={activeGem.name}
                  style={{ transform: `rotate(${rotation}deg)` }}
                  className="max-h-full max-w-full object-contain transition-transform duration-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-steel">
                  <span>360° Angle Control</span>
                  <span>{rotation}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="w-full accent-sapphire cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full Certified Collection Grid */}
      <section className="mx-auto max-w-7xl px-6 lg:px-12">
        <SectionHeader
          eyebrow="Sri Lanka's Finest Gems"
          title="Certified Natural Ceylon Collection"
          description="Select any gemstone below to load it into the 360° optical inspection stage above."
        />

        <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {SPECIMENS.map((gem) => {
            const selected = activeGem.id === gem.id;
            return (
              <div
                key={gem.id}
                className={`gem-card gem-card-interactive flex flex-col overflow-hidden transition-all ${
                  selected ? "ring-2 ring-sapphire" : ""
                }`}
              >
                <div className="aspect-[4/3] overflow-hidden bg-white p-3">
                  <img
                    src={gem.image}
                    alt={gem.name}
                    className="h-full w-full rounded-xl object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sapphire">
                      {gem.variety}
                    </p>
                    <h3 className="mt-1 font-cinzel text-lg font-bold text-[#0A1428]">
                      {gem.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-steel">
                      Origin: Sri Lanka · {gem.origin.split(",")[0]}
                    </p>
                    <p className="mt-2.5 text-sm text-steel leading-relaxed">
                      {gem.notes}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-ash-mid/60 pt-4">
                    <span className="text-xs font-semibold text-steel">
                      {gem.reportNo}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveGem(gem);
                        setRotation(0);
                        setInquirySent(false);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-sapphire hover:text-sapphire-deep"
                    >
                      <Eye className="h-4 w-4" />
                      Inspect in 360°
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link href="/service-hub" className="btn-ghost">
            Need Custom Parcel Sourcing or Lab Verification? Visit Service Hub →
          </Link>
        </div>
      </section>
    </div>
  );
}
