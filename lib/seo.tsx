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

export const BRAND = "WebTech Ninjas";
const BRAND_SUFFIX = ` | ${BRAND}`;
/** Google cuts titles off around 60 characters (it's really ~600px). */
const TITLE_MAX = 60;

/**
 * "Pricing" → "Pricing | WebTech Ninjas". The brand is added only when it fits in TITLE_MAX
 * and isn't already in the title: the page's own words matter more than the brand.
 */
export function pageTitle(title?: string): string {
  if (!title) return BRAND;
  const t = title.trim();
  if (t.toLowerCase().includes(BRAND.toLowerCase())) return t;
  return t.length + BRAND_SUFFIX.length <= TITLE_MAX ? `${t}${BRAND_SUFFIX}` : t;
}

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
  // `absolute` stops a parent layout's title template from wrapping it again.
  const fullTitle = pageTitle(title);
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
    title: { absolute: fullTitle },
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
      siteName: BRAND,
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
