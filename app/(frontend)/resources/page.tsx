import { resources, resourcesCta, resourcesMeta } from "@/content/resources";
import { site } from "@/content/home";
import { FeaturedTool, ResourceLibrary, ResourcesHero } from "@/components/resources";
import { CtaBand } from "@/components/ui/CtaBand";
import { SITE_URL, buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: resourcesMeta.title,
  description: resourcesMeta.description,
  path: resourcesMeta.path,
});

export default function ResourcesPage() {
  const live = resources.filter((r) => r.status === "live");

  // Only resources that are out go in the structured data. Emailed ones point at their card on this page.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: resourcesMeta.title,
    description: resourcesMeta.description,
    url: new URL(resourcesMeta.path, SITE_URL).toString(),
    publisher: { "@type": "ProfessionalService", name: site.name },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: live.map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: r.title,
        description: r.body,
        url: new URL(r.href ?? `${resourcesMeta.path}#${r.id}`, SITE_URL).toString(),
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Built from our own content file; "<" is escaped so nothing can close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ResourcesHero />
      <FeaturedTool />
      <ResourceLibrary resources={resources} />
      <CtaBand id="resources-cta" {...resourcesCta} />
    </>
  );
}
