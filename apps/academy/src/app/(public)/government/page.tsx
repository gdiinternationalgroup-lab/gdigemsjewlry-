import { Landmark } from "lucide-react";
import { Badge, SectionHeader } from "@gdi/ui";

export default function GovernmentPage() {
  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-5xl space-y-10 px-6 lg:px-12">
        <div className="space-y-3">
          <Badge tone="silver">Regulatory &amp; Public Sector Desk</Badge>
          <SectionHeader
            eyebrow="Government & Industry Authorities"
            title="Sri Lankan Gem & Jewellery Regulatory Information"
            description="Central reference hub for statutory licensing, export compliance circulars, and national vocational accreditation updates."
          />
        </div>

        <div className="gem-card p-12 text-center">
          <Landmark className="mx-auto h-10 w-10 text-sapphire" />
          <h2 className="mt-4 font-display text-2xl font-bold text-nearblack">
            Government Portal Module — Coming Soon
          </h2>
          <p className="mx-auto mt-2 max-w-xl font-body text-sm leading-relaxed text-steel">
            This section is reserved for official National Gem &amp; Jewellery
            Authority (NGJA) licensing guides, TVEC NVQ circulars, and export
            customs bulletins managed via GDI Master OS.
          </p>
        </div>
      </div>
    </div>
  );
}
