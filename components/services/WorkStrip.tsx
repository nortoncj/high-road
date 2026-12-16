import Image from "next/image";
import Link from "next/link";
import { TbArrowRight, TbCheck, TbLock } from "react-icons/tb";
import { servicePage } from "@/content/services";
import type { WorkPick } from "@/content/services/types";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import styles from "./WorkStrip.module.css";

const host = (href: string) => new URL(href).hostname.replace(/^www\./, "");
const { work } = servicePage;

/** Only the named projects, in the order named. A name with no match fails the build instead of quietly dropping a card. */
function picked(pick: WorkPick) {
  return pick.projects.map((name) => {
    const p = work.projects.find((project) => project.name === name);
    if (!p) throw new Error(`WorkStrip: no project called "${name}" in recentWork (content/home.ts)`);
    return p;
  });
}

/** Proof before pitch: real client sites in browser frames, right under the hero. Pass a pick to show only some. */
export function WorkStrip({ pick }: { pick?: WorkPick }) {
  const projects = pick ? picked(pick) : work.projects;
  return (
    <section className={styles.section} aria-labelledby="work-strip-heading">
      <div className="container">
        <header className={styles.header}>
          <div className={styles.headerText}>
            <Eyebrow>{work.eyebrow}</Eyebrow>
            <h2 id="work-strip-heading" className={styles.heading}>
              {pick?.heading ?? work.heading}
            </h2>
          </div>
          <Link href={work.link.href} className={styles.more}>
            {work.link.label}
            <TbArrowRight aria-hidden="true" />
          </Link>
        </header>

        <ul className={styles.grid}>
          {projects.map((p, i) => (
            <li key={p.name}>
              <Reveal className={styles.reveal} index={i}>
                <a href={p.href} className={styles.card} target="_blank" rel="noopener noreferrer">
                  <div className={styles.browser}>
                    <div className={styles.bar} aria-hidden="true">
                      <span className={styles.dots}>
                        <span />
                        <span />
                        <span />
                      </span>
                      <span className={styles.address}>
                        <TbLock />
                        <span className={styles.host}>{host(p.href)}</span>
                      </span>
                    </div>
                    <div className={styles.view}>
                      <Image
                        src={p.image.src}
                        alt={p.image.alt}
                        fill
                        sizes="(min-width: 1080px) 290px, 50vw"
                        className={styles.shot}
                      />
                    </div>
                  </div>
                  <span className={styles.name}>{p.name}</span>
                  <span className={styles.industry}>{p.industry}</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </Reveal>
            </li>
          ))}
          {pick?.more ? (
            <li>
              <Reveal className={styles.reveal} index={projects.length}>
                <div className={styles.moreCard}>
                  <h3 className={styles.moreHeading}>{pick.more.heading}</h3>
                  <ul className={styles.moreList}>
                    {pick.more.names.map((name) => (
                      <li key={name}>
                        <TbCheck aria-hidden="true" />
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
          ) : null}
        </ul>
      </div>
    </section>
  );
}
