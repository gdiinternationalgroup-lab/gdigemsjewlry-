import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Info, MapPin } from "lucide-react";
import { PUBLIC_EVENT_ANNOUNCEMENTS } from "@/lib/public-content";
import { PublicPageIntro } from "@/components/PublicPageIntro";

export const metadata: Metadata = {
  title: "Global Events and Announcements",
  description:
    "Verified public event announcements from the GDI Service Hub. No event dates or locations are published without approval.",
};

export default function GlobalEventsPage() {
  return (
    <main className="public-page public-page--service-hub">
      <div className="public-page__inner">
        <nav className="public-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/service-hub">Service Hub</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Global Events</span>
        </nav>
        <PublicPageIntro
          eyebrow="Service Hub · event announcements"
          title="Global Events"
          summary="A public information page for GDI event and exhibition announcements, when details have been verified and approved for publication."
        />

        <section className="public-content-section" aria-labelledby="event-announcements-heading">
          <div className="public-section-heading">
            <div><p className="public-eyebrow">Verified public information</p><h2 id="event-announcements-heading">Announcements</h2></div>
            <p>Dates, locations, hosts and participation details are shown only when confirmed for public use.</p>
          </div>
          {PUBLIC_EVENT_ANNOUNCEMENTS.length ? (
            <div className="public-event-list">
              {PUBLIC_EVENT_ANNOUNCEMENTS.map((announcement) => (
                <article className="public-event-card" key={`${announcement.title}-${announcement.date}`}>
                  <CalendarDays aria-hidden="true" />
                  <div><h3>{announcement.title}</h3><p>{announcement.summary}</p><span>{announcement.date}</span><span><MapPin aria-hidden="true" />{announcement.location}</span></div>
                </article>
              ))}
            </div>
          ) : (
            <div className="public-empty-state" role="status">
              <span className="public-empty-state__icon"><CalendarDays aria-hidden="true" /></span>
              <div>
                <h3>No verified public event announcements are available</h3>
                <p>No dates, venues, hosts, schedules or participation information are published here at this time.</p>
              </div>
            </div>
          )}
        </section>

        <aside className="public-editorial-note">
          <Info aria-hidden="true" />
          <div>
            <h2>Event information only</h2>
            <p>This page does not offer event registration, ticketing, bookings or reservations. No event is implied by the page or its category.</p>
          </div>
        </aside>

        <div className="public-page__end-actions">
          <Link href="/service-hub" className="public-text-link">Back to Service Hub <ArrowRight aria-hidden="true" /></Link>
          <Link href="/#contact" className="public-text-link">View published contact information <ArrowRight aria-hidden="true" /></Link>
        </div>
      </div>
    </main>
  );
}
