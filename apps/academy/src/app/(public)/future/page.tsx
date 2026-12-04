import { Cpu, Leaf, TrendingUp } from "lucide-react";
import { Badge, SectionHeader } from "@gdi/ui";

export default function FuturePage() {
  return (
    <div className="bg-ash-light py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
        <div className="space-y-3">
          <Badge tone="sapphire">2027–2035 Industry Outlook</Badge>
          <SectionHeader
            eyebrow="Future of Sri Lankan & Global Gems"
            title="Next-Generation Gemology & Value-Added Trade"
            description="How Sri Lanka is transitioning from rough stone exports to precision lapidary, lab-certified provenance, and immersive 360° VR digital commerce."
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="gem-card gem-card-interactive p-7">
            <Leaf className="h-7 w-7 text-emerald-600" />
            <h3 className="mt-4 font-display text-xl font-bold text-nearblack">
              Ethical Mine-to-Market Provenance
            </h3>
            <p className="mt-3 font-body text-[15px] leading-relaxed text-steel">
              Traditional low-impact shaft mining in Ratnapura and Elahera
              coupled with land rehabilitation gives Ceylon sapphires a decisive
              ESG advantage with global luxury houses.
            </p>
          </div>

          <div className="gem-card gem-card-interactive p-7">
            <Cpu className="h-7 w-7 text-sapphire" />
            <h3 className="mt-4 font-display text-xl font-bold text-nearblack">
              360° VR Inspection &amp; Digital Passports
            </h3>
            <p className="mt-3 font-body text-[15px] leading-relaxed text-steel">
              High-resolution 360° macro crystal imaging lets overseas
              collectors inspect internal silk, color zoning, and facet symmetry
              before insured dispatch.
            </p>
          </div>

          <div className="gem-card gem-card-interactive p-7">
            <TrendingUp className="h-7 w-7 text-cherry" />
            <h3 className="mt-4 font-display text-xl font-bold text-nearblack">
              Domestic Value Retention
            </h3>
            <p className="mt-3 font-body text-[15px] leading-relaxed text-steel">
              Training Sri Lankan youth in CAD jewellery manufacturing and
              international-standard faceting multiplies export value retained
              within the national economy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
