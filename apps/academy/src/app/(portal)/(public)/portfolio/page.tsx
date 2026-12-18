import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { PORTFOLIO_CATEGORIES } from "@/lib/public-content";
import { PublicPageIntro } from "@/components/PublicPageIntro";

export const metadata: Metadata = {
  title: "GDI Portfolio and Galleries",
  description:
    "Public portfolio categories for Academy activities, practical training, gem and jewellery work, events, international activities, projects, photos and video.",
};

export default function PortfolioPage() {
  return (
    <main className="public-page public-page--portfolio">
      <div className="public-page__inner">
        <PublicPageIntro
          eyebrow="GDI portfolio · public gallery"
          title="Portfolio and Galleries"
          summary="Browse the public categories prepared for GDI activities and work. Each gallery will show media only after ownership, public-use permission, context and captions have been approved."
        />

        <aside className="public-availability-note public-availability-note--blue" aria-label="Portfolio media policy">
          <Info aria-hidden="true" />
          <div>
            <h2>Only approved public media belongs here</h2>
            <p>No owner-approved portfolio media has been supplied for these categories yet. Existing course images are explicitly illustrative and are not used as evidence of GDI work; private student images are not displayed.</p>
          </div>
        </aside>

        <nav className="portfolio-category-index" aria-label="Portfolio categories">
          <p className="public-eyebrow">Gallery categories</p>
          <div>
            {PORTFOLIO_CATEGORIES.map((category) => <a key={category.id} href={`#${category.id}`}>{category.title}</a>)}
          </div>
        </nav>

        <PortfolioGallery categories={PORTFOLIO_CATEGORIES} />

        <aside className="public-editorial-note">
          <h2>Context and accessibility</h2>
          <p>When approved media is added, each item will include a useful caption and accessible description. Image and video previews are designed to open with keyboard-accessible controls; videos will not autoplay.</p>
          <Link href="/#contact" className="public-text-link">View published contact information <ArrowRight aria-hidden="true" /></Link>
        </aside>
      </div>
    </main>
  );
}
