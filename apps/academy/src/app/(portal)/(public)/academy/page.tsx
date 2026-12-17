import type { Metadata } from "next";
import AcademyHomeClient from "@/components/AcademyHomeClient";

export const metadata: Metadata = {
  title: "GDI Academy | Public Information",
  description:
    "Public information for GDI Academy. Course, campus, lecturer, intake, and credential details are being confirmed before publication.",
};

export default function AcademyPage() {
  return <AcademyHomeClient />;
}
