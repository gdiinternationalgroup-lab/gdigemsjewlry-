import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, Info, MapPin } from "lucide-react";
import { PublicPageIntro } from "@/components/PublicPageIntro";

export const metadata: Metadata = {
  title: "Service Hub Overview",
  description:
    "Informational pages for partnership models, verified event announcements, and educational or industry tour topics. No service, booking or reservation workflows are available.",
};

const serviceAreas = [
  {
    href: "/service-hub/international-partnership",
    title: "International Partnership",
    eyebrow: "Discussion models",
    description: "An overview of possible education and industry dialogue formats. No partners, agreements or active programs are announced.",
    Icon: Building2,
    className: "public-service-card--partnership",
  },
  {
    href: "/service-hub/global-events",
    title: "Global Events",
    eyebrow: "Announcements",
    description: "A public place for event details only after dates, locations and other facts have been verified and approved.",
    Icon: CalendarDays,
    className: "public-service-card--events",
  },
  {
    href: "/service-hub/global-tours",
    title: "Global Tours",
    eyebrow: "Educational information",
    description: "Informational tour themes connected to the supplied course guide. No visit, venue, schedule or reservation is available.",
    Icon: MapPin,
    className: "public-service-card--tours",
  },
];

export default function ServiceHubPortalPage() {
  return (
    <main className="public-page public-page--service-hub">
      <div className="public-page__inner">
        <PublicPageIntro
          eyebrow="Platform 02 · informational overview"
          title="Gem and Jewelry Service Hub"
          summary="Explore information about partnership concepts, event announcements and educational or industry tour topics across the gem and jewellery field."
        />

        <aside className="public-availability-note public-availability-note--blue" aria-label="Service Hub availability">
          <Info aria-hidden="true" />
          <div>
            <h2>Information only — no workflows are available</h2>
            <p>This public Service Hub does not process service requests, applications, bookings, quotations, payments or reservations. No current service availability is implied.</p>
          </div>
        </aside>

        <section className="public-content-section" aria-labelledby="service-areas-heading">
          <div className="public-section-heading">
            <div><p className="public-eyebrow">Explore the Service Hub</p><h2 id="service-areas-heading">Three information areas</h2></div>
            <p>Each page distinguishes future-facing concepts from verified public announcements.</p>
          </div>
          <div className="public-service-grid">
            {serviceAreas.map(({ href, title, eyebrow, description, Icon, className }) => (
              <Link href={href} key={href} className={`public-service-card ${className}`}>
                <span className="public-service-card__icon"><Icon aria-hidden="true" /></span>
                <span className="public-service-card__eyebrow">{eyebrow}</span>
                <strong>{title}</strong>
                <span className="public-service-card__description">{description}</span>
                <span className="public-service-card__link">Read information <ArrowRight aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </section>

        <aside className="public-editorial-note">
          <h2>Working from verified information</h2>
          <p>No partners, signed agreements, benefits, event schedules, tour availability or commercial outcomes are asserted on these pages. Public information will be added only when GDI provides verified details for publication.</p>
          <Link href="/#contact" className="public-text-link">View published contact information <ArrowRight aria-hidden="true" /></Link>
        </aside>
      </div>
    </main>
  );
}
