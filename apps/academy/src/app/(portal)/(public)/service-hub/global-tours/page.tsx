import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info, MapPin } from "lucide-react";
import { TOUR_DISCUSSION_THEMES } from "@/lib/public-content";
import { PublicPageIntro } from "@/components/PublicPageIntro";

export const metadata: Metadata = {
  title: "Educational and Industry Tour Information",
  description:
    "Informational tour themes drawn from the supplied GDI course guide. No tours, dates, venues, bookings or reservations are offered.",
};

export default function GlobalToursPage() {
  return (
    <main className="public-page public-page--service-hub">
      <div className="public-page__inner">
        <nav className="public-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/service-hub">Service Hub</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Global Tours</span>
        </nav>
        <PublicPageIntro
          eyebrow="Service Hub · educational information"
          title="Global Tours"
          summary="Explore educational topics that could inform future gem and jewellery industry or learning-tour descriptions. The themes below are based on subject areas in the supplied course guide, not scheduled tour offerings."
        />

        <aside className="public-availability-note public-availability-note--blue" aria-label="Tour availability">
          <Info aria-hidden="true" />
          <div>
            <h2>No tours or reservations are available</h2>
            <p>No destination, host, venue, date, itinerary, price or tour capacity is published. This page does not accept bookings or reservations.</p>
          </div>
        </aside>

        <section className="public-content-section" aria-labelledby="tour-themes-heading">
          <div className="public-section-heading">
            <div><p className="public-eyebrow">Informational themes only</p><h2 id="tour-themes-heading">Topics for future tour information</h2></div>
            <p>The subject references below come from the course-guide topics; they do not describe a current visit or facility.</p>
          </div>
          <div className="public-card-grid public-card-grid--three">
            {TOUR_DISCUSSION_THEMES.map((theme, index) => (
              <article className="public-info-card public-info-card--tour" key={theme.title}>
                <span className="public-info-card__index">0{index + 1}</span>
                <MapPin aria-hidden="true" className="public-info-card__icon" />
                <h3>{theme.title}</h3>
                <p>{theme.summary}</p>
                <small>Informational topic · not a scheduled tour</small>
              </article>
            ))}
          </div>
        </section>

        <aside className="public-editorial-note">
          <h2>Safe, accurate tour information</h2>
          <p>Any future description would require GDI approval of the destination, access, host, safety information, dates and permissions before publication. No educational service, venue access or outcome is promised here.</p>
          <Link href="/courses" className="public-text-link">Review the supplied course guide <ArrowRight aria-hidden="true" /></Link>
        </aside>

        <div className="public-page__end-actions">
          <Link href="/service-hub" className="public-text-link">Back to Service Hub <ArrowRight aria-hidden="true" /></Link>
          <Link href="/#contact" className="public-text-link">View published contact information <ArrowRight aria-hidden="true" /></Link>
        </div>
      </div>
    </main>
  );
}
