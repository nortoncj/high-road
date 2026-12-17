// GROQ for every Sanity-backed page. Result shapes live in ./types.ts.
// "Live" means published (the client only reads published docs) and not scheduled in the future.

const IMAGE = `{
  asset, crop, hotspot, alt, caption,
  "lqip": asset->metadata.lqip,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height
}`;

const LIVE_POST = `_type == "post" && defined(slug.current) && (!defined(publishedAt) || publishedAt <= now())`;

// ~220 words a minute, five characters a word. Never shows "0 min read".
const POST_CARD = `
  _id, title, excerpt, publishedAt, featured, format,
  "slug": slug.current,
  "readMinutes": math::max([1, round(length(pt::text(body)) / 5 / 220)]),
  "image": image${IMAGE},
  "category": categories[0]->{ title, "slug": slug.current }
`;

const CASE_STUDY_CARD = `
  _id, excerpt, location,
  "slug": slug.current,
  "name": coalesce(businessName, testimonial.authorBusiness, title),
  "sector": string::split(industry, ",")[0],
  "image": coverImage${IMAGE}
`;

export const BLOG_INDEX_QUERY = `*[${LIVE_POST}] | order(publishedAt desc) { ${POST_CARD} }`;

export const POST_SLUGS_QUERY = `*[${LIVE_POST}].slug.current`;

export const POST_QUERY = `*[${LIVE_POST} && slug.current == $slug][0]{
  ${POST_CARD},
  "updatedAt": _updatedAt,
  seo,
  "categories": categories[]->{ title, "slug": slug.current },
  body[]{
    ...,
    _type == "image" => ${IMAGE},
    _type == "calloutCard" => {
      ...,
      "image": image${IMAGE},
      "target": target->{
        _type, "slug": slug.current,
        "title": select(_type == "caseStudy" => coalesce(businessName, title), title),
        excerpt,
        "image": coalesce(coverImage, image)${IMAGE}
      }
    }
  },
  "pickedCaseStudies": relatedCaseStudies[]->{ ${CASE_STUDY_CARD} },
  "latestCaseStudies": *[_type == "caseStudy" && defined(slug.current)] | order(featured desc, publishedAt desc)[0...3]{ ${CASE_STUDY_CARD} },
  "sameCategory": *[${LIVE_POST} && _id != ^._id && count(categories[@._ref in ^.^.categories[]._ref]) > 0] | order(publishedAt desc)[0...3]{ ${POST_CARD} },
  "latest": *[${LIVE_POST} && _id != ^._id] | order(publishedAt desc)[0...3]{ ${POST_CARD} }
}`;

const INDUSTRY_ORDER = `order(coalesce(sortOrder, 999) asc, name asc)`;
const LOCATION_ORDER = `order(county asc, coalesce(sortOrder, 999) asc, name asc)`;

/** Enough of an industry for a linked card. */
const INDUSTRY_LINK = `_id, name, line, group, "slug": slug.current, "image": image${IMAGE}`;

export const INDUSTRIES_QUERY = `*[_type == "industry" && defined(slug.current)] | ${INDUSTRY_ORDER}{
  _id, name, group, line, clientWork,
  "slug": slug.current,
  "image": image${IMAGE},
  "hasCaseStudy": count(caseStudies[defined(@->slug.current)]) > 0
}`;

export const INDUSTRY_SLUGS_QUERY = `*[_type == "industry" && defined(slug.current)].slug.current`;

// "highlight" is the case study's first result tile, or failing that its first outcome.
export const INDUSTRY_QUERY = `*[_type == "industry" && slug.current == $slug][0]{
  _id, name, group, line, clientWork, eyebrow, headline, intro, problemsHeading, problems,
  solutionsHeading, solutions, stats, faqs, cta, seo,
  "slug": slug.current,
  "updatedAt": _updatedAt,
  "image": image${IMAGE},
  "caseStudies": caseStudies[defined(@->slug.current)]->{
    ${CASE_STUDY_CARD},
    "highlight": coalesce(results[0]{ label, value }, outcomes[0]{ "label": metric, "value": after }),
    "testimonial": testimonial{ quote, authorName, authorBusiness }
  },
  "otherCaseStudies": *[_type == "caseStudy" && defined(slug.current) && !(_id in coalesce(^.caseStudies[]._ref, []))]
    | order(featured desc, publishedAt desc)[0...3]{ ${CASE_STUDY_CARD} },
  "others": *[_type == "industry" && defined(slug.current) && _id != ^._id] | ${INDUSTRY_ORDER}{ name, group, "slug": slug.current },
  // Areas that list this industry, picked one of its case studies, or are one of its case studies' service areas
  "areas": *[_type == "location" && defined(slug.current) && (
      references(^._id) || references(coalesce(^.caseStudies[]._ref, []))
      || _id in coalesce(^.caseStudies[]->serviceAreas[]._ref, []) || _id in coalesce(^.caseStudies[]->serviceArea._ref, [])
    )]
    | ${LOCATION_ORDER}{ name, state, county, "slug": slug.current }
}`;

export const CASE_STUDIES_QUERY = `*[_type == "caseStudy" && defined(slug.current)] | order(featured desc, publishedAt desc){ ${CASE_STUDY_CARD} }`;

export const CASE_STUDY_SLUGS_QUERY = `*[_type == "caseStudy" && defined(slug.current)].slug.current`;

