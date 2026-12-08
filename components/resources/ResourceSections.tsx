import type { CSSProperties } from "react";
import {
  TbAlertTriangle,
  TbArrowDown,
  TbArrowRight,
  TbCircleCheck,
  TbCircleX,
  TbClock,
  TbFileDownload,
  TbSearch,
} from "react-icons/tb";
import { featuredTool, resourcesHero } from "@/content/resources";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { GateTrigger } from "./GateDialog";
import styles from "./ResourceSections.module.css";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

/** Hero with a little toolkit on the right: a score card, a checklist and a download, each bobbing. */
export function ResourcesHero() {
  return (
    <PageHero
      id="resources-hero-heading"
      eyebrow={resourcesHero.eyebrow}
      headline={resourcesHero.headline}
      body={resourcesHero.body}
      art={<ToolkitArt />}
    >
      <a href="#toolkit" className={styles.jump}>
        {resourcesHero.cta}
        <TbArrowDown aria-hidden="true" />
      </a>
    </PageHero>
  );
}

function ToolkitArt() {
  return (
    <div className={styles.kit} aria-hidden="true">
      <div className={`${styles.kitCard} ${styles.kitScore}`} style={stagger(0)}>
        <span className={styles.kitLabel}>
          <TbSearch /> SEO check
        </span>
        <span className={styles.ring} style={{ "--score": 82 } as CSSProperties}>
          <span>82</span>
        </span>
        <span className={styles.bars}>
          <span style={{ width: "86%" }} />
          <span style={{ width: "62%" }} />
          <span style={{ width: "74%" }} />
        </span>
      </div>
      <div className={`${styles.kitCard} ${styles.kitList}`} style={stagger(1)}>
        <span className={styles.kitLabel}>Checklist</span>
        {[true, true, true, false].map((done, i) => (
          <span key={i} className={styles.tick} data-done={done}>
            <span className={styles.box}>{done ? <TbCircleCheck /> : null}</span>
            <span className={styles.line} style={{ width: `${[78, 64, 84, 56][i]}%` }} />
          </span>
        ))}
      </div>
      <div className={`${styles.kitCard} ${styles.kitFile}`} style={stagger(2)}>
        <TbFileDownload className={styles.fileIcon} />
        <span className={styles.fileName}>template.pdf</span>
      </div>
    </div>
  );
}

const statusIcon = { good: TbCircleCheck, warn: TbAlertTriangle, bad: TbCircleX };

/** The flagship SEO tool: what it checks on the left, a sample report on the right. */
export function FeaturedTool() {
  const t = featuredTool;
  const r = t.resource;
  const live = r.status === "live" && Boolean(r.href);
  return (
    <section className={styles.featured} aria-labelledby="featured-tool-heading">
      <div className={`container ${styles.featuredInner}`}>
        <div className={styles.featuredCopy}>
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h2 id="featured-tool-heading" className={styles.heading}>
            {r.title}
          </h2>
          <p className={styles.lead}>{t.body}</p>
          <p className={styles.checksLabel}>{t.checksLabel}</p>
          <ul className={styles.checks}>
            {t.checks.map((c) => (
              <li key={c}>
                <TbCircleCheck aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
          <div className={styles.featuredActions}>
            {live ? (
              <>
                <GateTrigger resource={{ id: r.id, type: r.type, title: r.title, href: r.href }} className={styles.jump}>
                  {t.liveCta}
                  <TbArrowRight aria-hidden="true" />
                </GateTrigger>
                <span className={styles.liveNote}>{t.liveNote}</span>
              </>
            ) : (
              <>
                <span className={styles.soonPill}>
                  <TbClock aria-hidden="true" />
                  {t.soonLabel}
                </span>
                <a href={t.soonCta.href} className={styles.textLink}>
                  {t.soonCta.label}
                </a>
              </>
            )}
          </div>
        </div>

        <Reveal className={styles.report}>
          <div className={styles.reportHead}>
            <span className={styles.reportLabel}>{t.sample.label}</span>
            <span className={styles.reportSite}>{t.sample.site}</span>
          </div>
          <div className={styles.reportScore}>
            <span className={styles.ring} style={{ "--score": t.sample.score } as CSSProperties}>
              <span>{t.sample.score}</span>
            </span>
            <span className={styles.reportScoreLabel}>{t.sample.scoreLabel}</span>
          </div>
          <ul className={styles.reportRows}>
            {t.sample.rows.map((r) => {
              const Icon = statusIcon[r.status];
              return (
                <li key={r.label} className={styles.reportRow} data-status={r.status}>
                  <span>{r.label}</span>
                  <span className={styles.reportStatus}>
                    <Icon aria-hidden="true" />
                    {t.sample.statusText[r.status]}
                  </span>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
