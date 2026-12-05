import { Landmark } from "lucide-react";
import { Badge, SectionHeader } from "@gdi/ui";

export default function GovernmentPage() {
  return (
    <div className="surface-ash-blue py-16 sm:py-20">
      <div className="mx-auto max-w-5xl space-y-10 px-6 lg:px-12">
        <div className="space-y-3">
          <Badge tone="sapphire">Regulatory &amp; Public Sector Desk</Badge>
          <SectionHeader
            eyebrow="Government & Industry Authorities"
            title="Sri Lankan Gem & Jewellery Regulatory Information"
            description="Central reference hub for statutory licensing, export compliance circulars, and national vocational accreditation updates."
          />
        </div>

        <div className="gem-card grid items-center gap-8 p-8 md:grid-cols-12 sm:p-10">
          <div className="md:col-span-5">
            <img
              src="/images/course-field-mining.jpg"
              alt="Sri Lanka Gem Regulatory & Field Inspection"
              className="aspect-[4/3] w-full rounded-2xl object-cover shadow-card"
            />
          </div>
          <div className="space-y-4 md:col-span-7">
            <Landmark className="h-9 w-9 text-sapphire" />
            <h2 className="font-display text-2xl font-bold text-nearblack">
              Government Regulatory Circulars — Coming Soon
            </h2>
            <p className="font-body text-sm leading-relaxed text-steel">
              This section is reserved for official National Gem &amp; Jewellery
              Authority (NGJA) licensing guides, TVEC NVQ circulars, and export
              customs bulletins managed via GDI Master OS.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
