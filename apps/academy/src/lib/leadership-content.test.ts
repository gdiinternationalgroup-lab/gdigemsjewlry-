import { describe, expect, it } from "vitest";
import {
  ACADEMY_LECTURERS,
  BOARD_OF_DIRECTORS,
  BUSINESS_PARTNERS,
  MAIN_LECTURER,
  SATHYAJITH_PROFILE,
} from "./leadership-content";

describe("owner-supplied public leadership profiles", () => {
  it("keeps the supplied director order, short names, roles and separate company associations", () => {
    expect(BOARD_OF_DIRECTORS.map(({ name }) => name)).toEqual([
      "M.A.S. Premasiri",
      "M.A.G.D. Premasiri",
      "H. L. Thilani Caldera",
    ]);
    expect(BOARD_OF_DIRECTORS.map(({ roles }) => roles)).toEqual([
      ["Managing Director, GDI Group"],
      ["Director, GDI Group"],
      ["Director, GDI Group"],
    ]);
    expect(BOARD_OF_DIRECTORS.map(({ groupCompanies }) => groupCompanies)).toEqual([
      ["GDI Sweet", "GDI Bakery", "GDI Royal Ride", "GDI Super Pvt Ltd"],
      [
        "GDI Royal Green Pvt Ltd",
        "GDI Royal Ride",
        "GDI International Academy of Gem and Jewelry",
        "GDI Globe Media",
      ],
      ["GDI Royal Green Pvt Ltd", "GDI Super Pvt Ltd", "GDI Royal Ride"],
    ]);
    expect(BOARD_OF_DIRECTORS.every(({ shortBiography, fullBiography }) => !shortBiography && !fullBiography)).toBe(true);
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

  it("maps all three new director portraits to their named profiles", () => {
    expect(BOARD_OF_DIRECTORS.map(({ portrait }) => portrait)).toEqual([
      {
        status: "approved",
        src: "/images/leadership/sunil-premasiri.webp",
        alt: "M.A.S. Premasiri, Managing Director of GDI Group.",
      },
      {
        status: "approved",
        src: "/images/leadership/gayan-dhanushka-premasiri.webp",
        alt: "M.A.G.D. Premasiri, Director of GDI Group.",
      },
      {
        status: "approved",
        src: "/images/leadership/lakmini-thilani-caldera.webp",
        alt: "H. L. Thilani Caldera, Director of GDI Group.",
      },
    ]);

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
