export type PromotionIcon = "academy" | "services" | "store" | "live" | "portfolio" | "about";

export type HomePromotion = {
  href: string;
  title: string;
  status: string;
  description: string;
  linkText: string;
  icon: PromotionIcon;
  className: string;
};

/** Public-home promotions: keep copy factual and update links when public routes change. */
export const HOME_PROMOTIONS: readonly HomePromotion[] = [
  {
    href: "/academy",
    title: "Academy",
    status: "12 proposed course outlines",
    description: "Explore the supplied gem and jewellery course guide. The outlines remain under academic review; delivery and qualifications are not confirmed.",
    linkText: "Explore the Academy",
    icon: "academy",
    className: "home-platform-card--academy",
  },
  {
    href: "/service-hub",
    title: "Service Hub",
    status: "Informational preview",
    description: "Read about partnership concepts, public announcements and educational or industry tour information. No service workflow is available.",
    linkText: "Explore the Service Hub",
    icon: "services",
    className: "home-platform-card--services",
  },
  {
    href: "/shop",
    title: "Online Store",
    status: "Showroom preview",
    description: "Browse the two planned shop areas. No products, stock, prices, orders, checkout or payment are offered.",
    linkText: "View the store preview",
    icon: "store",
    className: "home-platform-card--store",
  },
  {
    href: "/live",
    title: "Live",
    status: "Verified notices only",
    description: "A public home for approved updates. It does not display real-time market data, prices or activity.",
    linkText: "Read public updates",
    icon: "live",
    className: "home-platform-card--market",
  },
  {
    href: "/portfolio",
    title: "Portfolio",
    status: "Media awaiting approval",
    description: "Explore the gallery categories. Public GDI work will appear only when owner-approved media is available.",
    linkText: "Explore gallery categories",
    icon: "portfolio",
    className: "home-platform-card--portfolio",
  },
  {
    href: "/about",
    title: "About GDI",
    status: "Public information",
    description: "Read the institutional information currently available and see which details still need owner confirmation.",
    linkText: "Learn about GDI",
    icon: "about",
    className: "home-platform-card--about",
  },
];

/** Partnership messaging on the homepage links to its dedicated Service Hub page. */
export const PARTNERSHIP_PROMOTION = {
  href: "/service-hub/international-partnership",
  title: "International partnership",
  summary: "An informational overview of possible education and industry dialogue models. No partner or agreement is announced.",
  linkText: "Read the partnership overview",
} as const;

export type PartnershipModel = {
  title: string;
  summary: string;
  note: string;
};

/** Discussion models only; these are not current programs, offers, or signed relationships. */
export const PARTNERSHIP_MODELS: readonly PartnershipModel[] = [
  {
    title: "Academic exchange",
    summary: "A possible discussion area for comparing subject outlines, learning references or approaches to gem and jewellery education.",
    note: "No curriculum exchange, institution or academic arrangement is confirmed.",
  },
  {
    title: "Knowledge conversations",
    summary: "A possible format for a future conversation about gemmology, trade, design or jewellery practice.",
    note: "No speaker, event, date or delivery commitment is announced.",
  },
  {
    title: "Industry and education dialogue",
    summary: "A starting point for identifying shared questions between education and the wider gem and jewellery field.",
    note: "No project, partner, commercial benefit or outcome is represented as existing.",
  },
];

/** Illustrative considerations for a future discussion, not an active application process. */
export const PARTNERSHIP_DEVELOPMENT_STEPS = [
  { title: "Define a shared topic", description: "Clarify the educational or industry subject that a future discussion would cover." },
  { title: "Identify the right participants", description: "Confirm who is authorized to participate and what information may be shared." },
  { title: "Review scope and terms", description: "Check responsibilities, permissions and any proposed public statements before they are made." },
] as const;

export type PublicEventAnnouncement = {
  title: string;
  summary: string;
  date: string;
  location: string;
};

/** Populate only after event details have been verified and approved for publication. */
export const PUBLIC_EVENT_ANNOUNCEMENTS: readonly PublicEventAnnouncement[] = [];

export type PublicUpdate = {
  id: string;
  title: string;
  summary: string;
  publishedDate: string;
};

/** Populate with dated, verified public announcements only; this is not a live-market feed. */
export const VERIFIED_PUBLIC_UPDATES: readonly PublicUpdate[] = [];

export type TourDiscussionTheme = {
  title: string;
  summary: string;
};

/** Informational topics derived from the supplied course guide; not scheduled or bookable tours. */
export const TOUR_DISCUSSION_THEMES: readonly TourDiscussionTheme[] = [
  { title: "Gem observation and terminology", summary: "A possible educational topic connected to the proposed gemmology outlines in the supplied course guide." },
  { title: "Jewellery design and making", summary: "A possible topic for explaining design, production, setting and finishing concepts described in the guide." },
  { title: "Gem trade context", summary: "A possible subject for discussing terminology and documentation themes in the supplied trade outline." },
];

