import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { Badge } from "@gdi/ui";

export default function OnlineShopPage() {
  return (
    <main className="min-h-[70vh] bg-gradient-to-b from-white to-ash-light py-16 sm:py-24">
      <section className="mx-auto max-w-5xl px-6 lg:px-12">
        <div className="max-w-3xl space-y-6">
          <Badge tone="cherry">Platform 03 · Coming Soon</Badge>
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em] text-nearblack sm:text-5xl">
            Online Store — Coming Soon
          </h1>
          <p className="text-base leading-8 text-steel sm:text-lg">
            This is a concept preview, not a storefront. No gemstones or jewellery
            are listed for sale, and no product, stock, certification, or price
            information is being offered here.
          </p>
        </div>

        <aside
          aria-label="Shop availability"
          className="mt-10 flex gap-4 rounded-2xl border border-cherry/20 bg-white p-6 shadow-sm sm:p-8"
        >
          <Info aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-cherry" />
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-nearblack">
              Shopping workflows are unavailable
            </h2>
            <p className="text-sm leading-7 text-steel">
              Product inquiries, orders, checkout, payment, shipping, returns,
              and refunds are not available here. This preview does not collect
              contact or payment details.
            </p>
          </div>
        </aside>

        <Link href="/" className="btn-gem-blue mt-8 inline-flex">
          Return to GDI Home <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
