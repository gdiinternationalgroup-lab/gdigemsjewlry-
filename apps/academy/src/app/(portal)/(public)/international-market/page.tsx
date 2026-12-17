import { Globe2, Ship, Sparkles } from "lucide-react";
import { Badge, SectionHeader, StatCard } from "@gdi/ui";

const CORRIDORS = [
  {
    hub: "Geneva & Zurich",
    focus: "Unheated Royal Blue & Padparadscha Sapphires (3 ct+)",
    image: "/images/gem-blue-sapphire.jpg",
    notes:
      "Primary high-jewellery maison and auction corridor demanding Swiss lab origin dossiers (SSEF / Gübelin / GRS).",
  },
  {
    hub: "Bangkok & Chanthaburi",
    focus: "Precision Cutting, Calibrated Parcels & B2B Rough Trade",
    image: "/images/gem-cutting-lapidary.jpg",
    notes:
      "Asia's leading processing and trading hub for corundum, spinel, and chrysoberyl parcels sourced from Sri Lanka and East Africa.",
  },
  {
    hub: "Hong Kong & Shanghai",
    focus: "Collector Colored Stones & Couture Jewellery",
    image: "/images/global-gem-trade.jpg",
    notes:
      "Major international trade show gateway connecting Sri Lankan exporters with Asia-Pacific private collectors and retail groups.",
  },
];

export default function InternationalMarketPage() {
  return (
    <div className="surface-ash-blue py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
        <div className="gem-card grid items-center gap-8 p-7 lg:grid-cols-12 sm:p-10">
          <div className="space-y-3 lg:col-span-7">
            <Badge tone="sapphire">Market information preview</Badge>
            <SectionHeader
              eyebrow="International Market & Export Corridors"
              title="Ceylon Gemstones in the Global Luxury Market"
              description="Information about gem-market corridors and export-related context. This page does not provide trade, export, valuation, or booking services."
            />
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/global-gem-trade.jpg"
              alt="International Gem Show Pavilion"
              className="aspect-[16/10] w-full rounded-2xl object-cover shadow-card"
            />
          </div>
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

        <div className="grid gap-7 lg:grid-cols-3">
          {CORRIDORS.map((item) => (
            <div
              key={item.hub}
              className="gem-card gem-card-interactive overflow-hidden"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={item.image}
                  alt={item.hub}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-7">
                <div className="flex items-center gap-2 text-sapphire">
                  <Globe2 className="h-5 w-5" />
                  <h3 className="font-display text-xl font-bold text-nearblack">
                    {item.hub}
                  </h3>
                </div>
                <p className="mt-1.5 font-body text-xs font-extrabold uppercase tracking-wider text-cherry">
                  {item.focus}
                </p>
                <p className="mt-3 font-body text-sm leading-relaxed text-steel">
                  {item.notes}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="gem-card grid gap-6 p-8 md:grid-cols-2">
          <div className="flex items-start gap-4">
            <Ship className="h-6 w-6 shrink-0 text-sapphire" />
            <div>
              <h3 className="font-display text-lg font-bold text-nearblack">
                Export Parcels &amp; Customs Valuation
              </h3>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-steel">
                General information about parcel preparation and exhibition
                procedures only. This page does not provide training, valuation,
                or export services.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Sparkles className="h-6 w-6 shrink-0 text-cherry" />
            <div>
              <h3 className="font-display text-lg font-bold text-nearblack">
                Service Hub preview
              </h3>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-steel">
                The Service Hub is an informational preview. Service requests,
                quotations, and bookings are not available.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
