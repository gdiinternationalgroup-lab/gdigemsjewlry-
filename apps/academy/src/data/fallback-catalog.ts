import type {
  Course,
  FeedbackPost,
  GemEvent,
  LibraryItem,
} from "@gdi/supabase";

export const SEED_COURSES: Course[] = [
  {
    id: "e416ce8c-20ce-4af8-bd91-0877123b0481",
    title: "Foundations of Ceylon Colored Gemstones",
    slug: "foundations-ceylon-gemstones",
    category: "online",
    format: "Live Zoom + Interactive Portal",
    duration: "6 Weeks",
    nvq_level: "NVQ Level 3 Pathway",
    description:
      "Comprehensive online introduction to sapphire, spinel, ruby, and chrysoberyl identification, refractive index testing, and market grading.",
    price: 0,
    currency: "LKR",
    is_active: true,
    created_at: "2026-12-04T21:27:55.167889+00:00",
  },
  {
    id: "de9822c8-72ff-4777-8124-70b0d307be3a",
    title: "Intensive Gem Identification & Rough Valuation",
    slug: "intensive-20-day-gem-id",
    category: "20-day",
    format: "Hands-On Lab Intensive",
    duration: "20 Days",
    nvq_level: "Certificate",
    description:
      "Accelerated 20-day laboratory immersion covering polariscope, dichroscope, Chelsea filter, loupe grading, and rough stone yield estimation.",
    price: 0,
    currency: "LKR",
    is_active: true,
    created_at: "2026-12-04T21:27:55.167889+00:00",
  },
  {
    id: "b632d595-2bfb-4645-91db-8c09ce0448ad",
    title: "Diploma in Applied Gemology & International Trade",
    slug: "diploma-applied-gemology",
    category: "full-time",
    format: "On-Campus Full-Time",
    duration: "12 Months",
    nvq_level: "NVQ Level 5 / Masters Pathway",
    description:
      "Flagship academic diploma covering advanced spectroscopy, origin determination, heat-treatment detection, precision lapidary, and export compliance.",
    price: 0,
    currency: "LKR",
    is_active: true,
    created_at: "2026-12-04T21:27:55.167889+00:00",
  },
  {
    id: "4335a668-fdc2-4928-b0ab-1582d22601ed",
    title: "Executive Weekend Gem & Jewelry Appraisal",
    slug: "weekend-gem-jewelry-appraisal",
    category: "weekend",
    format: "Saturday & Sunday Lab",
    duration: "10 Weekends",
    nvq_level: "NVQ Level 4",
    description:
      "Designed for working professionals and entrepreneurs entering the Sri Lankan and global fine jewelry trade.",
    price: 0,
    currency: "LKR",
    is_active: true,
    created_at: "2026-12-04T21:27:55.167889+00:00",
  },
  {
    id: "da9478ff-787c-4134-b834-895a88a43429",
    title: "Residential Gem Mining, Lapidary & Field Academy",
    slug: "residential-boarding-academy",
    category: "residential",
    format: "Campus Boarding + Field Visits",
    duration: "8 Weeks",
    nvq_level: "NVQ Level 4",
    description:
      "Full-board residential cohort with guided field expeditions to Ratnapura & Elahera gem-bearing gravels plus daily faceting studio sessions.",
    price: 0,
    currency: "LKR",
    is_active: true,
    created_at: "2026-12-04T21:27:55.167889+00:00",
  },
  {
    id: "eebdff6a-2548-4016-a431-08b9808df090",
    title: "VIP 1-on-1 Master Gemologist Mentorship",
    slug: "vip-master-mentorship",
    category: "vip-1-on-1",
    format: "Private Custom Schedule",
    duration: "Flexible (40 Hours)",
    nvq_level: "Executive Fellowship",
    description:
      "Bespoke one-on-one mentorship with senior GDI gemologists tailored to high-value sapphire acquisition, auction grading, and B2B export.",
    price: 0,
    currency: "LKR",
    is_active: true,
    created_at: "2026-12-04T21:27:55.167889+00:00",
  },
];

