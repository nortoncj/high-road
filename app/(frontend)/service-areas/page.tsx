import { site } from "@/content/home";
import { locationsCta, locationsHero, locationsMeta } from "@/content/locations";
import { AlsoServing, LocationBrowser, toLocationCardView } from "@/components/locations";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { getLocations } from "@/lib/sanity/data";
import { SITE_URL, buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: locationsMeta.title,
  description: locationsMeta.description,
  path: locationsMeta.path,
});

export default async function ServiceAreasPage() {
  const areas = (await getLocations()).map(toLocationCardView);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Website design",
    name: locationsMeta.title,
    description: locationsMeta.description,
    url: new URL(locationsMeta.path, SITE_URL).toString(),
    provider: { "@type": "ProfessionalService", name: site.name, email: site.email, url: SITE_URL },
    areaServed: [
      { "@type": "Place", name: "Tampa Bay, FL" },
      ...areas.map((a) => ({ "@type": "City", name: a.place, url: new URL(a.href, SITE_URL).toString() })),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Built from our own CMS content; "<" is escaped so nothing can close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PageHero id="areas-hero-heading" {...locationsHero} />
      <LocationBrowser areas={areas} />
      <AlsoServing areas={areas} />
      <CtaBand id="areas-cta" {...locationsCta} />
    </>
  );
}
