import { locationBrowser, placeName } from "@/content/locations";
import { toImg, type Img } from "@/lib/sanity/image";
import type { IndustryLink, Location, LocationDetail, LocationLink } from "@/lib/sanity/types";

export const locationHref = (slug: string) => `/service-areas/${slug}`;

export type LocationCardView = {
  id: string;
  slug: string;
  href: string;
  /** "Tarpon Springs" */
  name: string;
  /** "Tarpon Springs, FL" */
  place: string;
  county: string;
  /** "FL" */
  state: string;
  /** "27.9506, -82.4572", or null to sit in the middle of the state on the map. */
  pin: string | null;
  line: string | null;
  image: Img | null;
  /** "2 local projects", or null with none. */
  workLabel: string | null;
  /** Picked industries first, then the ones from local work, no repeats. */
  industries: string[];
};

export function toLocationCardView(l: Location): LocationCardView {
  const fromWork = l.work.map((w) => w.industry).filter((n): n is string => Boolean(n));
  return {
    id: l._id,
    slug: l.slug,
    href: locationHref(l.slug),
    name: l.name,
    place: placeName(l),
    county: l.county,
    state: l.state,
    pin: l.mapPin ?? null,
    line: l.line,
    image: toImg(l.image, { width: 640, aspect: 4 / 3, alt: "" }),
    workLabel: l.work.length ? locationBrowser.localWork(l.work.length) : null,
    industries: [...new Set([...(l.industries ?? []), ...fromWork])],
  };
}

/** Areas grouped by county, in the order the query sorted them. */
export function byCounty<T extends { county: string }>(items: T[]): { county: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const item of items) groups.set(item.county, [...(groups.get(item.county) ?? []), item]);
  return [...groups].map(([county, list]) => ({ county, items: list }));
}

export type AreaIndustry = IndustryLink & { local: boolean };

/**
 * The industries an area page lists: the ones picked in the Studio, then any industry with client
 * work here. "local" marks the ones backed by a local case study.
 */
export function areaIndustries(l: LocationDetail): AreaIndustry[] {
  const localIds = new Set(l.caseStudies.map((c) => c.industry?._id).filter(Boolean));
  const out = new Map<string, AreaIndustry>();
  for (const it of l.pickedIndustries ?? []) if (it) out.set(it._id, { ...it, local: localIds.has(it._id) });
  for (const c of l.caseStudies) if (c.industry && !out.has(c.industry._id)) out.set(c.industry._id, { ...c.industry, local: true });
  return [...out.values()];
}

/** Picked nearby areas first, then the rest of the county. */
export function nearbyAreas(l: LocationDetail): LocationLink[] {
  const out = new Map<string, LocationLink>();
  for (const a of [...(l.nearby ?? []), ...l.sameCounty]) if (a && a.slug !== l.slug && !out.has(a.slug)) out.set(a.slug, a);
  return [...out.values()];
}
