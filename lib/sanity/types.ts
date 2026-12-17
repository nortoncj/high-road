// Shapes returned by the GROQ queries in ./queries.ts. Keep the two files in step.
// Every field the Studio doesn't require can come back null.

import type { PortableTextBlock } from "@portabletext/react";

export type SanityImage = {
  asset?: { _ref: string } | null;
  crop?: { top: number; bottom: number; left: number; right: number } | null;
  hotspot?: { x: number; y: number; height: number; width: number } | null;
  alt?: string | null;
  caption?: string | null;
  /** Tiny base64 preview from Sanity, used as the blur placeholder. */
  lqip?: string | null;
  width?: number | null;
  height?: number | null;
};

export type CategoryRef = { title: string; slug: string };

export type PostCard = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  publishedAt: string | null;
  featured: boolean | null;
  /** "guide" | "story" | "checklist" | "opinion" */
  format: string | null;
  readMinutes: number;
  image: SanityImage | null;
  category: CategoryRef | null;
};

export type CaseStudyCard = {
  _id: string;
  slug: string;
  /** Business name, falling back to the testimonial's business, then the title. */
  name: string;
  /** First item of the free-text industry field, e.g. "Contractor". */
  sector: string | null;
  location: string | null;
  excerpt: string | null;
  image: SanityImage | null;
};

/* ---------- Custom blocks inside a post body ---------- */

export type CalloutTarget = {
  _type: "post" | "caseStudy";
  slug: string;
  title: string;
  excerpt: string | null;
  image: SanityImage | null;
};

export type CalloutCardBlock = {
  _type: "calloutCard";
  _key: string;
  kicker?: string | null;
  title?: string | null;
  text?: string | null;
  href?: string | null;
  linkLabel?: string | null;
  image?: SanityImage | null;
  target?: CalloutTarget | null;
};

export type ChecklistBlock = {
  _type: "checklist";
  _key: string;
  eyebrow?: string | null;
  heading?: string | null;
  items?: string[] | null;
  doneMessage?: string | null;
};

export type CodeBlock = { _type: "code"; _key: string; code?: string; language?: string; filename?: string };

export type TableBlock = {
  _type: "contentTable";
  _key: string;
  table?: { rows?: { _key: string; cells?: string[] }[] } | null;
  caption?: string | null;
  hasHeaderRow?: boolean | null;
  note?: string | null;
};

export type BodyImageBlock = SanityImage & { _type: "image"; _key: string };

export type PostBodyBlock =
  PortableTextBlock | CalloutCardBlock | ChecklistBlock | CodeBlock | TableBlock | BodyImageBlock;

export type Seo = { title?: string | null; description?: string | null; keywords?: string[] | null };

export type PostDetail = PostCard & {
  updatedAt: string;
  body: PostBodyBlock[] | null;
  seo: Seo | null;
  categories: CategoryRef[] | null;
  /** Picked in the Studio. Topped up with the newest ones on the page. */
  pickedCaseStudies: CaseStudyCard[] | null;
  latestCaseStudies: CaseStudyCard[];
  sameCategory: PostCard[];
  latest: PostCard[];
};

/* ---------- Industries ---------- */

export type IndustryGroup = "home" | "makers" | "food" | "care";

export type Industry = {
  _id: string;
  name: string;
  slug: string;
  group: IndustryGroup | null;
  line: string | null;
  clientWork: boolean | null;
  image: SanityImage | null;
  hasCaseStudy: boolean;
};

export type IndustryStat = {
  _key: string;
  value: string;
  label: string;
  source: string | null;
  sourceUrl: string | null;
};
export type IndustryProblem = { _key: string; title: string; body: string | null };
export type IndustrySolution = { _key: string; title: string; body: string | null; points: string[] | null };
export type Faq = { _key: string; question: string; answer: string };

export type IndustryCaseStudy = CaseStudyCard & {
  highlight: { label: string | null; value: string | null } | null;
  testimonial: { quote?: string | null; authorName?: string | null; authorBusiness?: string | null } | null;
};

export type IndustryDetail = Omit<Industry, "hasCaseStudy"> & {
  updatedAt: string;
  eyebrow: string | null;
  headline: string | null;
  intro: string | null;
  stats: IndustryStat[] | null;
  problemsHeading: string | null;
  problems: IndustryProblem[] | null;
  solutionsHeading: string | null;
  solutions: IndustrySolution[] | null;
  faqs: Faq[] | null;
  cta: {
    heading?: string | null;
    body?: string | null;
    secondaryLabel?: string | null;
    secondaryHref?: string | null;
  } | null;
  seo: { title?: string | null; description?: string | null } | null;
  caseStudies: IndustryCaseStudy[] | null;
  /** Recent work from other industries, for when this one has no case study yet. */
  otherCaseStudies: CaseStudyCard[];
  others: { name: string; slug: string; group: IndustryGroup | null }[];
  /** Service areas that list this industry or hold one of its case studies. */
  areas: LocationLink[];
};

