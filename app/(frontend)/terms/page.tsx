import type { Metadata } from "next";
import { LegalContact, LegalPage } from "@/components/legal";
import { terms, termsMeta } from "@/content/terms";
import { site } from "@/content/home";

export const metadata: Metadata = {
  title: { absolute: termsMeta.title },
  description: termsMeta.description,
  alternates: { canonical: termsMeta.path },
};

export default function TermsPage() {
  const isDev = process.env.NODE_ENV !== "production";

  return (
    <LegalPage
      eyebrow={terms.eyebrow}
      headline={terms.headline}
      effectiveDate={termsMeta.effectiveDate}
      intro={terms.intro}
      summary={{ title: terms.shortVersionTitle, items: terms.shortVersion }}
      tocLabel={terms.tocLabel}
      sections={terms.sections}
      contact={
        <LegalContact
          email={site.email}
          emailHref={site.emailHref}
          phone={site.phone}
          phoneHref={site.phoneHref}
          mailingAddress={terms.contact.mailingAddress}
          labels={{
            email: terms.contact.emailLabel,
            phone: terms.contact.phoneLabel,
            mail: terms.contact.mailLabel,
          }}
          footnote={terms.contact.spanish}
          markPlaceholders={isDev}
        />
      }
    />
  );
}
