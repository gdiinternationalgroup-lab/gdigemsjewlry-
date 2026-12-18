import { describe, expect, it } from "vitest";
import {
  ACADEMY_LECTURERS,
  BOARD_OF_DIRECTORS,
  BUSINESS_PARTNERS,
  MAIN_LECTURER,
  SATHYAJITH_PROFILE,
} from "./leadership-content";

describe("owner-supplied public leadership profiles", () => {
  it("keeps directors in the requested order and adds no biographies or executive titles", () => {
    expect(BOARD_OF_DIRECTORS.map(({ name }) => name)).toEqual([
      "Makalandana Appuhamilage Sunil Premasiri",
      "Makalandana Appuhamilage Gayan Dhanushka Premasiri",
      "Haputhanthrige Lakmini Thilani Caldera",
    ]);
    expect(BOARD_OF_DIRECTORS.every(({ roles }) => roles.length === 1 && roles[0] === "Director, GDI Group")).toBe(true);
    expect(BOARD_OF_DIRECTORS.every(({ shortBiography, fullBiography }) => !shortBiography && !fullBiography)).toBe(true);
    expect(BOARD_OF_DIRECTORS[0]?.reviewNotes?.[0]).toMatch(/provisional/i);
  });

  it("reuses one Sathyajith profile for business partnership and the Main Lecturer role", () => {
    expect(BUSINESS_PARTNERS.map(({ name }) => name)).toEqual([
      "Sathyajith Dharmapriya Buthpitiya",
      "S M S Nilan",
    ]);
    expect(BUSINESS_PARTNERS[0]).toBe(SATHYAJITH_PROFILE);
    expect(MAIN_LECTURER).toBe(SATHYAJITH_PROFILE);
    expect(ACADEMY_LECTURERS).toEqual([]);
    expect(SATHYAJITH_PROFILE.education?.[0]).toContain("Honorary PhD");
    expect(SATHYAJITH_PROFILE.education?.[0]).toContain("not an earned research doctorate");
  });

  it("maps the supplied portraits to the named profiles and leaves two director placeholders", () => {
    expect(BOARD_OF_DIRECTORS[0]?.portrait).toEqual({
      status: "approved",
      src: "/images/leadership/sunil-premasiri.webp",
      alt: "Sunil Premasiri, Director — GDI Group.",
    });
    expect(BOARD_OF_DIRECTORS.slice(1).every(({ portrait }) => portrait.status === "pending")).toBe(true);

    expect(SATHYAJITH_PROFILE.portrait).toEqual({
      status: "approved",
      src: "/images/leadership/sathyajith-dharmapriya-buthpitiya.webp",
      alt: "Sathyajith Dharmapriya Buthpitiya, Business Partner and Senior Lecturer.",
    });
    expect(BUSINESS_PARTNERS[0]?.portrait).toBe(SATHYAJITH_PROFILE.portrait);
    expect(BUSINESS_PARTNERS[1]?.portrait).toEqual({
      status: "approved",
      src: "/images/leadership/s-m-s-nilan.webp",
      alt: "S M S Nilan, Business Partner and Founder of CEYTEQ (Ceylon Technology).",
    });

    expect(BUSINESS_PARTNERS[1]?.education?.[0]).toMatch(/owner-supplied/i);
    expect(BUSINESS_PARTNERS[1]?.reviewNotes?.join(" ")).toMatch(/not certification or endorsement claims/i);
    expect(BUSINESS_PARTNERS[1]?.reviewNotes?.join(" ")).toMatch(/no Google Partner or Meta Business Partner accreditation/i);
  });
});