/* ---------- Service areas ---------- */

export type LocationLink = { name: string; state: string; slug: string; county?: string | null };

/** A case study as the query returns it, before data.ts merges its areas into one list. */
export type CaseStudyDetailRaw = Omit<CaseStudyDetail, "areas"> & {
  pickedAreas: (LocationLink & { _id: string })[] | null;
  oldArea: (LocationLink & { _id: string }) | null;
  listedOn: (LocationLink & { _id: string })[] | null;
};

/** Enough of an industry for a linked card on an area page. */
export type IndustryLink = {
  _id: string;
  name: string;
  slug: string;
  line: string | null;
  group: IndustryGroup | null;
  image: SanityImage | null;
};

export type Location = {
  _id: string;
  name: string;
  state: string;
  county: string;
  slug: string;
  line: string | null;
  /** "27.9506, -82.4572", pasted from Google Maps. */
  mapPin: string | null;
  image: SanityImage | null;
  /** Industry names picked in the Studio. */
  industries: string[] | null;
  /** One entry per local case study, with its industry's name if it has an industry page. */
  work: { industry: string | null }[];
};

export type LocalCaseStudy = IndustryCaseStudy & { industry: IndustryLink | null };

export type LocationDetail = Omit<Location, "industries" | "work" | "mapPin"> & {
  updatedAt: string;
  eyebrow: string | null;
  headline: string | null;
  intro: string | null;
  localNotes: { _key: string; title: string; body: string | null }[] | null;
  faqs: Faq[] | null;
  cta: { heading?: string | null; body?: string | null } | null;
  seo: { title?: string | null; description?: string | null } | null;
  /** Picked on the area or whose "Service area" is this one. Picked ones first, in the Studio's order. */
  caseStudies: LocalCaseStudy[];
  /** Ids of the case studies picked on the area, in order. */
  pickedWork: string[] | null;
  pickedIndustries: IndustryLink[] | null;
  /** Fallback proof when there's no local work yet. */
  countyWork: CaseStudyCard[];
  latestWork: CaseStudyCard[];
  nearby: LocationLink[] | null;
  sameCounty: LocationLink[];
};

/* ---------- Case studies ---------- */

export type Fact = { _key: string; label: string; value: string };
export type BeforeAfterRow = { _key: string; label: string; before: string | null; after: string | null };
export type PlanStep = { _key: string; title: string; short: string | null; did: string | null; why: string | null };
export type ResultTile = { _key: string; label: string; value: string; note: string | null; highlight: boolean | null };
export type ChartPoint = { _key: string; label: string; value: number; after: boolean | null };
export type Takeaway = { _key: string; title: string; text: string | null };
export type Outcome = {
  _key: string;
  metric: string;
  before: string | null;
  after: string | null;
  delta: string | null;
  isEstimated: boolean | null;
};

export type CaseStudyDetail = CaseStudyCard & {
  title: string;
  updatedAt: string;
  publishedAt: string | null;
  headline: string | null;
  /** The finished site. Empty until it goes live. */
  liveUrl: string | null;
  facts: Fact[] | null;
  summary: { problem?: string | null; plan?: string | null; result?: string | null } | null;
  problemHeading: string | null;
  beforeAfter: BeforeAfterRow[] | null;
  beforeImage: SanityImage | null;
  afterImage: SanityImage | null;
  steps: PlanStep[] | null;
  results: ResultTile[] | null;
  resultsChart: { title?: string | null; note?: string | null; points?: ChartPoint[] | null } | null;
  outcomes: Outcome[] | null;
  testimonial: {
    quote?: string | null;
    authorName?: string | null;
    authorBusiness?: string | null;
    authorPhoto?: SanityImage | null;
  } | null;
  takeaways: Takeaway[] | null;
  underTheHood: string[] | null;
  techStack: string[] | null;
  gallery: SanityImage[] | null;
  /** Older case studies keep their story in these three rich text fields. */
  problem: PortableTextBlock[] | null;
  solution: PortableTextBlock[] | null;
  systemBuilt: PortableTextBlock[] | null;
  /** metaTitle and metaDescription are the old names, read until every case study is moved over
   *  (npm run sanity:rename-seo). */
  seo: {
    title?: string | null;
    description?: string | null;
    metaTitle?: string | null;
    metaDescription?: string | null;
  } | null;
  industryPage: { name: string; slug: string } | null;
  /** The service area pages this client belongs on: its own picks first, then areas that picked it. */
  areas: LocationLink[];
  pickedPosts: PostCard[] | null;
  latestPosts: PostCard[];
};
