// Copy for /service-areas and /service-areas/[slug]. The areas themselves live in Sanity
// (Content → Service areas at /admin/content). Anything an area fills in the Studio wins.

import { site } from "@/content/home";

/** "Tarpon Springs, FL" */
export const placeName = (a: { name: string; state: string }) => `${a.name}, ${a.state}`;

export const locationsMeta = {
  title: "Service Areas: Web Design Across Tampa Bay",
  description:
    "Websites and lead systems for service businesses in Pinellas, Hillsborough, Pasco, Manatee and Sarasota counties. See the work I've done near you.",
  path: "/service-areas",
};

export const locationsHero = {
  eyebrow: "Service areas",
  headline: "Websites for service businesses across Tampa Bay",
  body: "I build for the trades and local businesses of Florida's Gulf Coast, from Tarpon Springs to Sarasota. Pick your town to see the work I've done nearby and the industries I serve there.",
};

/** The map of the US on /service-areas: one pulsing dot per area. */
export const locationMap = {
  eyebrow: "On the map",
  heading: "Based in Tampa Bay, building for businesses across the country",
  body: (areas: number, states: number) =>
    `${areas} service ${areas === 1 ? "area" : "areas"} in ${states} ${states === 1 ? "state" : "states"}, and I work remotely with businesses anywhere else. Pick a town to see the work I've done there.`,
  mapLabel: (places: string) => `Map of the United States with a dot on each service area: ${places}.`,
  listLabel: "Service areas by state",
};

export const locationBrowser = {
  eyebrow: "Pick your town",
  heading: "Where I work",
  localWork: (n: number) => (n === 1 ? "1 local project" : `${n} local projects`),
  go: "See this area",
  empty: "Area pages are on their way. In the meantime, here's everywhere I work.",
  alsoEyebrow: "Also serving",
  alsoHeading: "The rest of Tampa Bay and the Gulf Coast",
  alsoBody: "No page for your town yet? I still work there. These are the areas I cover today:",
};

export const locationsCta = {
  eyebrow: "Free 15 minute call",
  heading: "Find out what your website is costing you",
  body: "I'll check your phone buttons, your forms and your Google listing, and tell you what to fix first, whether you hire me or not.",
  primaryCta: { label: "Book a free call", href: site.bookHref },
};

/** Labels and fallbacks for /service-areas/[slug]. */
export const locationPage = {
  crumbs: { home: { label: "Service areas", href: "/service-areas" } },
  eyebrow: (place: string) => `Web design in ${place}`,
  title: (place: string) => `Web Design in ${place}`,
  primaryCta: { label: "Book a free call", href: site.bookHref },
  workLink: "See local work",
  badge: (n: number) => (n === 1 ? "1 local client" : `${n} local clients`),
  notes: { eyebrow: "Working here", heading: (name: string) => `Building for ${name} businesses` },
  work: {
    eyebrow: "Client work",
    heading: (name: string) => `Websites I've built in ${name}`,
    industry: (name: string) => `More ${name.toLowerCase()} websites`,
    read: "Read the case study",
    all: "All work",
    countyEyebrow: "Nearby work",
    countyHeading: (county: string) => `Recent work in ${county}`,
    latestEyebrow: "Same playbook, different town",
    latestHeading: "Recent work from other areas",
  },
  industries: {
    eyebrow: "Industries",
    heading: (name: string) => `Trades I build for in ${name}`,
    localWork: "Local client",
    go: "See how I help",
    all: "All industries",
  },
  services: {
    eyebrow: "Services",
    heading: (name: string) => `What I can do for your ${name} business`,
  },
  faqs: { eyebrow: "Questions", heading: "What owners here ask me first" },
  nearby: { label: "Nearby areas I serve", all: "All service areas" },
  cta: {
    eyebrow: "Free 15 minute call",
    heading: (name: string) => `Let's get ${name} calling you first`,
    body: "I'll check your phone buttons, your forms and your Google listing, and tell you what to fix first, whether you hire me or not.",
    secondaryCta: { label: "See pricing", href: "/pricing" },
  },
};

/** On /industries/[slug]: the areas that list the industry. */
export const industryAreas = {
  label: (industry: string) => `Where I build for ${industry.toLowerCase()}`,
  all: "All service areas",
};