export type ApprovedGalleryMedia = {
  id: string;
  kind: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
  caption: string;
};

export type PortfolioCategory = {
  id: string;
  title: string;
  description: string;
  media: readonly ApprovedGalleryMedia[];
};

/**
 * Gallery media is intentionally empty until GDI supplies owner-approved public assets.
 * Existing course imagery is illustrative and must not be repurposed as portfolio evidence.
 */
export const PORTFOLIO_CATEGORIES: readonly PortfolioCategory[] = [
  { id: "academy-activities", title: "Academy Activities", description: "Public views of Academy activities, when approved for publication.", media: [] },
  { id: "practical-training", title: "Practical Training", description: "Approved images or video of practical learning, if and when provided.", media: [] },
  { id: "gem-jewelry-work", title: "Gem and Jewelry Work", description: "Approved gem and jewellery work or demonstrations, with accurate captions.", media: [] },
  { id: "events-exhibitions", title: "Events and Exhibitions", description: "Verified GDI event or exhibition media, with dates and context confirmed before publication.", media: [] },
  { id: "international-activities", title: "International Activities", description: "Approved media and context for international activities, if supplied and verified.", media: [] },
  { id: "projects", title: "Projects", description: "Public project summaries and media only after scope, attribution and permissions are approved.", media: [] },
  { id: "photo-gallery", title: "Photo Gallery", description: "Owner-approved public photographs with accessible descriptions and useful captions.", media: [] },
  { id: "video-gallery", title: "Video Gallery", description: "Owner-approved public video with captions or transcripts and accessible controls.", media: [] },
];

export type ShopCategory = {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  imageNote: string;
};

export type ShopFront = {
  id: string;
  title: string;
  href: string;
  description: string;
  note: string;
  categories: readonly ShopCategory[];
};

/** Category concepts only: no products, live stock, prices, or specifications are published. */
export const SHOP_FRONTS: readonly ShopFront[] = [
  {
    id: "gem-jewelry",
    title: "Gem & Jewelry Shop",
    href: "/shop/gem-jewelry",
    description: "A planned showroom area for broad gem and jewellery category concepts.",
    note: "Category preview only. No product listings, stock, prices or purchase options are available.",
    categories: [
      { id: "gemstones", title: "Gemstones", description: "A broad category concept for gem-related items.", image: "/images/gem-blue-sapphire.webp", imageAlt: "Illustrative blue faceted gemstone; identity, treatment and origin are not verified.", imageNote: "Illustrative image only — not an identified gem or product listing." },
      { id: "jewelry", title: "Jewelry", description: "A broad category concept for jewellery-related items.", image: "/images/jewellery-design-cad.webp", imageAlt: "Illustrative jewellery design scene; no product or GDI facility is represented.", imageNote: "Illustrative image only — no listed item or specification." },
      { id: "design-craft", title: "Design & Craft", description: "A category concept for design and craft themes related to jewellery.", image: "/images/gem-cutting-lapidary.webp", imageAlt: "Illustrative lapidary workstation; no GDI workshop or service is represented.", imageNote: "Illustrative image only — not a current service or product." },
    ],
  },
  {
    id: "machines-equipment-materials",
    title: "Machines, Equipment & Materials Shop",
    href: "/shop/machines-equipment-materials",
    description: "A planned showroom area for broad equipment and materials category concepts.",
    note: "Category preview only. No products, manufacturers, technical specifications, stock or prices are published.",
    categories: [
      { id: "gemmology-equipment", title: "Gemmology Equipment", description: "A category concept related to gem observation and study.", image: "/images/gem-spectroscopy-tech.webp", imageAlt: "Illustrative laboratory instrument beside a gem display; no make or model is identified.", imageNote: "Illustrative image only — no equipment model or specification is claimed." },
      { id: "lapidary-equipment", title: "Lapidary Equipment", description: "A category concept related to lapidary topics in the supplied course guide.", image: "/images/gem-cutting-lapidary.webp", imageAlt: "Illustrative lapidary workstation; no equipment specification is identified.", imageNote: "Illustrative image only — no machine, brand or specification is listed." },
      { id: "jewelry-tools-materials", title: "Jewelry Tools & Materials", description: "A category concept for jewellery tools and material topics.", image: "/images/jewellery-design-cad.webp", imageAlt: "Illustrative jewellery design scene; no tool, software or material is identified.", imageNote: "Illustrative image only — not a product or specification." },
    ],
  },
];

export type ShopProduct = {
  id: string;
  title: string;
  categoryId: string;
  description: string;
  price?: string;
  availability?: string;
  specifications?: readonly string[];
};

/** Keep this empty until public listings and their details are approved by GDI. */
export const SHOP_PRODUCTS: readonly ShopProduct[] = [];
