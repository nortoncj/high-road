import { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { serviceHref, services } from "@/content/services";
import { SANITY_TAG, getFeed } from "@/lib/sanity/data";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Cached as a whole, so "now" below is the time it was built, and a Sanity publish rebuilds it.
  "use cache";
  cacheTag(SANITY_TAG);
  cacheLife("hours");

  const staticRoutes = [
    "/",
    "/about",
    "/book",
    "/pricing",
    "/faq",
    "/privacy",
    "/terms",
    "/services",
    ...services.map((s) => serviceHref(s.slug)),
    "/work",
    "/industries",
    "/service-areas",
    "/blog",
    "/resources",
    "/resources/missed-call-calculator",
  ];

  const staticPages: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
  }));

  try {
    const { posts, caseStudies, industries, locations } = await getFeed();

    const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt || post.publishedAt || Date.now()),
    }));

    const caseStudyRoutes: MetadataRoute.Sitemap = caseStudies.map((caseStudy) => ({
      url: `${SITE_URL}/work/${caseStudy.slug}`,
      lastModified: new Date(caseStudy.updatedAt || Date.now()),
    }));

    const industryRoutes: MetadataRoute.Sitemap = industries.map((industry) => ({
      url: `${SITE_URL}/industries/${industry.slug}`,
      lastModified: new Date(industry.updatedAt || Date.now()),
    }));

    const locationRoutes: MetadataRoute.Sitemap = locations.map((location) => ({
      url: `${SITE_URL}/service-areas/${location.slug}`,
      lastModified: new Date(location.updatedAt || Date.now()),
    }));

    return [...staticPages, ...industryRoutes, ...locationRoutes, ...postRoutes, ...caseStudyRoutes];
  } catch (error) {
    console.error("Failed to generate sitemap:", error);
    return staticPages;
  }
}
