/**
 * Starts the first two service area pages, for the towns where you already have client work.
 *
 *   npm run sanity:seed-areas        (uses your `npx sanity login`)
 *
 * Creates DRAFTS only, so nothing goes live until you publish them in the Studio. Safe to run twice:
 * it skips any area that already exists as a draft or published document.
 *
 * Each draft already picks its local case study (Proof tab), so the work and the links both ways
 * show as soon as you publish. Before publishing each one, in Content → Service areas:
 *   1. Write "Working here" (Page tab): two to four things only true of doing business in that town.
 *      It's what keeps the page from reading like every other city page.
 *   2. Add a photo of the town and a question or two owners there ask.
 */
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2026-10-01", perspective: "raw" });

const ref = (id: string, key: string) => ({ _type: "reference", _ref: id, _key: key });

const AREAS = [
  {
    id: "location-tarpon-springs",
    name: "Tarpon Springs",
    county: "Pinellas County",
    sortOrder: 10,
    line: "Websites and lead systems for Tarpon Springs contractors and service businesses.",
    headline: "Websites that bring Tarpon Springs customers to your door",
    intro:
      "I build phone-first websites for Tarpon Springs service businesses, like the site I built for John R Clark & CO, a local handyman and wallpaper company. Every page is made to turn a Google search into a call.",
    industries: ["industry-contractors-and-remodelers"],
    caseStudies: ["john-r-clark-handyman-website-development"],
    seo: { title: "Web Design in Tarpon Springs, FL" },
  },
  {
    id: "location-st-petersburg",
    name: "St. Petersburg",
    county: "Pinellas County",
    sortOrder: 20,
    line: "Websites and lead systems for St. Petersburg service businesses and organizations.",
    headline: "Websites for St. Petersburg businesses that run on calls and bookings",
    intro:
      "I build websites for St. Petersburg businesses and community organizations, including the site for VFW Post 6827. Fast on a phone, easy to find on Google, and simple for you to keep up to date.",
    industries: [] as string[],
    caseStudies: ["vfw-post-6827-saint-petersburg-website-development"],
    seo: { title: "Web Design in St. Petersburg, FL" },
  },
];

async function main() {
  const ids = AREAS.flatMap((a) => [a.id, `drafts.${a.id}`]);
  const existing = new Set(await client.fetch<string[]>(`*[_id in $ids]._id`, { ids }));
  // Case studies by slug → published id (a draft area can point at a published case study)
  const slugs = AREAS.flatMap((a) => a.caseStudies);
  const studies = await client.fetch<{ _id: string; slug: string }[]>(
    `*[_type == "caseStudy" && slug.current in $slugs && !(_id in path("drafts.**"))]{ _id, "slug": slug.current }`,
    { slugs },
  );
  const studyId = (slug: string) => studies.find((c) => c.slug === slug)?._id;

  const tx = client.transaction();
  const made: string[] = [];
  for (const a of AREAS) {
    if (existing.has(a.id) || existing.has(`drafts.${a.id}`)) {
      console.log(`skip  ${a.name} (already exists)`);
      continue;
    }
    tx.create({
      _id: `drafts.${a.id}`,
      _type: "location",
      name: a.name,
      state: "FL",
      county: a.county,
      slug: { _type: "slug", current: a.id.replace("location-", "") },
      sortOrder: a.sortOrder,
      line: a.line,
      headline: a.headline,
      intro: a.intro,
      industries: a.industries.map((id, i) => ref(id, `ind${i}`)),
      caseStudies: a.caseStudies
        .map(studyId)
        .filter((id): id is string => Boolean(id))
        .map((id, i) => ref(id, `cs${i}`)),
      seo: { title: a.seo.title },
    });
    made.push(a.name);
  }

  if (!made.length) return console.log("Nothing to do.");
  await tx.commit();
  console.log(`draft ${made.join(", ")}. Review and publish them in Content → Service areas.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
