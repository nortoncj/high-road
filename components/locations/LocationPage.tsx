import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { TbArrowRight, TbCheck, TbMapPin } from "react-icons/tb";
import { locationPage as copy, placeName } from "@/content/locations";
import { serviceHref, services } from "@/content/services";
import { CaseStudyRow, Thumb } from "@/components/blog";
import { toCaseStudyCardView } from "@/components/blog/views";
import { ProofCard } from "@/components/industries";
import { industryHref } from "@/components/industries/views";
import { serviceIcons } from "@/components/services/icons";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { topUp } from "@/lib/sanity/data";
import { toImg } from "@/lib/sanity/image";
import type { LocationDetail } from "@/lib/sanity/types";
import shared from "@/components/industries/IndustryPage.module.css";
import { areaIndustries, locationHref, nearbyAreas, type AreaIndustry } from "./views";
import styles from "./LocationPage.module.css";

export function locationCrumbs(l: LocationDetail): Crumb[] {
  return [copy.crumbs.home, { label: placeName(l) }];
}

function SectionHead({ id, eyebrow, heading, children }: { id: string; eyebrow: string; heading: string; children?: ReactNode }) {
  return (
    <header className={shared.sectionHead}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={id} className={shared.heading}>
        {heading}
      </h2>
      {children}
    </header>
  );
}

/* ---------- Hero ---------- */

export function LocationHero({ location: l }: { location: LocationDetail }) {
  const image = toImg(l.image, { width: 720, aspect: 4 / 5, alt: "" });
  const work = l.caseStudies.length;
  return (
    <PageHero
      id="location-heading"
      crumbs={<Breadcrumbs items={locationCrumbs(l)} />}
      eyebrow={l.eyebrow || copy.eyebrow(placeName(l))}
      headline={l.headline || copy.title(placeName(l))}
      body={l.intro || l.line || ""}
      art={
        image ? (
          <div className={shared.heroArt} aria-hidden="true">
            <span className={shared.heroFacet} />
            <span className={shared.heroPhoto}>
              <Thumb image={image} sizes="(min-width: 1080px) 420px, 0px" priority />
            </span>
            <span className={shared.heroBadge}>
              {work ? <TbCheck /> : <TbMapPin />}
              {work ? copy.badge(work) : l.county}
            </span>
          </div>
        ) : undefined
      }
    >
      <div className={shared.heroActions}>
        <Button href={copy.primaryCta.href} arrow>
          {copy.primaryCta.label}
        </Button>
        {work ? (
          <Button href="#work" variant="secondary">
            {copy.workLink}
          </Button>
        ) : null}
      </div>
    </PageHero>
  );
}

/* ---------- Working here ---------- */

