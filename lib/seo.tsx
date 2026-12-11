type MetadataInput = {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  keywords?: string[];
  /** Page path, e.g. "/blog/my-post". Sets the canonical and og:url to that page on SITE_URL. */
  path?: string;
  type?: "website" | "article";
};

/** The canonical host. webtechninjas.com redirects here (next.config.ts). */
export const SITE_URL = "https://www.webtechninjas.com";

/** Shown when a page is shared and has no image of its own. 16:9, which Facebook, LinkedIn, X and iMessage all crop well. */
export const DEFAULT_OG_IMAGE = {
  url: "/brand/og/main-webtech-og.jpeg",
  width: 1344,
  height: 756,
  alt: "WebTech Ninjas: websites and lead systems for service businesses",
};

export function buildMetadata({
  title,
  description,
  image,
  url = SITE_URL,
  keywords = [],
  path,
  type = "website",
}: MetadataInput) {
  const fullTitle = title ? `${title} | Webtech Ninjas` : "Webtech Ninjas";
  const canonical = path ? new URL(path, SITE_URL).toString() : url;

  const fullDescription =
    description ||
    "Websites and lead systems for Tampa Bay service businesses: phone-first sites, local SEO, lead tracking and automation.";

  // Absolute URL on the canonical host, so crawlers don't have to follow the bare-domain redirect.
  const src = image || DEFAULT_OG_IMAGE.url;
  const absoluteImage = new URL(src, SITE_URL).toString();
  // Only the default's size is known. Page images (Sanity, static imports) vary, so leave theirs out.
  const ogImage = image
    ? { url: absoluteImage, alt: fullTitle }
    : { url: absoluteImage, width: DEFAULT_OG_IMAGE.width, height: DEFAULT_OG_IMAGE.height, alt: DEFAULT_OG_IMAGE.alt };

  return {
    // -------------------------
    // 🔍 GOOGLE SEO
    // -------------------------
    title: fullTitle,
    description: fullDescription,
    keywords,
    alternates: {
      canonical,
    },
    other: {
      "google-site-verification": "YqzMHIzOgPMFfzOKYOZBnVOccDAZ1jdaJ_qHKcmI5x0",
      "msvalidate.01": "60B32BAF819A3A3DD7BD39D7BCDBDA21",
    },
    

    // -------------------------
    // 🟦 OPEN GRAPH
    // -------------------------
    openGraph: {
      title: fullTitle,
      description: fullDescription,
      url: canonical,
      siteName: "Webtech Ninjas",
      images: [ogImage],
      locale: "en_US",
      type,
    },

    // -------------------------
    // 🐦 TWITTER
    // -------------------------
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: fullDescription,
      images: [{ url: absoluteImage, alt: ogImage.alt }],
      creator: "@chrisnortonjr",
    },

    // -------------------------
    // 📱 iMessage / SMS / WhatsApp
    // -------------------------
    metadataBase: new URL(SITE_URL),
  };
}
