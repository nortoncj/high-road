import { FaqDirectory } from "@/components/home";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { faq, faqPage } from "@/content/home";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: faqPage.meta.title,
  description: faqPage.meta.description,
  path: faqPage.meta.path,
});

// Every question on the page, so search and AI answers can quote them.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.groups
    .flatMap((g) => g.items)
    .map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // Static object built from our own content file, no user input.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PageHero id="faq-heading" {...faqPage.hero} />
      <FaqDirectory />
      <CtaBand id="faq-cta" {...faqPage.cta} />
    </>
  );
}
