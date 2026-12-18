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
  shortBiography?: string;
  fullBiography?: string;
  portrait: PortraitAsset;
  education?: readonly string[];
  expertise?: readonly string[];
  experience?: readonly string[];
  reviewNotes?: readonly string[];
};

const PORTRAIT_PENDING: PortraitAsset = {
  status: "pending",
  note: "No owner-approved professional portrait has been supplied for this profile.",
};

export const LEADERSHIP_PUBLICATION_NOTICE =
  "Leadership details are included for preview from owner-supplied information. Confirm name spelling, role wording, biographies, qualifications, affiliations and current appointment status before release. The three supplied portraits are mapped as requested; neutral placeholders remain for the other two Board members.";

export const BOARD_OF_DIRECTORS: readonly PublicPersonProfile[] = [
  {
    id: "sunil-premasiri",
    name: "Makalandana Appuhamilage Sunil Premasiri",
    roles: ["Director, GDI Group"],
    portrait: {
      status: "approved",
      src: "/images/leadership/sunil-premasiri.webp",
      alt: "Sunil Premasiri, Director — GDI Group.",
    },
    reviewNotes: [
      "English spelling is provisional; confirm the name with the owner before public release.",
    ],
  },
  {
    id: "gayan-dhanushka-premasiri",
    name: "Makalandana Appuhamilage Gayan Dhanushka Premasiri",
    roles: ["Director, GDI Group"],
    portrait: PORTRAIT_PENDING,
  },
  {
    id: "lakmini-thilani-caldera",
    name: "Haputhanthrige Lakmini Thilani Caldera",
    roles: ["Director, GDI Group"],
    portrait: PORTRAIT_PENDING,
  },
];

/** Single shared record for the About-page partner card and Academy main-lecturer profile. */
export const SATHYAJITH_PROFILE: PublicPersonProfile = {
  id: "sathyajith-dharmapriya-buthpitiya",
  name: "Sathyajith Dharmapriya Buthpitiya",
  roles: [
    "Business Partner, GDI Group",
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
  name: "S M S Nilan",
  roles: ["Business Partner, GDI Group"],
  professionalTitle: "Founder — CEYTEQ (Ceylon Technology)",
  focus: ["Digital Marketing", "Technology", "Business Development"],
  shortBiography:
    "S M S Nilan is the founder of CEYTEQ (Ceylon Technology), a technology and digital marketing company. With a BSc in Computer Science from the University of London, he combines technical knowledge with digital marketing, business development and digital transformation expertise. As a business partner of GDI Group, he supports the development of its digital presence, brand strategy, marketing initiatives and technology ecosystem.",
  portrait: {
    status: "approved",
    src: "/images/leadership/s-m-s-nilan.webp",
    alt: "S M S Nilan, Business Partner and Founder of CEYTEQ (Ceylon Technology).",
  },
  education: ["BSc in Computer Science — University of London (owner-supplied; degree wording awaits confirmation)."],
  expertise: [
    "Meta — Digital Marketing.",
    "Google Ads.",
    "Google AI.",
    "Google Digital Marketing.",
    "Google AdSense.",
  ],
  reviewNotes: [
    "Education details and exact certificate names are owner-supplied and require confirmation. Meta and Google items are presented only as areas of professional expertise, not certification or endorsement claims.",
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
