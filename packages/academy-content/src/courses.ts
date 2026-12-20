export const COURSE_CATEGORIES = [
  "Gemmology",
  "Gem Trade",
  "Treatment",
  "Lapidary",
  "Jewellery Design",
  "Jewellery Production",
  "Stone Setting",
  "Finishing",
] as const;

export type CourseCategory = (typeof COURSE_CATEGORIES)[number];

export type CoursePhoto = {
  src: string;
  alt: string;
  caption: string;
};

export type AcademyCourse = {
  number: number;
  slug: string;
  title: string;
  category: CourseCategory;
  introduction: string;
  hours: string;
  trainingDays: string | null;
  feeLkr: string;
  feeNote?: string;
  image: CoursePhoto;
  gallery: CoursePhoto[];
  topics: string[];
  practicalActivities: string[];
  learningOutcomes: string[];
};

const photo = (src: string, alt: string, caption: string): CoursePhoto => ({
  src: `/images/${src}.webp`,
  alt,
  caption,
});

const gemMacro = photo(
  "hero-gems",
  "Illustrative loose gemstones on a pale display surface; identities and origins are not verified.",
  "Illustrative gemstone imagery only; not a verified specimen or product.",
);
const labScene = photo(
  "academy-lab",
  "Illustrative gem-observation scene with people using a loupe and microscope.",
  "Illustrative scene only; not GDI staff, premises, equipment, or a course currently being delivered.",
);
const sapphireMacro = photo(
  "gem-blue-sapphire",
  "Illustrative faceted blue gemstone; identity, treatment, and origin are not verified.",
  "Blue gemstone reference image only; not an identified or treated course specimen.",
);
const tradeScene = photo(
  "global-gem-trade",
  "Illustrative jewellery and gemstone exhibition scene.",
  "Illustrative trade-setting image only; not a GDI event, partnership, or sales service.",
);
const labInstrument = photo(
  "gem-spectroscopy-tech",
  "Illustrative laboratory instrument beside a gemstone display.",
  "Illustrative equipment image only; the guide does not specify instrument models or GDI equipment.",
);
const lapidaryScene = photo(
  "gem-cutting-lapidary",
  "Illustrative lapidary workstation with a person shaping a gemstone.",
  "Illustrative lapidary scene only; workshop access and demonstrations require approval.",
);
const ringDesign = photo(
  "jewellery-design-cad",
  "Illustrative jewellery workbench with a ring and a computer-aided design view.",
  "Illustrative jewellery-design image only; the guide does not name software or facilities.",
);
const sapphireSet = photo(
  "hero-sapphire-arrangement",
  "Illustrative blue gemstones arranged on a display surface; identities and treatments are not verified.",
  "Illustrative sapphire-colour reference only; not a Geuda sample or treatment result.",
);
const labLearners = photo(
  "hero-students-lab",
  "Illustrative group gem-learning scene with microscopes and a display screen.",
  "Illustrative scene only; not a representation of GDI students, faculty, or campus.",
);
const designDiscussion = photo(
  "course-vip-mentorship",
  "Illustrative jewellery consultation with a loupe and gemstone tray.",
  "Illustrative jewellery discussion only; not a GDI instructor, client, or mentorship offer.",
);
const digitalGemView = photo(
  "course-online-cohort",
  "Illustrative desk display showing a gemstone image and reference tray.",
  "Illustrative visual only; the supplied guide does not specify online delivery.",
);
const rubyMacro = photo(
  "gem-ruby",
  "Illustrative red faceted gemstone; identity, treatment, and origin are not verified.",
  "Illustrative gemstone close-up only; not a setting or grading sample.",
);
const padparadschaMacro = photo(
  "gem-padparadscha",
  "Illustrative pink-orange faceted gemstone; identity, treatment, and origin are not verified.",
  "Illustrative gemstone close-up only; no gem identification or origin is claimed.",
);
const catEyeMacro = photo(
  "gem-cats-eye",
  "Illustrative gemstone with a visible band of reflected light; identity is not verified.",
  "Illustrative gemstone close-up only; no gem identification or origin is claimed.",
);
const starSapphireMacro = photo(
  "gem-star-sapphire",
  "Illustrative blue star-like gemstone; identity, treatment, and origin are not verified.",
  "Illustrative gemstone close-up only; not a verified setting or treatment sample.",
);
const alexandriteMacro = photo(
  "gem-alexandrite",
  "Illustrative colour-changing gemstone image; identity and colour-change properties are not verified.",
  "Illustrative gemstone imagery only; no gem identification is claimed.",
);

