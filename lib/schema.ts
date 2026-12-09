// Sitewide structured data: the business (a LocalBusiness, so Google, Bing and AI search can tie the site to
// your local listing) and the website. Rendered once in app/(frontend)/layout.tsx on every page.
// Other pages' schema points at these by @id instead of repeating the details: use businessRef / personRef.

import { footer, googleReviewsCopy, site } from "@/content/home";
import { SITE_URL } from "@/lib/seo";

export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PERSON_ID = `${SITE_URL}/about#chris`;

export const businessRef = { "@id": BUSINESS_ID };
export const personRef = { "@id": PERSON_ID };

const abs = (path: string) => new URL(path, SITE_URL).toString();

/** "727-808-9853" → "+1-727-808-9853" */
const telephone = `+1-${site.phone}`;

/** "Sarasota, FL" → locality + region. No street address: a service-area business doesn't publish one. */
const [locality, region] = site.city.split(",").map((s) => s.trim());

const areaServed = [
  ...footer.areas.regions.flatMap((r) =>
    r.cities.map((name) => ({ "@type": "City", name: `${name}, FL` })),
  ),
  // footer.areas.remote: projects anywhere in the U.S.
  { "@type": "Country", name: "United States" },
];

const sameAs = [googleReviewsCopy.profileHref].filter(Boolean);

export const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      // ProfessionalService is a LocalBusiness type, which is what local search reads.
      "@type": "ProfessionalService",
      "@id": BUSINESS_ID,
      name: site.name,
      description: site.altOneLiner,
      slogan: site.tagline,
      url: SITE_URL,
      telephone,
      email: site.email,
      logo: { "@type": "ImageObject", url: abs("/brand/wtn-email-logo.png"), width: 498, height: 162 },
      image: abs("/brand/mask-light.png"),
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        addressLocality: locality,
        addressRegion: region,
        addressCountry: "US",
      },
      areaServed,
      founder: personRef,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone,
        email: site.email,
        areaServed: "US",
        availableLanguage: "English",
      },
      ...(sameAs.length ? { sameAs, hasMap: sameAs[0] } : {}),
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE_URL,
      name: site.name,
      publisher: businessRef,
      inLanguage: "en-US",
    },
  ],
};

/** For a <script type="application/ld+json">. "<" is escaped so nothing can close the tag. */
export const jsonLdHtml = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
