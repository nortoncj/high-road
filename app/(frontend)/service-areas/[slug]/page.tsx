import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { site } from "@/content/home";
import { locationPage as copy, placeName } from "@/content/locations";
import { IndustryFaqs } from "@/components/industries";
import {
  LocalIndustries,
  LocalNotes,
  LocalServices,
  LocalWork,
  LocationHero,
  NearbyAreas,
  areaIndustries,
  locationCrumbs,
} from "@/components/locations";
import { caseStudyHref } from "@/components/blog/views";
import { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { getLocation, getLocationSlugs } from "@/lib/sanity/data";
import { toImg } from "@/lib/sanity/image";
import { SITE_URL, buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getLocationSlugs();
  // Cache Components fails the build on an empty list. Until an area is published, prerender a
  // placeholder that 404s (getLocation finds nothing for it).
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const l = await getLocation(slug);
  if (!l) return {};
  const og = toImg(l.image, { width: 1200, aspect: 1200 / 630 });
  return buildMetadata({
    title: l.seo?.title || copy.title(placeName(l)),
    description: l.seo?.description || l.intro || l.line || undefined,
    image: og?.src,
    path: `/service-areas/${l.slug}`,
  });
}

export default function LocationPage({ params }: Props) {
  // params is read inside the boundary, so areas added after the build get an instant shell.
  return (
    <Suspense fallback={<div style={{ minHeight: "80vh" }} aria-busy="true" />}>
      <Location params={params} />
    </Suspense>
  );
}

async function Location({ params }: Props) {
  const { slug } = await params;
  const l = await getLocation(slug);
  if (!l) notFound();

  const path = `/service-areas/${l.slug}`;
  const url = new URL(path, SITE_URL).toString();
  const place = placeName(l);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      serviceType: "Website design",
      name: l.seo?.title || copy.title(place),
      description: l.seo?.description || l.intro || l.line || undefined,
      url,
      // A service-area business: the city it serves, never a made-up street address there
      areaServed: {
        "@type": "City",
        name: place,
        containedInPlace: { "@type": "AdministrativeArea", name: `${l.county}, ${l.state}` },
      },
      audience: areaIndustries(l).map((it) => ({ "@type": "BusinessAudience", audienceType: it.name })),
      provider: { "@type": "ProfessionalService", name: site.name, email: site.email, url: SITE_URL },
      ...(l.caseStudies.length
        ? {
            subjectOf: l.caseStudies.map((c) => ({
              "@type": "CreativeWork",
              name: `${c.name} website`,
              url: new URL(caseStudyHref(c.slug), SITE_URL).toString(),
            })),
          }
        : {}),
    },
    breadcrumbJsonLd(locationCrumbs(l), SITE_URL, path),
    ...(l.faqs?.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: l.faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          },
        ]
      : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        // Built from our own CMS content; "<" is escaped so nothing can close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <LocationHero location={l} />
      <LocalNotes location={l} />
      <LocalWork location={l} />
      <LocalIndustries location={l} />
      <LocalServices location={l} />
      {l.faqs?.length ? <IndustryFaqs faqs={l.faqs} eyebrow={copy.faqs.eyebrow} heading={copy.faqs.heading} /> : null}
      <CtaBand
        id="location-cta"
        eyebrow={copy.cta.eyebrow}
        heading={l.cta?.heading || copy.cta.heading(l.name)}
        body={l.cta?.body || copy.cta.body}
        primaryCta={copy.primaryCta}
        secondaryCta={copy.cta.secondaryCta}
      />
      <NearbyAreas location={l} />
    </>
  );
}