export const SEED_LIBRARY_ITEMS: LibraryItem[] = [
  {
    id: "70952810-fcc8-46b8-98bb-b5226230128d",
    title: "2,500 Years of Ceylon Sapphires: From Serendib to Global Auctions",
    type: "article",
    summary:
      "Historical overview of Sri Lanka's alluvial gem deposits, royal sapphires, and modern ethical mining standards.",
    content_url: "/library/ceylon-sapphires-history",
    is_free: true,
    created_at: "2026-12-04T21:27:55.167889+00:00",
    file_url: null,
    video_url: null,
    body: "Sri Lanka (historically Taprobane and Serendib) has supplied the world's finest cornflower blue, royal blue, and padparadscha sapphires for more than two millennia. Alluvial illam gravels in Ratnapura, Elahera, and Okkampitiya naturally sort high-clarity corundum crystals, producing stones prized for vivid saturation and silky rutile zoning.",
  },
  {
    id: "af814bfc-9fcb-448b-a747-e48ebc3a6672",
    title: "Loupe & Dichroscope Field Reference Guide",
    type: "guide",
    summary:
      "Step-by-step pocket reference for identifying pleochroism and crystal inclusions in corundum and spinel.",
    content_url: "/library/loupe-dichroscope-guide",
    is_free: true,
    created_at: "2026-12-04T21:27:55.167889+00:00",
    file_url: null,
    video_url: null,
    body: "Field identification workflow: (1) Clean stone and inspect under 10x triplet loupe for crystal habit, trigonal growth zoning, and silk; (2) Use calcite dichroscope down multiple axes to separate doubly refractive corundum/spinel lookalikes; (3) Confirm RI on gemological refractometer (corundum: 1.762–1.770, birefringence 0.008).",
  },
  {
    id: "4c509610-27d3-4cf6-9d11-d9707fc48fb4",
    title: "Global Colored Gemstone Export & Customs Dossier (2026–2027)",
    type: "video",
    summary:
      "Masterclass on NGJA export valuation, GIA/GRS lab routing, and international buyer compliance in Hong Kong, Geneva, and Bangkok.",
    content_url: "/library/global-export-dossier",
    is_free: false,
    created_at: "2026-12-04T21:27:55.167889+00:00",
    file_url: null,
    video_url: null,
    body: null,
  },
  {
    id: "9ceb7295-f0c8-4a84-b14e-5e0c39ee3930",
    title: "Detecting Low-Temperature Beryllium & Heat Treatments in Corundum",
    type: "research",
    summary:
      "Subscribed lab monograph with photomicrographs of altered silk, discoid fractures, and FTIR signatures.",
    content_url: "/library/corundum-heat-treatment-monograph",
    is_free: false,
    created_at: "2026-12-04T21:27:55.167889+00:00",
    file_url: null,
    video_url: null,
    body: "Subscriber Lab Monograph: Low-temperature heat treatment (800°C–1100°C) and beryllium lattice diffusion require combined microscopy and spectroscopy. Key indicators include partially resorbed rutile needles, frosted zircon halos, surface-conformal color rims under immersion, and diagnostic OH-stretching peaks at 3309 cm⁻¹ / 3232 cm⁻¹.",
  },
];

export const SEED_FEEDBACK_POSTS: FeedbackPost[] = [
  {
    id: "a30d7085-c446-41e3-b4bd-8420244ab4e8",
    author_name: "GDI Master OS",
    platform_origin: "master-os",
    content:
      "Admissions open for the January 2027 Diploma in Applied Gemology & 20-Day Lab Intensive cohorts. Student QR attendance & mobile companion enabled.",
    type: "announcement",
    created_by: null,
    created_at: "2026-12-04T21:27:55.167889+00:00",
    is_live: true,
  },
  {
    id: "d03e3a8a-6bec-4779-897a-6aed037fa693",
    author_name: "Kavindu Perera (Batch 14)",
    platform_origin: "academy",
    content:
      "Completed the 20-Day Gem Identification lab intensive — the hands-on inclusion microscopy on natural vs. heat-treated sapphires was unmatched.",
    type: "testimonial",
    created_by: null,
    created_at: "2026-12-04T21:27:55.167889+00:00",
    is_live: true,
  },
  {
    id: "11a2ed2b-3674-4561-b4ae-29f86bc41bc0",
    author_name: "GDI Market Desk",
    platform_origin: "service-hub",
    content:
      "Strong international buyer demand reported for unheated teal and cornflower Ceylon sapphires (1.5–4 ct) ahead of Q1 global trade shows.",
    type: "market_update",
    created_by: null,
    created_at: "2026-12-04T21:27:55.167889+00:00",
    is_live: true,
  },
];

export const SEED_EVENTS: GemEvent[] = [
  {
    id: "03fda002-9f26-4724-81bf-1714446ddbe3",
    title: "FACETS Sri Lanka International Gem & Jewelry Pavilion",
    location: "Colombo, Sri Lanka",
    date: "2027-01-18T09:00:00+00:00",
    capacity: 120,
    price: 0,
    created_at: "2026-12-04T21:27:55.167889+00:00",
  },
  {
    id: "ff29122e-beeb-4d2e-b594-c1c4063df5ae",
    title: "GDI Travel-with-World Overseas Trade Delegation",
    location: "Bangkok & Hong Kong",
    date: "2027-02-24T09:00:00+00:00",
    capacity: 30,
    price: 0,
    created_at: "2026-12-04T21:27:55.167889+00:00",
  },
];
