import type { Metadata } from "next";
import AcademyHomeClient from "@/components/AcademyHomeClient";

export const metadata: Metadata = {
  title: "Academy Overview",
  description:
    "Explore twelve proposed GDI Academy gemmology and jewellery course outlines prepared for private academic review.",
};

export default function AcademyPage() {
  return <AcademyHomeClient />;
}
