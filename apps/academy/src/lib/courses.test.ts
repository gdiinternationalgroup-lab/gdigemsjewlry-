import { describe, expect, it } from "vitest";
import {
  COURSES,
  COURSE_FEE_NOTICE,
  COURSE_PROGRAM_TOTALS,
  filterCourses,
} from "./courses";

const expectedCourseFacts = [
  ["gemmology-basic-level-1", "Gemmology - Basic Level 1", "40", "5", "72,000"],
  ["gemmology-advanced", "Gemmology - Advanced", "40", "5", "72,000"],
  ["gem-trading", "Gem Trading", "16", "2", "TBC"],
  ["geuda-heat-treatment", "Geuda Heat Treatment", "16", "2", "60,000"],
  ["gem-cutting-lapidary-art", "Gem Cutting (Lapidary Art)", "24", "3", "72,000"],
  ["jewellery-design-manual", "Jewellery Design (Manual)", "40", "5", "72,000"],
  ["jewellery-cad-cam", "Jewellery CAD/CAM", "40", "5", "96,000"],
  ["jewellery-manufacturing-master-model-making", "Jewellery Manufacturing (Master Model Making)", "64", "8", "144,000"],
  ["jewellery-casting", "Jewellery Casting", "24", null, "84,000"],
  ["jewellery-stone-setting", "Jewellery Stone Setting", "24", null, "72,000"],
  ["micro-setting", "Micro Setting", "24", null, "120,000"],
  ["jewellery-electroplating-gold-rhodium-silver", "Jewellery Electroplating (Gold, Rhodium & Silver)", "4 or 8", null, "72,000 / 120,000"],
] as const;

describe("GDI course guide catalogue", () => {
  it("preserves all 12 PDF titles, hours, stated days and individual fees in source order", () => {
    expect(COURSES).toHaveLength(12);
    expect(new Set(COURSES.map((course) => course.slug)).size).toBe(12);

    expect(COURSES.map(({ slug, title, hours, trainingDays, feeLkr }) => [
      slug,
      title,
      hours,
      trainingDays,
      feeLkr,
    ])).toEqual(expectedCourseFacts);
  });

  it("keeps the PDF fee-increase wording and arithmetic totals explicit", () => {
    expect(COURSE_FEE_NOTICE).toContain("Individual fees use the latest 20% increase supplied in the conversation.");
    expect(COURSE_PROGRAM_TOTALS.hours).toContain("356 or 360 training hours");
    expect(COURSE_PROGRAM_TOTALS.subtotal).toContain("LKR 936,000 or LKR 984,000");
    expect(COURSE_PROGRAM_TOTALS.subtotal).toContain("excluding Gem Trading");
  });

  it("filters course outlines by proposed topic and browser-only saved slugs", () => {
    expect(filterCourses({
      query: "ethical sourcing",
      category: "All disciplines",
      savedOnly: false,
      savedSlugs: [],
    }).map((course) => course.slug)).toEqual(["gem-trading"]);

    expect(filterCourses({
      query: "",
      category: "Jewellery Design",
      savedOnly: true,
      savedSlugs: ["jewellery-cad-cam", "unknown-course"],
    }).map((course) => course.slug)).toEqual(["jewellery-cad-cam"]);
  });
});