export const COURSES: readonly AcademyCourse[] = [
  {
    number: 1,
    slug: "gemmology-basic-level-1",
    title: "Gemmology - Basic Level 1",
    category: "Gemmology",
    introduction:
      "An introduction to gemstone science, identification and the language used in the gem industry.",
    hours: "40",
    trainingDays: "5",
    feeLkr: "72,000",
    image: labScene,
    gallery: [sapphireMacro, labInstrument, gemMacro],
    topics: [
      "Gemstone formation, mineral families and common gem varieties",
      "Physical and optical properties: colour, clarity, lustre and hardness",
      "Natural, synthetic and imitation materials; basic treatment awareness",
      "Introduction to gemological instruments and observation records",
      "Gemstone terminology, care, ethical disclosure and basic report reading",
    ],
    practicalActivities: [
      "Examine labelled specimens using a loupe and microscope under supervision",
      "Compare visible features of natural and imitation reference samples",
      "Record observations in a structured gemstone worksheet",
      "Interpret sample identification reports and discuss their limitations",
    ],
    learningOutcomes: [
      "Recognise common gem varieties and describe observable features",
      "Explain the purpose of basic gemological instruments",
      "Prepare a simple observation record without making unsupported identification claims",
    ],
  },
  {
    number: 2,
    slug: "gemmology-advanced",
    title: "Gemmology - Advanced",
    category: "Gemmology",
    introduction:
      "Build on foundational gemmology with more detailed interpretation of gemstone characteristics and identification evidence.",
    hours: "40",
    trainingDays: "5",
    feeLkr: "72,000",
    image: labInstrument,
    gallery: [labScene, sapphireMacro, alexandriteMacro],
    topics: [
      "Advanced optical behaviour and crystal characteristics",
      "Inclusion patterns and microscope-based interpretation",
      "Natural versus laboratory-grown gemstones; treatment indicators",
      "Comparative interpretation of instrument findings and report terminology",
      "Uncertainty, disclosure and referral to specialist testing",
    ],
    practicalActivities: [
      "Compare instructor-prepared inclusion images and reference specimens",
      "Interpret sample instrument readings and identification case studies",
      "Draft a structured identification report from supplied evidence",
      "Review ambiguous cases and identify when laboratory confirmation is needed",
    ],
    learningOutcomes: [
      "Interpret multiple sources of gemstone identification evidence",
      "Distinguish observations from conclusions and express uncertainty",
      "Explain the limitations of identification and treatment assessment",
    ],
  },
  {
    number: 3,
    slug: "gem-trading",
    title: "Gem Trading",
    category: "Gem Trade",
    introduction:
      "An introduction to responsible gemstone commerce, valuation factors and the documentation used in buying and selling.",
    hours: "16",
    trainingDays: "2",
    feeLkr: "TBC",
    image: tradeScene,
    gallery: [gemMacro, sapphireMacro, padparadschaMacro],
    topics: [
      "Gemstone market terminology and the supply chain",
      "Quality factors affecting commercial value",
      "Reading laboratory reports and checking supplier documentation",
      "Pricing concepts, negotiation and inventory records",
      "Ethical sourcing, treatment disclosure and trade compliance awareness",
    ],
    practicalActivities: [
      "Compare simulated gemstone listings and quality descriptions",
      "Evaluate sample quotations using a structured comparison sheet",
      "Prepare a mock inventory record and transparent product description",
      "Role-play a simulated buyer-seller discussion using fictional transactions",
    ],
    learningOutcomes: [
      "Describe commercial factors that influence gemstone value",
      "Compare offers and identify information gaps",
      "Prepare clear and responsible trade documentation",
    ],
  },
  {
    number: 4,
    slug: "geuda-heat-treatment",
    title: "Geuda Heat Treatment",
    category: "Treatment",
    introduction:
      "A conceptual introduction to geuda material, gemstone enhancement science and responsible treatment disclosure.",
    hours: "16",
    trainingDays: "2",
    feeLkr: "60,000",
    image: sapphireSet,
    gallery: [sapphireMacro, labScene, gemMacro],
    topics: [
      "Geuda material and its relationship to sapphire",
      "Overview of colour and clarity changes associated with treatment",
      "Recognition of treated versus untreated reference samples",
      "Laboratory documentation, quality assessment and disclosure",
      "Facility safety, risk awareness and professional treatment limitations",
    ],
    practicalActivities: [
      "Examine instructor-prepared before-and-after specimens and images",
      "Compare sample laboratory reports and treatment disclosures",
      "Observe a qualified instructor-led demonstration from a safe viewing area, if approved",
      "Complete a case-study worksheet on treatment outcomes and quality evaluation",
    ],
    learningOutcomes: [
      "Explain the purpose and limitations of geuda treatment",
      "Compare documented visual changes in reference material",
      "Understand why specialist facilities and disclosure are essential",
    ],
  },
  {
    number: 5,
    slug: "gem-cutting-lapidary-art",
    title: "Gem Cutting (Lapidary Art)",
    category: "Lapidary",
    introduction:
      "Explore the principles of shaping, proportion, faceting and polishing that influence gemstone appearance and value.",
    hours: "24",
    trainingDays: "3",
    feeLkr: "72,000",
    image: lapidaryScene,
    gallery: [gemMacro, sapphireMacro, starSapphireMacro],
    topics: [
      "Rough gemstone characteristics and design considerations",
      "Common cut styles, symmetry and proportion",
      "Overview of lapidary equipment and workshop safety",
      "Surface quality, polishing concepts and common defects",
      "Quality inspection and finished-stone documentation",
    ],
    practicalActivities: [
      "Assess instructor-provided rough and finished specimens",
      "Sketch proposed cut shapes and compare proportion diagrams",
      "Observe qualified instructor demonstrations of workshop equipment",
      "Inspect finished samples and record symmetry and surface-quality observations",
    ],
    learningOutcomes: [
      "Describe how cut and proportion influence appearance",
      "Recognise common finished-stone quality issues",
      "Explain the stages of a professional lapidary workflow",
    ],
  },
  {
    number: 6,
    slug: "jewellery-design-manual",
    title: "Jewellery Design (Manual)",
    category: "Jewellery Design",
    introduction:
      "Develop visual design skills to communicate jewellery ideas through hand-drawn concepts and presentation sheets.",
    hours: "40",
    trainingDays: "5",
    feeLkr: "72,000",
    image: gemMacro,
    gallery: [designDiscussion, ringDesign, sapphireMacro],
    topics: [
      "Design elements: line, form, balance and proportion",
      "Jewellery categories, styles and gemstone shapes",
      "Hand sketching and orthographic presentation concepts",
      "Design development from a client brief",
      "Material considerations, wearability and presentation",
    ],
    practicalActivities: [
      "Create concept sketches for rings, pendants or earrings",
      "Develop a design sheet with annotated gemstone shapes",
      "Compare alternative designs against a sample client brief",
      "Present a final hand-drawn concept for constructive feedback",
    ],
    learningOutcomes: [
      "Translate a design brief into a clear visual concept",
      "Communicate proportions and design intent through sketches",
      "Present a coherent jewellery design portfolio sheet",
    ],
  },
  {
    number: 7,
    slug: "jewellery-cad-cam",
    title: "Jewellery CAD/CAM",
    category: "Jewellery Design",
    introduction:
      "Explore digital jewellery design and the relationship between computer-aided models and professional production workflows.",
    hours: "40",
    trainingDays: "5",
    feeLkr: "96,000",
    image: ringDesign,
    gallery: [digitalGemView, sapphireMacro, designDiscussion],
    topics: [
      "Introduction to jewellery CAD interfaces and digital geometry",
      "Designing basic jewellery forms and gemstone arrangements",
      "Dimensions, proportion and model organisation",
      "Digital presentation, rendering and design revision",
      "CAM workflow concepts, file handover and model quality checks",
    ],
    practicalActivities: [
      "Create a simple digital jewellery concept using approved software",
      "Develop alternative design variations and visual previews",
      "Review a sample model against design and dimension requirements",
      "Prepare a presentation file and mock production handover checklist",
    ],
    learningOutcomes: [
      "Create and communicate a basic digital jewellery model",
      "Recognise common modelling and handover issues",
      "Explain the relationship between CAD design and CAM production",
    ],
  },
  {
    number: 8,
    slug: "jewellery-manufacturing-master-model-making",
    title: "Jewellery Manufacturing (Master Model Making)",
    category: "Jewellery Production",
    introduction:
      "Understand how jewellery design concepts are translated into master models and assessed for professional manufacture.",
    hours: "64",
    trainingDays: "8",
    feeLkr: "144,000",
    image: designDiscussion,
    gallery: [ringDesign, lapidaryScene, labLearners],
    topics: [
      "Master model purpose and production workflow",
      "Material and model selection concepts",
      "Design interpretation, dimensions and tolerances",
      "Surface quality, fit and prototype evaluation",
      "Quality assurance, documentation and workshop safety",
    ],
    practicalActivities: [
      "Review a design brief and develop a non-hazardous prototype concept",
      "Examine reference master models and compare their features",
      "Observe qualified instructor-led workshop demonstrations",
      "Document prototype quality and present improvement suggestions",
    ],
    learningOutcomes: [
      "Explain the role of a master model in jewellery production",
      "Interpret basic design requirements and quality criteria",
      "Evaluate sample models for consistency and presentation",
    ],
  },
  {
    number: 9,
    slug: "jewellery-casting",
    title: "Jewellery Casting",
    category: "Jewellery Production",
    introduction:
      "Study the principles of jewellery casting and how professional production teams evaluate cast components.",
    hours: "24",
    trainingDays: null,
    feeLkr: "84,000",
    image: labLearners,
    gallery: [ringDesign, gemMacro, designDiscussion],
    topics: [
      "Casting workflow overview and master model relationship",
      "Common casting methods and materials at a conceptual level",
      "Typical casting defects and quality considerations",
      "Production documentation and finishing overview",
      "Foundry safety and specialist equipment awareness",
    ],
    practicalActivities: [
      "Compare instructor-prepared master models and finished cast samples",
      "Identify visible defects in sample components and photographs",
      "Observe qualified instructor demonstrations from a safe viewing area",
      "Complete a casting quality inspection worksheet",
    ],
    learningOutcomes: [
      "Describe the major stages of jewellery casting",
      "Recognise common casting defects in finished examples",
      "Understand professional safety and quality control requirements",
    ],
  },
  {
    number: 10,
    slug: "jewellery-stone-setting",
    title: "Jewellery Stone Setting",
    category: "Stone Setting",
    introduction:
      "Explore common gemstone setting styles, design considerations and quality standards for secure and attractive jewellery.",
    hours: "24",
    trainingDays: null,
    feeLkr: "72,000",
    image: starSapphireMacro,
    gallery: [designDiscussion, ringDesign, rubyMacro],
    topics: [
      "Common setting styles: prong, bezel, channel and related designs",
      "Gemstone shape, dimensions and setting compatibility",
      "Setting design, stability and wearability",
      "Overview of specialist setting tools and workshop safety",
      "Inspection criteria, stone protection and quality documentation",
    ],
    practicalActivities: [
      "Compare finished setting styles using reference jewellery",
      "Review design drawings and identify suitable setting concepts",
      "Observe qualified instructor-led demonstrations",
      "Inspect sample pieces for alignment, finish and apparent quality concerns",
    ],
    learningOutcomes: [
      "Identify common setting styles and their design purposes",
      "Explain compatibility and quality considerations",
      "Document visible setting quality observations",
    ],
  },
  {
    number: 11,
    slug: "micro-setting",
    title: "Micro Setting",
    category: "Stone Setting",
    introduction:
      "Explore precision-focused jewellery setting and the design and inspection principles associated with small gemstone arrangements.",
    hours: "24",
    trainingDays: null,
    feeLkr: "120,000",
    image: rubyMacro,
    gallery: [catEyeMacro, starSapphireMacro, ringDesign],
    topics: [
      "Micro setting concepts and common design applications",
      "Small gemstone arrangement, spacing and visual consistency",
      "Magnification and specialist equipment awareness",
      "Quality criteria: alignment, finish and uniformity",
      "Professional safety, inspection and production limitations",
    ],
    practicalActivities: [
      "Examine instructor-prepared micro-set jewellery under magnification",
      "Compare sample layouts and identify differences in consistency",
      "Observe qualified instructor demonstrations from a safe position",
      "Prepare an inspection record for a sample micro-set piece",
    ],
    learningOutcomes: [
      "Describe micro setting and its specialised applications",
      "Recognise visual quality differences in small gemstone layouts",
      "Explain the importance of professional inspection and precision",
    ],
  },
  {
    number: 12,
    slug: "jewellery-electroplating-gold-rhodium-silver",
    title: "Jewellery Electroplating (Gold, Rhodium & Silver)",
    category: "Finishing",
    introduction:
      "Understand decorative jewellery finishes and the professional quality and safety considerations associated with electroplating.",
    hours: "4 or 8",
    trainingDays: null,
    feeLkr: "72,000 / 120,000",
    feeNote: "The supplied guide pairs LKR 72,000 with 4 hours and LKR 120,000 with 8 hours, respectively.",
    image: padparadschaMacro,
    gallery: [catEyeMacro, sapphireMacro, rubyMacro],
    topics: [
      "Purpose of gold, rhodium and silver finishes",
      "Overview of coating appearance, durability and material compatibility",
      "Surface quality and finish defects",
      "Professional facility requirements and chemical safety awareness",
      "Customer care guidance and transparent finish disclosure",
    ],
    practicalActivities: [
      "Compare instructor-prepared plated and unplated reference pieces",
      "Evaluate sample finishes for colour, uniformity and visible defects",
      "Observe a qualified professional demonstration only where safety controls permit",
      "Prepare a finish comparison and customer-care information sheet",
    ],
    learningOutcomes: [
      "Explain the purpose and differences of common decorative finishes",
      "Recognise visible finish quality issues",
      "Understand why specialist facilities and safety controls are necessary",
    ],
  },
] as const satisfies readonly AcademyCourse[];

