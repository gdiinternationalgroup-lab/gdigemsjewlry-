import { LiveFeedbackWall } from "@gdi/feedback-wall";
import { Badge, SectionHeader } from "@gdi/ui";

export default function ServiceHubPage() {
  return (
    <main>
      <section className="bg-hero py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-6 px-6 lg:px-12">
          <Badge tone="sapphire">Platform 02 · Phase 2 Ready</Badge>
          <SectionHeader
            eyebrow="GDI Service Hub"
            title="Gem Testing, Certification, Lapidary & Overseas Shows"
            description="Service information preview only. Service requests, booking, quotations, payment and request tracking are not available until a separately approved Phase 2 release."
          />
        </div>
      </section>
      <section className="bg-ash-light py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <LiveFeedbackWall initialPosts={[]} platformOrigin="service-hub" />
        </div>
      </section>
    </main>
  );
}
