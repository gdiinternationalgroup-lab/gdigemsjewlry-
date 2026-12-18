import type { Metadata } from "next";
import { ShopfrontPage } from "@/components/ShopfrontPage";

export const metadata: Metadata = {
  title: "Machines, Equipment & Materials Shop Preview",
  description:
    "A showroom-style preview of equipment and materials category concepts. No products, specifications, prices, stock or purchasing workflows are available.",
};

export default function MachinesEquipmentMaterialsShopPage() {
  return <ShopfrontPage frontId="machines-equipment-materials" />;
}