export const COURSE_SOURCE_NOTICE =
  "The supplied guide labels these proposed learning outlines for academic review, not official accredited syllabuses. Proposed content and practical activities require lecturer approval. Delivery, equipment access, entry requirements, assessment and certification terms are not confirmed.";

export const COURSE_FEE_NOTICE =
  "The PDF says: ‘Individual fees use the latest 20% increase supplied in the conversation.’ This is the guide’s stated fee basis, not independent confirmation of approval. Fees are individual-course figures, not a package quotation; confirm each amount with the GDI owner before publication.";

export const COURSE_PROGRAM_TOTALS = {
  hours: "356 or 360 training hours, depending on the 4- or 8-hour electroplating option.",
  subtotal:
    "LKR 936,000 or LKR 984,000 known individual-fee subtotal, excluding Gem Trading. These are arithmetic totals only; no complete package fee is confirmed.",
} as const;

export const COURSE_DETAIL_FIELDS_NOT_PROVIDED = [
  "Entry requirements",
  "Delivery method and location",
  "Language of instruction",
  "Assessment arrangements",
  "Qualification or certification terms",
  "Accreditation or regulatory recognition",
] as const;

export const COURSE_LESSON_SEQUENCE_NOTICE =
  "The supplied guide lists proposed topics, practical learning activities and expected outcomes. It does not provide a lesson-by-lesson or module-by-module sequence.";

export function getCourseBySlug(slug: string) {
  return COURSES.find((course) => course.slug === slug);
}

export function filterCourses({
  query,
  category,
  savedOnly,
  savedSlugs,
}: {
  query: string;
  category: CourseCategory | "All disciplines";
  savedOnly: boolean;
  savedSlugs: readonly string[];
}) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const saved = new Set(savedSlugs);

  return COURSES.filter((course) => {
    const matchesCategory =
      category === "All disciplines" || course.category === category;
    const matchesSaved = !savedOnly || saved.has(course.slug);
    const searchableText = [
      course.title,
      course.introduction,
      course.category,
      ...course.topics,
      ...course.practicalActivities,
      ...course.learningOutcomes,
    ]
      .join(" ")
      .toLocaleLowerCase();
    const matchesQuery =
      normalizedQuery.length === 0 || searchableText.includes(normalizedQuery);

    return matchesCategory && matchesSaved && matchesQuery;
  });
}
