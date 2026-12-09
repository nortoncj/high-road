import { site } from "@/content/home";
import { missedCallsCta, missedCallsHero, missedCallsMeta } from "@/content/missed-calls";
import { MissedCallCalculator, MissedCallFixes, ToolGate } from "@/components/resources";
import styles from "@/components/resources/MissedCalls.module.css";
import { Breadcrumbs, breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { SITE_URL, buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: missedCallsMeta.title,
  description: missedCallsMeta.description,
  path: missedCallsMeta.path,
});

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: missedCallsMeta.title,
    description: missedCallsMeta.description,
    url: new URL(missedCallsMeta.path, SITE_URL).toString(),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    publisher: { "@type": "ProfessionalService", name: site.name },
  },
  breadcrumbJsonLd(missedCallsHero.crumbs, SITE_URL, missedCallsMeta.path),
];

export default function MissedCallCalculatorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // Built from our own content file; "<" is escaped so nothing can close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PageHero
        id="missed-calls-hero-heading"
        eyebrow={missedCallsHero.eyebrow}
        headline={missedCallsHero.headline}
        body={missedCallsHero.body}
        crumbs={<Breadcrumbs items={missedCallsHero.crumbs} />}
      />
      <section className={styles.section} aria-label={missedCallsMeta.title}>
        <div className="container">
          {/* The email form stands in for the calculator until this browser has unlocked the tools. */}
          <ToolGate id={missedCallsMeta.id}>
            <MissedCallCalculator />
          </ToolGate>
        </div>
      </section>
      <MissedCallFixes />
      <CtaBand id="missed-calls-cta" {...missedCallsCta} />
    </>
  );
}
