import { Cpu, Leaf, TrendingUp } from "lucide-react";
import { Badge, SectionHeader } from "@gdi/ui";

const PILLARS = [
  {
    icon: Leaf,
    image: "/images/course-field-mining.jpg",
    title: "Ethical Mine-to-Market Provenance",
    text: "Traditional low-impact shaft mining in Ratnapura and Elahera coupled with land rehabilitation gives Ceylon sapphires a decisive ESG advantage with global luxury houses.",
  },
  {
    icon: Cpu,
    image: "/images/gem-spectroscopy-tech.jpg",
    title: "360° VR Inspection & Digital Passports",
    text: "High-resolution 360° macro crystal imaging lets overseas collectors inspect internal silk, color zoning, and facet symmetry before insured dispatch.",
  },
  {
    icon: TrendingUp,
    image: "/images/jewellery-design-cad.jpg",
    title: "Domestic Lapidary & CAD Value Retention",
    text: "Training Sri Lankan youth in CAD jewellery manufacturing and international-standard faceting multiplies export value retained within the national economy.",
  },
];

export default function FuturePage() {
  return (
    <div className="surface-ash-blue py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-12">
        <div className="space-y-3">
          <Badge tone="sapphire">2027–2035 Industry Outlook</Badge>
          <SectionHeader
            eyebrow="Future of Sri Lankan & Global Gems"
            title="Next-Generation Gemology & Value-Added Trade"
            description="How Sri Lanka is transitioning from rough stone exports to precision lapidary, lab-certified provenance, and immersive 360° VR digital commerce."
          />
        </div>

        <div className="grid gap-7 lg:grid-cols-3">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="gem-card gem-card-interactive overflow-hidden"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-7">
                  <Icon className="h-6 w-6 text-sapphire" />
                  <h3 className="mt-3 font-display text-xl font-bold text-nearblack">
                    {p.title}
                  </h3>
                  <p className="mt-2.5 font-body text-[15px] leading-relaxed text-steel">
                    {p.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