export const CASE_STUDY_QUERY = `*[_type == "caseStudy" && slug.current == $slug][0]{
  ${CASE_STUDY_CARD},
  title, publishedAt, headline, liveUrl, facts, summary, problemHeading, beforeAfter,
  steps, results, resultsChart, outcomes, takeaways, underTheHood, techStack,
  problem, solution, systemBuilt, seo,
  "updatedAt": _updatedAt,
  "beforeImage": beforeImage${IMAGE},
  "afterImage": afterImage${IMAGE},
  "gallery": gallery[]${IMAGE},
  testimonial{ quote, authorName, authorBusiness, "authorPhoto": authorPhoto${IMAGE} },
  "industryPage": *[_type == "industry" && references(^._id)][0]{ name, "slug": slug.current },
  // Its service areas in the Studio's order (plus the old single field), then any other area that picked it.
  // data.ts merges and dedupes them.
  "pickedAreas": serviceAreas[defined(@->slug.current)]->{ _id, name, state, "slug": slug.current },
  "oldArea": serviceArea->{ _id, name, state, "slug": slug.current },
  "listedOn": *[_type == "location" && defined(slug.current) && references(^._id)] | order(name asc){ _id, name, state, "slug": slug.current },
  // Filter the references (keeps the Studio order), then follow them. Skips unpublished or future posts.
  "pickedPosts": relatedPosts[defined(@->slug.current) && (!defined(@->publishedAt) || @->publishedAt <= now())]->{ ${POST_CARD} },
  "latestPosts": *[${LIVE_POST}] | order(publishedAt desc)[0...3]{ ${POST_CARD} }
}`;

/** Lightweight list for the sitemap and RSS feed. */
export const FEED_QUERY = `{
  "posts": *[${LIVE_POST}] | order(publishedAt desc){
    title, excerpt, publishedAt, "slug": slug.current, "updatedAt": _updatedAt, "seoDescription": seo.description
  },
  "caseStudies": *[_type == "caseStudy" && defined(slug.current)] | order(publishedAt desc){
    "slug": slug.current, "updatedAt": _updatedAt
  },
  "industries": *[_type == "industry" && defined(slug.current)]{ "slug": slug.current, "updatedAt": _updatedAt },
  "locations": *[_type == "location" && defined(slug.current)]{ "slug": slug.current, "updatedAt": _updatedAt }
}`;

/* ---------- Service areas ---------- */

// Client work in an area: case studies picked on the area, plus any that list it as a service area.
// A case study only references a location through its service areas, so references() covers both fields.
const LOCAL_WORK = `*[_type == "caseStudy" && defined(slug.current) && (references(^._id) || _id in coalesce(^.caseStudies[]._ref, []))]`;

export const LOCATIONS_QUERY = `*[_type == "location" && defined(slug.current)] | ${LOCATION_ORDER}{
  _id, name, state, county, line, mapPin,
  "slug": slug.current,
  "image": image${IMAGE},
  "industries": industries[defined(@->slug.current)]->name,
  "work": ${LOCAL_WORK}{ "industry": *[_type == "industry" && defined(slug.current) && references(^._id)][0].name }
}`;

/** Name and link for every area, for the footer. */
export const LOCATION_LINKS_QUERY = `*[_type == "location" && defined(slug.current)] | ${LOCATION_ORDER}{ name, state, county, "slug": slug.current }`;

export const LOCATION_SLUGS_QUERY = `*[_type == "location" && defined(slug.current)].slug.current`;

export const LOCATION_QUERY = `*[_type == "location" && slug.current == $slug][0]{
  _id, name, state, county, line, eyebrow, headline, intro, localNotes, faqs, cta, seo,
  "slug": slug.current,
  "updatedAt": _updatedAt,
  "image": image${IMAGE},
  // Picked order lives here; the page sorts by it (GROQ can't order by position in another array)
  "pickedWork": caseStudies[]._ref,
  "caseStudies": ${LOCAL_WORK} | order(featured desc, publishedAt desc){
    ${CASE_STUDY_CARD},
    "highlight": coalesce(results[0]{ label, value }, outcomes[0]{ "label": metric, "value": after }),
    "testimonial": testimonial{ quote, authorName, authorBusiness },
    "industry": *[_type == "industry" && defined(slug.current) && references(^._id)][0]{ ${INDUSTRY_LINK} }
  },
  "pickedIndustries": industries[defined(@->slug.current)]->{ ${INDUSTRY_LINK} },
  // For an area with no client work yet: work from the same county first, then the newest anywhere
  "countyWork": *[_type == "caseStudy" && defined(slug.current) && !references(^._id) && !(_id in coalesce(^.caseStudies[]._ref, []))
      && ^.county in (coalesce(serviceAreas[]->county, []) + [serviceArea->county])]
    | order(featured desc, publishedAt desc)[0...3]{ ${CASE_STUDY_CARD} },
  "latestWork": *[_type == "caseStudy" && defined(slug.current) && !references(^._id) && !(_id in coalesce(^.caseStudies[]._ref, []))]
    | order(featured desc, publishedAt desc)[0...3]{ ${CASE_STUDY_CARD} },
  "nearby": nearby[defined(@->slug.current)]->{ name, state, "slug": slug.current },
  "sameCounty": *[_type == "location" && defined(slug.current) && county == ^.county && _id != ^._id]
    | ${LOCATION_ORDER}{ name, state, "slug": slug.current }
}`;
