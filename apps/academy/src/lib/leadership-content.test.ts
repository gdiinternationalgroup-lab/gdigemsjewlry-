import { describe, expect, it } from "vitest";
import {
  ACADEMY_LECTURERS,
  BOARD_OF_DIRECTORS,
  BUSINESS_PARTNERS,
  MAIN_LECTURER,
  SATHYAJITH_PROFILE,
} from "./leadership-content";

describe("owner-supplied public leadership profiles", () => {
  it("keeps the director order, corrected display names, roles and business associations", () => {
    expect(BOARD_OF_DIRECTORS.map(({ name }) => name)).toEqual([
      "M. A. S. Premasiri",
      "M. A. G. D. Premasiri",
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

  it("reuses the exact Sathyajith record for the Business Partner and Main Lecturer profiles", () => {
    expect(BUSINESS_PARTNERS.map(({ name }) => name)).toEqual([
      "Sathyajith Dharmapriya Buthpitiya",
      "S. Nilan",
    ]);
    expect(SATHYAJITH_PROFILE.roles).toContain("Director Of GDI International Academy of Gem and Jewelry");
    expect(SATHYAJITH_PROFILE.professionalTitle).toBe(
      "Senior Lecturer — Gem & Jewelry Education, Marketing and Vocational Education",
    );
    expect(BUSINESS_PARTNERS[0]).toBe(SATHYAJITH_PROFILE);
    expect(MAIN_LECTURER).toBe(SATHYAJITH_PROFILE);
    expect(ACADEMY_LECTURERS).toEqual([]);
    expect(SATHYAJITH_PROFILE.fullBiography).toBe(
      "Sathyajith Dharmapriya Buthpitiya is an experienced academic and senior lecturer specializing in gem and jewelry education, marketing and vocational education. His professional experience includes senior visiting lecturer appointments at the University of Moratuwa and the University of Colombo, and previous service as Deputy Director of Career Guidance and Marketing at the Department of Technical Education & Training (DTET).\n\nHe is an NVQ Assessor for Levels 3, 4, 5 and 6 in Jewellery Design & Manufacturing Technology, with practical expertise as a jewellery designer, lapidarist and stone setter. His international professional training in Italy, South Korea, China and Malaysia has contributed to his expertise in gem and jewelry education and skills development.",
    );
    expect(SATHYAJITH_PROFILE.education).toEqual([
      "Honorary PhD — explicitly honorary; not an earned research doctorate.",
      "MBA.",
      "Bachelor of Education (B.Tec & Ed. — Gem and Jewellery; exact nomenclature pending confirmation).",
      "PGDBM.",
      "PDCP.",
      "MGA (expansion and exact nomenclature not supplied).",
    ]);
    expect(SATHYAJITH_PROFILE.experience).toEqual([
      "Senior Visiting Lecturer experience at the University of Moratuwa and the University of Colombo; current appointment status requires confirmation.",
      "Former Deputy Director — Career Guidance and Marketing, Department of Technical Education & Training (DTET).",
      "International professional training in Italy, South Korea, China and Malaysia.",
    ]);
    expect(SATHYAJITH_PROFILE.expertise).toEqual([
      "Gem and jewelry education, marketing and vocational education.",
      "Jewellery Design & Manufacturing Technology.",
      "Jewellery designer, lapidarist and stone setter.",
      "NVQ Assessor — Levels 3, 4, 5 and 6 (current status requires confirmation).",
    ]);
    expect(SATHYAJITH_PROFILE.reviewNotes).toEqual([
      "Qualifications, NVQ assessor status and institutional affiliations are owner-supplied and have not been independently verified. Confirm exact wording and current standing before public release.",
      "Visiting lecturer appointments are described as professional experience; no current university employment is implied.",
    ]);
  });

  it("keeps Nilan's supplied name, profile copy, short bio and expertise", () => {
    const nilan = BUSINESS_PARTNERS[1];
    expect(nilan?.name).toBe("S. Nilan");
    expect(nilan?.roles).toEqual(["Business Partner — GDI Group"]);
    expect(nilan?.professionalTitle).toBe(
      "Founder — CEYTEQ (Ceylon Technology) | Marketing & Digital Media Management Consultant",
    );
    expect(nilan?.shortBiographyHeading).toBe("Alternative Short Bio (for Team Cards / Grid View)");
    expect(nilan?.shortBiographyAttribution).toBe(
      "**S. Nilan** — *Business Partner | Marketing & Digital Media Management Consultant*",
    );
    expect(nilan?.shortBiography).toBe(
      "Founder of **CEYTEQ (Ceylon Technology)**, S. Nilan brings a BSc in IT Science & Digital Business and 15+ years of expertise in marketing, digital transformation, and technology. As a Business Partner of **GDI Group** and **GDI International Academy of Gem and Jewellery**, he drives brand strategy, Google/Meta marketing initiatives, and the group's digital ecosystem.",
    );
    expect(nilan?.fullBiography).toBe(
      "S. Nilan is the Founder of **CEYTEQ (Ceylon Technology)**, a technology and digital marketing agency specializing in digital transformation, brand growth, and custom technology solutions. Holding a **BSc in IT Science & Digital Business** (Computer Science & Digital Business Management) from the University of London and bringing over 15 years of industry experience in advertising, marketing, and management, he bridges the gap between technical architecture and high-impact business development.\n\nAs a **Business Partner of GDI Group** and the **GDI International Academy of Gem and Jewellery**, S. Nilan provides strategic **Marketing and Digital Media Management Consulting**. He leads the development of the group’s digital presence, brand strategy, lead-generation initiatives, and overarching technology ecosystem—empowering GDI to scale its reach, streamline operations, and connect with global audiences through data-driven innovation.",
    );
    expect(nilan?.expertiseHeading).toBe("Areas of Professional Expertise");
    expect(nilan?.expertise).toEqual([
      "**Meta Digital Marketing & Ads:** Strategic campaign architecture, audience targeting, and performance optimization across Meta platforms.",
      "**Google Ads & Digital Marketing:** Search, display, and conversion-focused advertising designed to maximize ROI and brand visibility.",
      "**Google AI & Digital Transformation:** Leveraging AI-driven tools and automation to modernize marketing workflows and business operations.",
      "**Google Analytics:** Data-driven performance tracking, conversion analysis, and actionable insights for continuous growth.",
      "**Brand Strategy & Technology Ecosystems:** End-to-end digital presence management, web infrastructure, and strategic consulting for scalable business growth.",
    ]);
    expect(nilan?.reviewNotes?.join(" ")).toMatch(/not certification or endorsement claims/i);
    expect(nilan?.reviewNotes?.join(" ")).toMatch(/no Google Partner or Meta Business Partner accreditation/i);
  });

  it("preserves every supplied portrait mapping", () => {
    expect(BOARD_OF_DIRECTORS.map(({ portrait }) => portrait)).toEqual([
      {
        status: "approved",
        src: "/images/leadership/sunil-premasiri.webp",
        alt: "M. A. S. Premasiri, Managing Director of GDI Group.",
      },
      {
        status: "approved",
        src: "/images/leadership/gayan-dhanushka-premasiri.webp",
        alt: "M. A. G. D. Premasiri, Director of GDI Group.",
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
      alt: "S. Nilan, Business Partner and Founder of CEYTEQ (Ceylon Technology).",
    });
  });
});
