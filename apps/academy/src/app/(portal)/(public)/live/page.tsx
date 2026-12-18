import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info, Radio } from "lucide-react";
import { VERIFIED_PUBLIC_UPDATES } from "@/lib/public-content";
import { PublicPageIntro } from "@/components/PublicPageIntro";

export const metadata: Metadata = {
  title: "Live Public Updates",
  description:
    "Verified public announcements and updates only. No real-time gem market prices, inventory or activity are shown.",
};

export default function LivePage() {
  return (
    <main className="public-page public-page--live">
      <div className="public-page__inner">
        <PublicPageIntro
          eyebrow="GDI · verified public notices"
          title="Live"
          summary="A home for approved GDI announcements, updates and news. Items appear only when their source and publication details have been verified."
        />

        <aside className="public-availability-note public-availability-note--blue" aria-label="Live feed status">
          <Info aria-hidden="true" />
          <div>
            <h2>This is not a real-time market feed</h2>
            <p>No live gem prices, trading activity, stock, market status or real-time updates are displayed. No current status is implied when this page is empty.</p>
          </div>
        </aside>

        <section className="public-content-section" aria-labelledby="public-updates-heading">
          <div className="public-section-heading">
            <div><p className="public-eyebrow">Verified announcements only</p><h2 id="public-updates-heading">Public updates</h2></div>
            <Radio aria-hidden="true" className="public-section-heading__icon" />
          </div>
          {VERIFIED_PUBLIC_UPDATES.length ? (
            <div className="public-update-list">
              {VERIFIED_PUBLIC_UPDATES.map((update) => (
                <article className="public-update-card" key={update.id}>
                  <time dateTime={update.publishedDate}>{update.publishedDate}</time>
                  <h3>{update.title}</h3>
                  <p>{update.summary}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="public-empty-state" role="status">
              <span className="public-empty-state__icon"><Radio aria-hidden="true" /></span>
              <div>
                <h3>No verified public updates are published yet</h3>
                <p>This page will remain quiet until an approved announcement or update is ready to publish.</p>
              </div>
            </div>
          )}
        </section>

        <aside className="public-editorial-note">
          <h2>Market information is separate</h2>
          <p>The existing market information page remains available as a review notice; it is not a price service, trading feed or valuation tool.</p>
          <Link href="/international-market" className="public-text-link">Read the market information notice <ArrowRight aria-hidden="true" /></Link>
        </aside>
      </div>
    </main>
  );
}
