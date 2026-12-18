import type { Metadata } from "next";
import { ShopfrontPage } from "@/components/ShopfrontPage";

export const metadata: Metadata = {
  title: "Gem & Jewelry Shop Preview",
  description:
    "A showroom-style preview of gem and jewellery category concepts. No product listings or purchasing workflows are available.",
};

export default function GemJewelryShopPage() {
  return <ShopfrontPage frontId="gem-jewelry" />;
}
