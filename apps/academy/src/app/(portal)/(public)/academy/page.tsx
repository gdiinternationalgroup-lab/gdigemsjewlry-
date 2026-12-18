import type { Metadata } from "next";
import AcademyHomeClient from "@/components/AcademyHomeClient";

export const metadata: Metadata = {
  title: "Academy and Academic Team",
  description:
    "Explore twelve proposed GDI Academy course outlines and the owner-supplied Main Lecturer profile, with qualifications and appointments pending confirmation.",
};

export default function AcademyPage() {
  return <AcademyHomeClient />;
}
