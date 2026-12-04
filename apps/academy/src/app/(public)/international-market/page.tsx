import { Globe2, Ship, Sparkles } from "lucide-react";
import { Badge, SectionHeader, StatCard } from "@gdi/ui";

const CORRIDORS = [
  {
    hub: "Geneva & Zurich",
    focus: "Unheated Royal Blue & Padparadscha Sapphires (3 ct+)",
    notes:
      "Primary high-jewelry maison and auction corridor demanding Swiss lab origin dossiers (SSEF / Gübelin / GRS).",
  },
  {
    hub: "Bangkok & Chanthaburi",
    focus: "Precision Cutting, Calibrated Parcels & B2B Rough Trade",
    notes:
      "Asia's leading processing and trading hub for corundum, spinel, and chrysoberyl parcels sourced from Sri Lanka and East Africa.",
  },
  {
    hub: "Hong Kong & Shanghai",
    focus: "Collector Colored Stones & Couture Jewellery",
    notes:
      "Major international trade show gateway connecting Sri Lankan exporters with Asia-Pacific private collectors and retail groups.",
  },
];

export default function InternationalMarketPage() {
  return (
    <div className="bg-hero py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
        <div className="space-y-3">
          <Badge tone="sapphire">Global Trade Intelligence</Badge>
          <SectionHeader
            eyebrow="International Market & Export Stories"
            title="Ceylon Gemstones in the Global Market"
            description="Market insights, international buyer corridors, and export compliance strategies curated by the GDI Trade Desk."
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          <StatCard
            label="Ceylon Varieties"
            value="70+ Species"
            sublabel="Out of ~200 global gem varieties"
          />
          <StatCard
            label="Key Trade Shows"
            value="HK · Geneva"
            sublabel="FACETS Sri Lanka · Bangkok · Tucson"
          />
          <StatCard
            label="Unheated Premium"
            value="+45–120%"
            sublabel="Verified Ceylon origin & zero-heat"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {CORRIDORS.map((item) => (
            <div
              key={item.hub}
              className="gem-card gem-card-interactive p-7"
            >
              <Globe2 className="h-6 w-6 text-sapphire" />
              <h3 className="mt-4 font-display text-xl font-bold text-nearblack">
                {item.hub}
              </h3>
              <p className="mt-1 font-body text-xs font-bold uppercase tracking-wider text-cherry">
                {item.focus}
              </p>
              <p className="mt-3 font-body text-sm leading-relaxed text-steel">
                {item.notes}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 rounded-2xl border border-sapphire-ice/20 bg-navy p-8 text-white md:grid-cols-2">
          <div className="flex items-start gap-4">
            <Ship className="h-6 w-6 shrink-0 text-sapphire-ice" />
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Export Parcels &amp; Customs Valuation
              </h3>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-white/65">
                GDI trains exporters on insured air-freight parcel preparation,
                official Sri Lankan valuation sealing, and Carnet exhibition
                procedures.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Sparkles className="h-6 w-6 shrink-0 text-cherry-glow" />
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Direct Link to GDI Service Hub
              </h3>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-white/65">
                Academy alumni can book overseas delegation stalls through the
                &ldquo;Travel with World&rdquo; program in GDI Service Hub.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
