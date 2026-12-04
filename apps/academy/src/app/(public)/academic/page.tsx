import Link from "next/link";
import { Award, CheckCircle2, GraduationCap, ShieldCheck } from "lucide-react";
import { Badge, SectionHeader } from "@gdi/ui";

const PATHWAYS = [
  {
    level: "Stage 01 · Certificate & NVQ Level 3",
    title: "Foundational Gem Identification & Rough Sorting",
    points: [
      "10x triplet loupe, polariscope, refractometer, and hydrostatic SG testing",
      "Crystal habits of Ceylon sapphire, ruby, spinel, chrysoberyl, and garnet",
      "Alluvial rough parcel sorting and yield estimation",
    ],
  },
  {
    level: "Stage 02 · NVQ Level 4",
    title: "Applied Gemology, Lapidary & Fine Jewellery Valuation",
    points: [
      "Precision faceting angles, pavilion optics, and window/extinction correction",
      "Precious metal assaying and mounted gemstone weight/grade appraisal",
      "International color nomenclature (Royal Blue, Cornflower, Padparadscha)",
    ],
  },
  {
    level: "Stage 03 · NVQ Level 5 Diploma → Masters Pathway",
    title: "Advanced Spectroscopy, Treatment Detection & Global Trade",
    points: [
      "FTIR, UV-Vis-NIR, and photomicrography of low-heat & beryllium diffusion",
      "Geographic origin determination (Sri Lanka, Madagascar, Myanmar, Kashmir)",
      "Credit articulation toward postgraduate & international fellowship credentials",
    ],
  },
];

export default function AcademicPage() {
  return (
    <div className="space-y-20 pb-20">
      <section className="bg-hero py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-6 lg:px-12">
          <Badge tone="sapphire">Academic Framework</Badge>
          <SectionHeader
            eyebrow="Certifications · NVQ Levels · Masters Pathway"
            title="Accredited Gemological Progression"
            description="GDI Gems & Jewellery Academy aligns Sri Lankan vocational standards with international gemological laboratory rigor."
            action={
              <Link href="/register" className="btn-gem-red">
                <GraduationCap className="h-4 w-4" /> Apply Now
              </Link>
            }
          />

          <div className="grid gap-6 lg:grid-cols-3">
            {PATHWAYS.map((stage) => (
              <div
                key={stage.level}
                className="gem-card gem-card-interactive flex flex-col justify-between p-7"
              >
                <div>
                  <p className="font-body text-xs font-bold uppercase tracking-widest text-cherry">
                    {stage.level}
                  </p>
                  <h3 className="mt-3 font-display text-xl font-bold text-nearblack">
                    {stage.title}
                  </h3>
                  <ul className="mt-5 space-y-3 font-body text-sm text-steel">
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
        <div className="grid gap-6 rounded-2xl border border-sapphire-ice/20 bg-navy p-8 text-white md:grid-cols-2 sm:p-10">
          <div className="flex items-start gap-4">
            <Award className="h-7 w-7 shrink-0 text-sapphire-ice" />
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Industry-Recognized Laboratory Credentials
              </h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-white/65">
                Every diploma candidate logs verified microscope hours tracked
                via daily QR classroom attendance in GDI Master OS.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <ShieldCheck className="h-7 w-7 shrink-0 text-cherry-glow" />
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Direct Articulation to Service Hub &amp; Global Labs
              </h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-white/65">
                Top graduates transition directly into GDI certification labs,
                international export desks, and global auction houses.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
