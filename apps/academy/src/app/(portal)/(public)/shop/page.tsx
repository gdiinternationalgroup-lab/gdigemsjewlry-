import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { SHOP_FRONTS } from "@/lib/public-content";
import { PublicPageIntro } from "@/components/PublicPageIntro";

export const metadata: Metadata = {
  title: "Online Store Preview",
  description:
    "Explore two showroom-style GDI Online Store category previews. No products, pricing, stock, checkout, payment or order workflow is available.",
};

export default function OnlineGemShopPage() {
  return (
    <main className="public-page public-page--store">
      <div className="public-page__inner">
        <PublicPageIntro
          eyebrow="Platform 03 · showroom preview"
          title="GDI Online Store"
          summary="Explore two distinct category areas: a Gem & Jewelry Shop and a Machines, Equipment & Materials Shop. This is an informational showroom concept, not a live storefront."
          tone="cherry"
        />

        <aside className="public-availability-note" aria-label="Shop availability">
          <Info aria-hidden="true" />
          <div>
            <h2>Purchasing is unavailable</h2>
            <p>No products, stock, prices or specifications are listed. Checkout, payment, order placement, shipping and returns are disabled; this site does not collect order or payment details.</p>
          </div>
        </aside>

        <section className="public-content-section" aria-labelledby="storefronts-heading">
          <div className="public-section-heading">
            <div><p className="public-eyebrow">Two independent showroom sections</p><h2 id="storefronts-heading">Choose a shop area</h2></div>
            <p>Each area has its own page and category structure. Category labels are concepts only, not evidence of current inventory.</p>
          </div>
          <div className="shopfront-grid">
            {SHOP_FRONTS.map((front, index) => {
              const visual = front.categories[0];
              return (
                <Link href={front.href} key={front.id} className={`shopfront-card shopfront-card--${front.id}`}>
                  <span className="shopfront-card__visual">
                    {visual ? <Image src={visual.image} alt={visual.imageAlt} fill sizes="(max-width: 700px) 100vw, 50vw" loading="lazy" /> : null}
                    <span className="shopfront-card__visual-wash" aria-hidden="true" />
                    <span className="shopfront-card__serial">SHOWROOM · 0{index + 1}</span>
                    <span className="shopfront-card__visual-note">Illustrative imagery</span>
                  </span>
                  <span className="shopfront-card__copy">
                    <span className="shopfront-card__eyebrow">Category preview · no purchasing</span>
                    <strong>{front.title}</strong>
                    <span>{front.description}</span>
                    <span className="shopfront-card__categories">{front.categories.map((category) => <span key={category.id}>{category.title}</span>)}</span>
                    <span className="shopfront-card__link">Explore this shop area <ArrowRight aria-hidden="true" /></span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="shop-preview-footnote">
          <Info aria-hidden="true" />
          <p>All images are illustrative references, not verified GDI stock or product listings. Product descriptions, prices, availability and specifications are not being offered here.</p>
        </div>
      </div>
    </main>
  );
}
