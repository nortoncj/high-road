import Image from "next/image";
import type { CSSProperties } from "react";
import { TbCheck, TbCircleCheck, TbRocket, TbSettingsAutomation, TbTrendingUp } from "react-icons/tb";
import type { IconType } from "react-icons";
import { hero, packages, usd } from "@/content/pricing";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import styles from "./PricingHero.module.css";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;
const TIER_ICONS: Record<string, IconType> = { launch: TbRocket, grow: TbTrendingUp, run: TbSettingsAutomation };
const top = Math.max(...packages.items.map((p) => p.monthly));

/** Dark photo hero. Beside the copy, a small chart: each tier is a bar that stops at its ceiling. */
export function PricingHero() {
  const c = hero.ceilings;
  return (
    <section className={styles.hero} aria-labelledby="pricing-heading">
      <div className={styles.media} aria-hidden="true">
        <Image src={hero.image} alt="" fill priority sizes="100vw" className={styles.bg} />
        <div className={styles.shade} />
      </div>

      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <div className="settle" style={stagger(0)}>
            <Eyebrow>{hero.eyebrow}</Eyebrow>
          </div>
          <h1 id="pricing-heading" className={`settle ${styles.headline}`} style={stagger(1)}>
            {hero.headline}
          </h1>
          <p className={`settle ${styles.body}`} style={stagger(2)}>
            {hero.body}
          </p>
          <div className="settle" style={stagger(3)}>
            <Button href={hero.cta.href} arrow>
              {hero.cta.label}
            </Button>
          </div>
          <ul className={styles.reassurances}>
            {hero.reassurances.map((item) => (
              <li key={item}>
                <TbCheck aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <figure className={`settle ${styles.card}`} style={stagger(4)}>
          <figcaption className={styles.cardTitle}>{c.title}</figcaption>
          <ul className={styles.bars}>
            {packages.items.map((p) => {
              const Icon = TIER_ICONS[p.id];
              return (
                <li key={p.id} className={styles.bar} data-tier={p.id}>
                  <span className={styles.barName}>
                    <Icon aria-hidden="true" />
                    {p.name}
                  </span>
                  <span className={styles.track}>
                    <span className={styles.fill} style={{ width: `${(p.monthly / top) * 100}%` }} />
                  </span>
                  <span className={styles.cap}>
                    {packages.upTo.toLowerCase()} {usd(p.monthly)}/mo
                  </span>
                </li>
              );
            })}
          </ul>
          <p className={styles.capKey}>
            <span className={styles.capLine} aria-hidden="true" />
            {c.capLabel}
          </p>
          <p className={styles.note}>
            <TbCircleCheck aria-hidden="true" />
            {c.note}
          </p>
        </figure>
      </div>
    </section>
  );
}
