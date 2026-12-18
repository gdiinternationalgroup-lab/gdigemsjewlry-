import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Handshake, Info } from "lucide-react";
import { PARTNERSHIP_DEVELOPMENT_STEPS, PARTNERSHIP_MODELS } from "@/lib/public-content";
import { PublicPageIntro } from "@/components/PublicPageIntro";

export const metadata: Metadata = {
  title: "International Partnership Information",
  description:
    "Informational discussion models for possible gem and jewellery education and industry dialogue. No partners or agreements are announced.",
};

export default function InternationalPartnershipPage() {
  return (
    <main className="public-page public-page--service-hub">
      <div className="public-page__inner">
        <nav className="public-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/service-hub">Service Hub</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">International Partnership</span>
        </nav>
        <PublicPageIntro
          eyebrow="Partnership information · discussion concepts"
          title="International Partnership"
          summary="An informational starting point for considering education and industry dialogue in the gem and jewellery field. The models below are possibilities for discussion, not current GDI programs or signed relationships."
        />

        <aside className="public-availability-note public-availability-note--blue" aria-label="Partnership status">
          <Info aria-hidden="true" />
          <div>
            <h2>No partners or agreements are announced</h2>
            <p>No institution, organization, signed agreement, exchange, benefit, return, funding arrangement or active partnership is represented as existing. This page does not accept partnership applications or process proposals.</p>
          </div>
        </aside>

        <section className="public-content-section" aria-labelledby="partnership-models-heading">
          <div className="public-section-heading">
            <div><p className="public-eyebrow">Possible discussion formats</p><h2 id="partnership-models-heading">Partnership models</h2></div>
            <p>These examples describe subject areas only. They do not imply availability, commitment or a confirmed counterpart.</p>
          </div>
          <div className="public-card-grid public-card-grid--three">
            {PARTNERSHIP_MODELS.map((model, index) => (
              <article className="public-info-card" key={model.title}>
                <span className="public-info-card__index">0{index + 1}</span>
                <Handshake aria-hidden="true" className="public-info-card__icon" />
                <h3>{model.title}</h3>
                <p>{model.summary}</p>
                <small>{model.note}</small>
              </article>
            ))}
          </div>
        </section>

        <section className="public-content-section" aria-labelledby="partnership-development-heading">
          <div className="public-section-heading">
            <div><p className="public-eyebrow">For information only</p><h2 id="partnership-development-heading">Considerations for future development</h2></div>
            <p>A planning outline, not an active process, approval pathway or offer.</p>
          </div>
          <ol className="partnership-development-list">
            {PARTNERSHIP_DEVELOPMENT_STEPS.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true">0{index + 1}</span>
                <div><h3>{step.title}</h3><p>{step.description}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <div className="public-page__end-actions">
          <Link href="/service-hub" className="public-text-link">Back to Service Hub <ArrowRight aria-hidden="true" /></Link>
          <Link href="/#contact" className="public-text-link">View published contact information <ArrowRight aria-hidden="true" /></Link>
        </div>
      </div>
    </main>
  );
}
