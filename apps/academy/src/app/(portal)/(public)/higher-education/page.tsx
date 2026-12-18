import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, GraduationCap, ShieldAlert } from "lucide-react";
import { COURSE_CATEGORIES, COURSES } from "@/lib/courses";
import { PublicPageIntro } from "@/components/PublicPageIntro";

export const metadata: Metadata = {
  title: "Higher Education Pathway Information",
  description:
    "Informational guidance using the supplied GDI course outlines. No higher-education award, accreditation, university affiliation or formal progression pathway is claimed.",
};

const pathwayChecks = [
  {
    title: "Explore the published subject outlines",
    description: "Use the supplied course guide to identify gemmology, trade, lapidary, jewellery design, production, setting and finishing topics of interest.",
  },
  {
    title: "Compare requirements with your intended next step",
    description: "Ask the relevant education provider directly about entry requirements, credit transfer, recognition, language, assessment and current admissions information.",
  },
  {
    title: "Confirm claims with the awarding institution",
    description: "Verify any qualification, accreditation, progression or recognition claim with the institution responsible before making a decision.",
  },
];

export default function HigherEducationPage() {
  return (
    <main className="public-page public-page--academy">
      <div className="public-page__inner">
        <PublicPageIntro
          eyebrow="Academy · pathway information"
          title="Higher Education Pathways"
          summary="Use the existing GDI course information as a starting point for academic exploration, then confirm requirements and recognition directly with any institution you are considering."
        />

        <aside className="public-availability-note" aria-label="Higher education information status">
          <ShieldAlert aria-hidden="true" />
          <div>
            <h2>No formal pathway or qualification is confirmed</h2>
            <p>The supplied guide does not document a higher-education award, accreditation, university affiliation, credit transfer or formal progression route. This page is informational only and does not promise admissions or academic recognition.</p>
          </div>
        </aside>

        <section className="public-content-section" aria-labelledby="current-academic-info-heading">
          <div className="public-section-heading">
            <div><p className="public-eyebrow">Existing academic source</p><h2 id="current-academic-info-heading">Start with the supplied course guide</h2></div>
            <p>Course details are preserved from the source materials and remain subject to the notices on each page.</p>
          </div>
          <div className="higher-education-facts">
            <div className="higher-education-facts__count"><GraduationCap aria-hidden="true" /><strong>{COURSES.length}</strong><span>proposed course outlines</span></div>
            <div className="higher-education-facts__subjects"><h3>Subject areas in the guide</h3><ul>{COURSE_CATEGORIES.map((category) => <li key={category}>{category}</li>)}</ul></div>
          </div>
          <div className="public-page__end-actions">
            <Link href="/courses" className="public-text-link">Review all course outlines <ArrowRight aria-hidden="true" /></Link>
            <Link href="/academic" className="public-text-link">Read academic information notes <ArrowRight aria-hidden="true" /></Link>
          </div>
        </section>

        <section className="public-content-section" aria-labelledby="pathway-checks-heading">
          <div className="public-section-heading">
            <div><p className="public-eyebrow">Independent verification</p><h2 id="pathway-checks-heading">Questions to check along a pathway</h2></div>
            <p>These are general information checks, not a GDI admissions or advising service.</p>
          </div>
          <ol className="partnership-development-list">
            {pathwayChecks.map((item, index) => (
              <li key={item.title}>
                <span aria-hidden="true">0{index + 1}</span>
                <div><h3>{item.title}</h3><p>{item.description}</p></div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
