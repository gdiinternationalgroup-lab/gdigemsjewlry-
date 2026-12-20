export type PortraitAsset =
  | {
      status: "approved";
      src: string;
      alt: string;
    }
  | {
      status: "pending";
      note: string;
    };

export type PublicPersonProfile = {
  id: string;
  name: string;
  roles: readonly string[];
  professionalTitle?: string;
  focus?: readonly string[];
  groupCompanies?: readonly string[];
  shortBiography?: string;
  fullBiography?: string;
  shortBiographyHeading?: string;
  shortBiographyAttribution?: string;
  portrait: PortraitAsset;
  education?: readonly string[];
  expertise?: readonly string[];
  experience?: readonly string[];
  expertiseHeading?: string;
  reviewNotes?: readonly string[];
};

export const LEADERSHIP_PUBLICATION_NOTICE =
  "Leadership profiles, roles, portraits and business associations are shown from owner-supplied information for preview. Confirm name spelling, current appointment status, qualifications and corporate relationships before public release. No unverified director biographies or qualifications have been added.";

export const BOARD_OF_DIRECTORS: readonly PublicPersonProfile[] = [
  {
    id: "sunil-premasiri",
    name: "M. A. S. Premasiri",
    roles: ["Managing Director, GDI Group"],
    groupCompanies: ["GDI Sweet", "GDI Bakery", "GDI Royal Ride", "GDI Super Pvt Ltd"],
    portrait: {
      status: "approved",
      src: "/images/leadership/sunil-premasiri.webp",
      alt: "M. A. S. Premasiri, Managing Director of GDI Group.",
    },
  },
  {
    id: "gayan-dhanushka-premasiri",
    name: "M. A. G. D. Premasiri",
    roles: ["Director, GDI Group"],
    groupCompanies: [
      "GDI Royal Green Pvt Ltd",
      "GDI Royal Ride",
      "GDI International Academy of Gem and Jewelry",
      "GDI Globe Media",
    ],
    portrait: {
      status: "approved",
      src: "/images/leadership/gayan-dhanushka-premasiri.webp",
      alt: "M. A. G. D. Premasiri, Director of GDI Group.",
    },
  },
  {
    id: "lakmini-thilani-caldera",
    name: "H. L. Thilani Caldera",
    roles: ["Director, GDI Group"],
    groupCompanies: ["GDI Royal Green Pvt Ltd", "GDI Super Pvt Ltd", "GDI Royal Ride"],
    portrait: {
      status: "approved",
      src: "/images/leadership/lakmini-thilani-caldera.webp",
      alt: "H. L. Thilani Caldera, Director of GDI Group.",
    },
  },
];

/** Single shared record for the About-page partner card and Academy main-lecturer profile. */
export const SATHYAJITH_PROFILE: PublicPersonProfile = {
  id: "sathyajith-dharmapriya-buthpitiya",
  name: "Sathyajith Dharmapriya Buthpitiya",
  roles: [
    "Business Partner, GDI Group",
    "Director Of GDI International Academy of Gem and Jewelry",
    "Senior Lecturer, GDI International Academy of Gem and Jewelry",
  ],
  professionalTitle:
    "Senior Lecturer — Gem & Jewelry Education, Marketing and Vocational Education",
  shortBiography:
    "Sathyajith Dharmapriya Buthpitiya is an experienced academic and senior lecturer specializing in gem and jewelry education, marketing, vocational education and skills development. His professional experience includes senior visiting lecturer appointments at the University of Moratuwa and the University of Colombo, and previous service as Deputy Director of Career Guidance and Marketing at the Department of Technical Education & Training (DTET).",
  fullBiography:
    "Sathyajith Dharmapriya Buthpitiya is an experienced academic and senior lecturer specializing in gem and jewelry education, marketing and vocational education. His professional experience includes senior visiting lecturer appointments at the University of Moratuwa and the University of Colombo, and previous service as Deputy Director of Career Guidance and Marketing at the Department of Technical Education & Training (DTET).\n\nHe is an NVQ Assessor for Levels 3, 4, 5 and 6 in Jewellery Design & Manufacturing Technology, with practical expertise as a jewellery designer, lapidarist and stone setter. His international professional training in Italy, South Korea, China and Malaysia has contributed to his expertise in gem and jewelry education and skills development.",
  portrait: {
    status: "approved",
    src: "/images/leadership/sathyajith-dharmapriya-buthpitiya.webp",
    alt: "Sathyajith Dharmapriya Buthpitiya, Business Partner and Senior Lecturer.",
  },
  education: [
    "Honorary PhD — explicitly honorary; not an earned research doctorate.",
    "MBA.",
    "Bachelor of Education (B.Tec & Ed. — Gem and Jewellery; exact nomenclature pending confirmation).",
    "PGDBM.",
    "PDCP.",
    "MGA (expansion and exact nomenclature not supplied).",
  ],
  expertiseHeading: "Professional Expertise",
  expertise: [
    "Gem and jewelry education, marketing and vocational education.",
    "Jewellery Design & Manufacturing Technology.",
    "Jewellery designer, lapidarist and stone setter.",
    "NVQ Assessor — Levels 3, 4, 5 and 6 (current status requires confirmation).",
  ],
  experience: [
    "Senior Visiting Lecturer experience at the University of Moratuwa and the University of Colombo; current appointment status requires confirmation.",
    "Former Deputy Director — Career Guidance and Marketing, Department of Technical Education & Training (DTET).",
    "International professional training in Italy, South Korea, China and Malaysia.",
  ],
  reviewNotes: [
    "Qualifications, NVQ assessor status and institutional affiliations are owner-supplied and have not been independently verified. Confirm exact wording and current standing before public release.",
    "Visiting lecturer appointments are described as professional experience; no current university employment is implied.",
  ],
};