export function LocalNotes({ location: l }: { location: LocationDetail }) {
  if (!l.localNotes?.length) return null;
  return (
    <section id="local" className={shared.section} aria-labelledby="local-heading">
      <div className="container">
        <SectionHead id="local-heading" eyebrow={copy.notes.eyebrow} heading={copy.notes.heading(l.name)} />
        <ul className={styles.notes} data-count={l.localNotes.length}>
          {l.localNotes.map((n, i) => (
            <li key={n._key}>
              <Reveal className={styles.note} index={i}>
                <span className={styles.noteIcon} aria-hidden="true">
                  <TbMapPin />
                </span>
                <h3 className={styles.noteTitle}>{n.title}</h3>
                {n.body ? <p className={styles.noteBody}>{n.body}</p> : null}
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Client work ---------- */

/** Case studies from this area, each linked to its industry page. Nearby or recent work when there are none yet. */
export function LocalWork({ location: l }: { location: LocationDetail }) {
  if (!l.caseStudies.length) {
    const county = l.countyWork.length > 0;
    const cards = topUp(l.countyWork, l.latestWork);
    if (!cards.length) return null;
    return (
      <div className={shared.fallbackProof}>
        <CaseStudyRow
          id="work-heading"
          eyebrow={county ? copy.work.countyEyebrow : copy.work.latestEyebrow}
          heading={county ? copy.work.countyHeading(l.county) : copy.work.latestHeading}
          cards={cards.map(toCaseStudyCardView)}
          linkLabel={copy.work.read}
        />
      </div>
    );
  }
  return (
    <section id="work" className={shared.section} aria-labelledby="work-heading">
      <div className="container">
        <SectionHead id="work-heading" eyebrow={copy.work.eyebrow} heading={copy.work.heading(l.name)}>
          <Link href="/work" className={shared.all}>
            {copy.work.all}
            <TbArrowRight aria-hidden="true" />
          </Link>
        </SectionHead>
        <div className={shared.proofs}>
          {l.caseStudies.map((c, i) => (
            <ProofCard
              key={c._id}
              study={c}
              index={i}
              footer={
                c.industry ? (
                  <Link href={industryHref(c.industry.slug)} className={styles.industryLink}>
                    {copy.work.industry(c.industry.name)}
                    <TbArrowRight aria-hidden="true" />
                  </Link>
                ) : null
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Industries ---------- */

function IndustryCard({ industry: it, index }: { industry: AreaIndustry; index: number }) {
  const image = toImg(it.image, { width: 640, aspect: 4 / 3, alt: "" });
  return (
    <Reveal className={styles.industry} index={index}>
      <span className={styles.industryMedia}>
        <Thumb image={image} sizes="(min-width: 1080px) 380px, (min-width: 640px) 50vw, 100vw" />
        {it.local ? (
          <span className={styles.localBadge}>
            <TbCheck aria-hidden="true" />
            {copy.industries.localWork}
          </span>
        ) : null}
      </span>
      <div className={styles.industryBody}>
        <h3 className={styles.industryName}>
          <Link href={industryHref(it.slug)} className={styles.cardLink}>
            {it.name}
          </Link>
        </h3>
        {it.line ? <span className={styles.industryLine}>{it.line}</span> : null}
        <span className={styles.go} aria-hidden="true">
          {copy.industries.go}
          <TbArrowRight />
        </span>
      </div>
    </Reveal>
  );
}

export function LocalIndustries({ location: l }: { location: LocationDetail }) {
  const industries = areaIndustries(l);
  if (!industries.length) return null;
  return (
    <section id="industries" className={`${shared.section} ${shared.sunken}`} aria-labelledby="industries-heading">
      <div className="container">
        <SectionHead id="industries-heading" eyebrow={copy.industries.eyebrow} heading={copy.industries.heading(l.name)}>
          <Link href="/industries" className={shared.all}>
            {copy.industries.all}
            <TbArrowRight aria-hidden="true" />
          </Link>
        </SectionHead>
        <ul className={styles.industries}>
          {industries.map((it, i) => (
            <li key={it._id}>
              <IndustryCard industry={it} index={i % 3} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Services ---------- */

export function LocalServices({ location: l }: { location: LocationDetail }) {
  return (
    <section id="services" className={shared.section} aria-labelledby="services-heading">
      <div className="container">
        <SectionHead id="services-heading" eyebrow={copy.services.eyebrow} heading={copy.services.heading(l.name)} />
        <ul className={styles.services}>
          {services.map((s) => {
            const Icon = serviceIcons[s.icon];
            return (
              <li key={s.slug}>
                <Link href={serviceHref(s.slug)} className={styles.service} data-icon={s.icon}>
                  <span className={styles.serviceIcon} aria-hidden="true">
                    <Icon />
                  </span>
                  <span className={styles.serviceCopy}>
                    <span className={styles.serviceLabel}>{s.label}</span>
                    <span className={styles.serviceTitle}>{s.title}</span>
                  </span>
                  <TbArrowRight className={styles.serviceArrow} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Nearby ---------- */

export function NearbyAreas({ location: l }: { location: LocationDetail }) {
  const areas = nearbyAreas(l);
  return (
    <nav className={shared.others} aria-labelledby="nearby-heading">
      <div className="container">
        <h2 id="nearby-heading" className={shared.othersHeading}>
          {copy.nearby.label}
        </h2>
        <ul className={shared.chips}>
          {areas.map((a, i) => (
            <li key={a.slug} className="settle" style={{ "--i": i % 8 } as CSSProperties}>
              <Link href={locationHref(a.slug)} className={shared.chip}>
                <TbMapPin aria-hidden="true" />
                {placeName(a)}
              </Link>
            </li>
          ))}
          <li>
            <Link href={copy.crumbs.home.href} className={`${shared.chip} ${shared.chipAll}`}>
              {copy.nearby.all}
              <TbArrowRight aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
