import { CaseStudyRow } from "@/components/blog";
import { caseStudyHref, toCaseStudyCardView } from "@/components/blog/views";
import { CaseStudies, ClientQuotes, OwnSystem, WorkCta, WorkHero } from "@/components/work";
import { site } from "@/content/home";
import { caseStudies, meta, moreWork } from "@/content/work";
import { getCaseStudies } from "@/lib/sanity/data";
import { SITE_URL, buildMetadata } from "@/lib/seo";
import { businessRef, personRef } from "@/lib/schema";

export const metadata = buildMetadata({
  title: meta.title,
  description: meta.description,
  // If buildMetadata takes a canonical path, pass meta.path here.
});

// Each project as a CreativeWork, credited to you. Showcased projects point at their case study.
const showcased = new Set(caseStudies.map((s) => s.caseStudy).filter(Boolean));
const creator = { ...personRef, "@type": "Person", name: "Chris Norton", worksFor: businessRef };

const buildJsonLd = (more: { name: string; slug: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: `Work by ${site.name}`,
  description: meta.description,
  hasPart: [
    ...caseStudies.map((s) => ({
      "@type": "CreativeWork",
      name: `${s.name} website`,
      about: s.meta.join(", "),
      ...(s.caseStudy ? { url: `${SITE_URL}${caseStudyHref(s.caseStudy)}` } : s.href ? { url: s.href } : {}),
      creator,
    })),
    ...more.map((c) => ({ "@type": "CreativeWork", name: `${c.name} website`, url: `${SITE_URL}${caseStudyHref(c.slug)}`, creator })),
  ],
});

export default async function WorkPage() {
  // Case studies in Sanity that don't already have a showcase above
  const more = (await getCaseStudies()).filter((c) => !showcased.has(c.slug));
  const jsonLd = buildJsonLd(more);
  return (
    <>
      <script
        type="application/ld+json"
        // Static object built from our own content file, no user input.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <WorkHero />
      <CaseStudies />
      <CaseStudyRow
        id="more-work"
        eyebrow={moreWork.eyebrow}
        heading={moreWork.heading}
        cards={more.map(toCaseStudyCardView)}
        linkLabel={moreWork.linkLabel}
      />
      <OwnSystem />
      <ClientQuotes />
      <WorkCta />
    </>
  );
}
