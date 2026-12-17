import Link from "next/link";
import { Award, CheckCircle2, GraduationCap, ShieldCheck } from "lucide-react";
import { Badge, SectionHeader } from "@gdi/ui";
import { AdmissionsLink } from "@/components/AdmissionsLink";

const PATHWAYS = [
  {
    level: "Stage 01 · Certificate & NVQ Level 3",
    title: "Foundational Gem Identification & Rough Sorting",
    image: "/images/academy-lab.jpg",
    points: [
      "10x triplet loupe, polariscope, refractometer, and hydrostatic SG testing",
      "Crystal habits of Ceylon sapphire, ruby, spinel, chrysoberyl, and garnet",
      "Alluvial rough parcel sorting and yield estimation",
    ],
  },
  {
    level: "Stage 02 · NVQ Level 4",
    title: "Applied Gemology, Lapidary & Fine Jewellery Valuation",
    image: "/images/gem-cutting-lapidary.jpg",
    points: [
      "Precision faceting angles, pavilion optics, and window/extinction correction",
      "Precious metal assaying and mounted gemstone weight/grade appraisal",
      "International color nomenclature (Royal Blue, Cornflower, Padparadscha)",
    ],
  },
  {
    level: "Stage 03 · NVQ Level 5 Diploma → Masters Pathway",
    title: "Advanced Spectroscopy, Treatment Detection & Global Trade",
    image: "/images/graduation-diploma.jpg",
    points: [
      "FTIR, UV-Vis-NIR, and photomicrography of low-heat & beryllium diffusion",
      "Geographic origin determination (Sri Lanka, Madagascar, Myanmar, Kashmir)",
      "Credit articulation toward postgraduate & international fellowship credentials",
    ],
  },
];

export default function AcademicPage() {
  return (
    <div className="surface-ash-blue space-y-16 pb-20">
      <section className="relative overflow-hidden border-b border-sapphire/15 py-16">
        <img
          src="/images/graduation-diploma.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.10]"
        />
        <div className="relative mx-auto max-w-7xl space-y-10 px-6 lg:px-12">
          <Badge tone="sapphire">International Academic Framework</Badge>
          <SectionHeader
            eyebrow="Certifications · NVQ Levels · Masters Pathway"
            title="Accredited Gemological & Jewellery Progression"
            description="GDI Gems & Jewellery Academy aligns Sri Lankan vocational standards with international gemological laboratory rigor."
            action={
              <AdmissionsLink className="btn-gem-red">
                <GraduationCap className="h-4 w-4" /> Apply Now
              </AdmissionsLink>
            }
          />

          <div className="grid gap-7 lg:grid-cols-3">
            {PATHWAYS.map((stage) => (
              <div
                key={stage.level}
                className="gem-card gem-card-interactive flex flex-col overflow-hidden"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={stage.image}
                    alt={stage.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-7">
                  <p className="font-body text-xs font-extrabold uppercase tracking-widest text-cherry">
                    {stage.level}
                  </p>
                  <h3 className="mt-2.5 font-display text-xl font-bold text-nearblack">
                    {stage.title}
                  </h3>
                  <ul className="mt-4 space-y-3 font-body text-sm text-steel">
                    {stage.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sapphire" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="gem-card grid gap-6 p-8 md:grid-cols-2 sm:p-10">
          <div className="flex items-start gap-4">
            <Award className="h-8 w-8 shrink-0 text-sapphire" />
            <div>
              <h3 className="font-display text-lg font-bold text-nearblack">
                Course information
              </h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-steel">
                Review the Academy catalogue for course descriptions and
                formats currently published on this site. This overview does
                not verify enrollment eligibility or credential availability.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <ShieldCheck className="h-8 w-8 shrink-0 text-cherry" />
            <div>
              <h3 className="font-display text-lg font-bold text-nearblack">
                Service Hub preview
              </h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-steel">
                The Service Hub is an informational preview. It does not accept
                lab requests, quotations, bookings, or export-service inquiries.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