const NILAN_PROFILE: PublicPersonProfile = {
  id: "s-m-s-nilan",
  name: "S. Nilan",
  roles: ["Business Partner — GDI Group"],
  professionalTitle:
    "Founder — CEYTEQ (Ceylon Technology) | Marketing & Digital Media Management Consultant",
  shortBiographyHeading: "Alternative Short Bio (for Team Cards / Grid View)",
  shortBiographyAttribution:
    "**S. Nilan** — *Business Partner | Marketing & Digital Media Management Consultant*",
  shortBiography:
    "Founder of **CEYTEQ (Ceylon Technology)**, S. Nilan brings a BSc in IT Science & Digital Business and 15+ years of expertise in marketing, digital transformation, and technology. As a Business Partner of **GDI Group** and **GDI International Academy of Gem and Jewellery**, he drives brand strategy, Google/Meta marketing initiatives, and the group's digital ecosystem.",
  fullBiography:
    "S. Nilan is the Founder of **CEYTEQ (Ceylon Technology)**, a technology and digital marketing agency specializing in digital transformation, brand growth, and custom technology solutions. Holding a **BSc in IT Science & Digital Business** (Computer Science & Digital Business Management) from the University of London and bringing over 15 years of industry experience in advertising, marketing, and management, he bridges the gap between technical architecture and high-impact business development.\n\nAs a **Business Partner of GDI Group** and the **GDI International Academy of Gem and Jewellery**, S. Nilan provides strategic **Marketing and Digital Media Management Consulting**. He leads the development of the group’s digital presence, brand strategy, lead-generation initiatives, and overarching technology ecosystem—empowering GDI to scale its reach, streamline operations, and connect with global audiences through data-driven innovation.",
  portrait: {
    status: "approved",
    src: "/images/leadership/s-m-s-nilan.webp",
    alt: "S. Nilan, Business Partner and Founder of CEYTEQ (Ceylon Technology).",
  },
  expertiseHeading: "Areas of Professional Expertise",
  expertise: [
    "**Meta Digital Marketing & Ads:** Strategic campaign architecture, audience targeting, and performance optimization across Meta platforms.",
    "**Google Ads & Digital Marketing:** Search, display, and conversion-focused advertising designed to maximize ROI and brand visibility.",
    "**Google AI & Digital Transformation:** Leveraging AI-driven tools and automation to modernize marketing workflows and business operations.",
    "**Google Analytics:** Data-driven performance tracking, conversion analysis, and actionable insights for continuous growth.",
    "**Brand Strategy & Technology Ecosystems:** End-to-end digital presence management, web infrastructure, and strategic consulting for scalable business growth.",
  ],
  reviewNotes: [
    "The education and 15+ years of experience are owner-supplied and require confirmation. The Meta and Google descriptions are presented only as areas of professional expertise, not certification or endorsement claims.",
    "No Google Partner or Meta Business Partner accreditation is implied for CEYTEQ or GDI.",
  ],
};

export const BUSINESS_PARTNERS: readonly PublicPersonProfile[] = [
  SATHYAJITH_PROFILE,
  NILAN_PROFILE,
];

/** The same profile object is reused by the Business Partners and Main Lecturer sections. */
export const MAIN_LECTURER = SATHYAJITH_PROFILE;

/** No other approved academic team members were supplied for this preview. */
export const ACADEMY_LECTURERS: readonly PublicPersonProfile[] = [];
