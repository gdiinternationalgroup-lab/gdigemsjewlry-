import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { SHOP_FRONTS, SHOP_PRODUCTS } from "@/lib/public-content";
import { PublicPageIntro } from "@/components/PublicPageIntro";

export function ShopfrontPage({ frontId }: { frontId: string }) {
  const front = SHOP_FRONTS.find((entry) => entry.id === frontId);
  if (!front) return null;

  const products = SHOP_PRODUCTS.filter((product) =>
    front.categories.some((category) => category.id === product.categoryId),
  );

  return (
    <main className="public-page public-page--shop">
      <div className="public-page__inner">
        <nav className="public-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/shop">Online Store</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{front.title}</span>
        </nav>
        <PublicPageIntro
          eyebrow="Store preview · purchasing unavailable"
          title={front.title}
          summary={front.description}
          tone="cherry"
        />

        <aside className="public-availability-note" aria-label="Store availability">
          <Info aria-hidden="true" />
          <div>
            <h2>Purchasing is unavailable</h2>
            <p>{front.note} Checkout, payment, order placement, shipping and returns are disabled. This preview does not collect payment or order details.</p>
          </div>
        </aside>

        <section className="public-content-section" aria-labelledby="showroom-categories-heading">
          <div className="public-section-heading">
            <div>
              <p className="public-eyebrow">Category concepts</p>
              <h2 id="showroom-categories-heading">Showroom categories</h2>
            </div>
            <p>These labels organize a possible storefront only; they do not confirm a product, seller, stock or specification.</p>
          </div>
          <div className="shop-category-grid">
            {front.categories.map((category, index) => (
              <article className="shop-category-card" key={category.id}>
                <div className="shop-category-card__image">
                  <Image
                    src={category.image}
                    alt={category.imageAlt}
                    fill
                    sizes="(max-width: 700px) 100vw, (max-width: 1080px) 50vw, 33vw"
                    loading="lazy"
                  />
                  <span className="shop-category-card__index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="shop-category-card__image-note">Illustrative</span>
                </div>
                <div className="shop-category-card__copy">
                  <h3>{category.title}</h3>
                  <p>{category.description}</p>
                  <small>{category.imageNote}</small>
                </div>
              </article>
            ))}
          </div>
        </section>

        {products.length > 0 ? (
          <section className="public-content-section" aria-labelledby="products-heading">
            <div className="public-section-heading">
              <div><p className="public-eyebrow">Verified details only</p><h2 id="products-heading">Product information</h2></div>
            </div>
            <div className="shop-product-grid">
              {products.map((product) => (
                <article className="shop-product-card" key={product.id}>
                  <span className="shop-product-card__category">{front.categories.find((category) => category.id === product.categoryId)?.title}</span>
                  <h3>{product.title}</h3>
                  <p>{product.description}</p>
                  {product.price ? <p className="shop-product-card__fact">Published price: {product.price}</p> : null}
                  {product.availability ? <p className="shop-product-card__fact">Availability: {product.availability}</p> : null}
                  {product.specifications?.length ? (
                    <ul>{product.specifications.map((specification) => <li key={specification}>{specification}</li>)}</ul>
                  ) : null}
                  <p className="shop-product-card__disabled">Purchasing is not available on this site.</p>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="shop-products-empty" aria-label="Product listings">
            <p className="public-eyebrow">Product listings</p>
            <h2>No products are listed</h2>
            <p>Products, prices, availability and technical details will not appear until GDI provides and approves them for publication.</p>
          </section>
        )}

        <div className="public-page__end-actions">
          <Link href="/shop" className="public-text-link">Back to Online Store overview <ArrowRight aria-hidden="true" /></Link>
          <Link href="/#contact" className="public-text-link">View published contact information <ArrowRight aria-hidden="true" /></Link>
        </div>
      </div>
    </main>
  );
}
