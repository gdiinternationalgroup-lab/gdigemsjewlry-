import { LiveFeedbackWall } from "@gdi/feedback-wall";
import { Badge, SectionHeader } from "@gdi/ui";

export default function OnlineShopPage() {
  return (
    <main>
      <section className="bg-hero py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-6 px-6 lg:px-12">
          <Badge tone="cherry">Platform 03 · Phase 3 Ready</Badge>
          <SectionHeader
            eyebrow="GDI 360° VR Online Shop"
            title="Lab-Certified Gemstones & Bespoke Sri Lankan Jewellery"
            description="The storefront is a preview only. Product listing, checkout, payment, orders, shipping and refunds are not available until a separately approved Phase 3 release."
          />
        </div>
      </section>
      <section className="bg-ash-light py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <LiveFeedbackWall initialPosts={[]} platformOrigin="shop" />
        </div>
      </section>
    </main>
  );
}
