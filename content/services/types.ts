// Shapes for the service pages. Each service is one file in this folder; content/services.ts lists
// them in order and holds the copy for /services itself.

import type { StaticImageData } from "next/image";

export type Photo = { src: StaticImageData; alt: string };

export type ServiceIcon = "website" | "brand" | "map" | "bell" | "users" | "chart" | "shield";

/** Pictures drawn in code (components/services/Mockups.tsx). Decorative: the copy beside each one says the same thing. */
export type MockupName =
  | "makeover"
  | "phone"
  | "alerts"
  | "timeline"
  | "booking"
  | "maps"
  | "reviews"
  | "application"
  | "leads"
  | "applicants"
  | "automation"
  | "care"
  | "report"
  | "logoSet"
  | "palette"
  | "applied";

/** Beside each feature: a photo, or one of the mockups. */
export type Visual = { photo: Photo } | { mockup: MockupName };

export type Feature = {
  title: string;
  body: string;
  points: string[];
  visual: Visual;
  link?: { label: string; href: string };
};

export type ToolIcon =
  | "wordpress"
  | "nextjs"
  | "speed"
  | "lock"
  | "google"
  | "maps"
  | "chart"
  | "code"
  | "pin"
  | "pages"
  | "star"
  | "phone"
  | "database"
  | "mail"
  | "message"
  | "calendar"
  | "reply"
  | "briefcase"
  | "mobile"
  | "bell"
  | "list"
  | "report"
  | "automation"
  | "plug"
  | "analytics"
  | "cloud"
  | "backup"
  | "shield"
  | "vector"
  | "image"
  | "palette"
  | "type"
  | "print";

/** One tool or technology, explained in a sentence a business owner would use. */
export type Tool = { icon: ToolIcon; name: string; what: string };

export type PriceLine = { label: string; price: string; note?: string };

export type Faq = { q: string; a: string };

/** A narrower strip of client sites: only the named projects from the homepage's recent work, plus
 *  a card naming more clients that aren't on the site yet. */
export type WorkPick = {
  heading: string;
  /** Names exactly as they appear in recentWork in content/home.ts. A typo fails the build. */
  projects: string[];
  more?: { heading: string; names: string[] };
};

export type Service = {
  /** The page lives at /services/<slug>. */
  slug: string;
  /** Short name for tags, breadcrumbs and links, e.g. "Websites". */
  label: string;
  icon: ServiceIcon;
  /** What the owner gets, in their words. The card title on /services. */
  title: string;
  /** The search phrase this page targets. Goes in the structured data; work it into meta, headline and intro by hand. */
  keyword: string;
  /** One or two sentences on the card. */
  summary: string;
  /** Three short points on the card. */
  highlights: string[];
  /** Short price line on the card, e.g. "From $600". */
  price: string;
  image: Photo;
  meta: { title: string; description: string };
  hero: {
    eyebrow: string;
    /** The page's H1. Lead with the keyword, end with the benefit. */
    headline: string;
    intro: string;
    /** Chip on the hero photo. Keep it short and true. */
    badge: string;
    reassurances: string[];
  };
  /** "Sound familiar?" Composite lines from owners, not testimonials: never put a name on one. */
  pains: { heading: string; items: string[] };
  features: { heading: string; items: Feature[]; note?: string };
  tools: { items: Tool[] };
  pricing: { heading: string; body: string; lines: PriceLine[]; note?: string };
  faqs: Faq[];
  /** Show the strip of real client sites under the hero: true for all of them, or a pick. */
  work?: true | WorkPick;
  /** The closing band. Blank uses the default in content/services.ts. */
  cta?: { heading: string; body: string };
};
