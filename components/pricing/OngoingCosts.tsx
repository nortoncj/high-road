import type { IconType } from "react-icons";
import {
  TbCalculator,
  TbCalendarEvent,
  TbCalendarRepeat,
  TbCash,
  TbKey,
  TbMail,
  TbReceipt,
  TbServer2,
  TbWorldWww,
} from "react-icons/tb";
import { ongoing, packages, usd, type Billing, type ThirdPartyCost } from "@/content/pricing";
import { Eyebrow } from "@/components/ui/Eyebrow";
import styles from "./OngoingCosts.module.css";

const PATH_ICONS: Record<Billing, IconType> = { monthly: TbCalendarRepeat, once: TbCash };
const COST_ICONS: Record<ThirdPartyCost["icon"], IconType> = {
  domain: TbWorldWww,
  email: TbMail,
  booking: TbCalendarEvent,
  hosting: TbServer2,
};

/** Months shown after year one, enough to read as "and on" without stretching the bar. */
const AFTER = 6;

/** "Up to $60, $100 or $160/mo" style list of the package prices for one way of paying. */
function PackagePrices({ billing }: { billing: Billing }) {
  return (
    <ul className={styles.prices}>
      {packages.items.map((p) => (
        <li key={p.id}>
          <span>{p.name}</span>
          <span className={styles.amount}>
            {packages.upTo} {usd(billing === "monthly" ? p.monthly : p.once)}
            {billing === "monthly" ? <span className={styles.per}>/mo</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Key() {
  return (
    <span className={styles.key}>
      <TbKey />
    </span>
  );
}

/**
 * Month-by-month bar. Pay monthly: twelve site payments, then care. Pay up front: one payment
 * at launch, then optional care. Decorative; the text under it says the same thing.
 */
function Timeline({ billing }: { billing: Billing }) {
  const t = ongoing.timeline;
  const monthly = billing === "monthly";
  return (
    <div className={styles.timeline} aria-hidden="true">
      <div className={styles.track}>
        {monthly ? (
          <>
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className={styles.cell} data-kind="site" />
            ))}
            <Key />
            {Array.from({ length: AFTER }, (_, i) => (
              <span key={i} className={styles.cell} data-kind="care" style={{ opacity: 1 - i * 0.13 }} />
            ))}
          </>
        ) : (
          <>
            {/* Paid in full at launch, so the site is theirs right away */}
            <span className={`${styles.cell} ${styles.lump}`} data-kind="site">
              <TbCash />
            </span>
            <Key />
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className={styles.cell}
                data-kind="optional"
                style={{ opacity: i < 6 ? 1 : 1 - (i - 5) * 0.13 }}
              />
            ))}
          </>
        )}
      </div>
      <div className={styles.axis}>
        <span>{monthly ? t.yearOne : t.launch}</span>
        <span>{monthly ? t.after : t.afterLaunch}</span>
      </div>
    </div>
  );
}

/**
 * Every cost after the build: a timeline for each way of paying, a worked example,
 * then what's paid to other companies.
 */
export function OngoingCosts() {
  const { thirdParty: tp, timeline: t, example } = ongoing;
  return (
    <section id="ongoing" className={styles.section} aria-labelledby="ongoing-heading">
      <div className="container">
        <header className={styles.header}>
          <Eyebrow>{ongoing.eyebrow}</Eyebrow>
          <h2 id="ongoing-heading" className={styles.heading}>
            {ongoing.heading}
          </h2>
          <p className={styles.lead}>{ongoing.body}</p>
        </header>

        <ul className={styles.legend} aria-hidden="true">
          <li data-kind="site">{t.site}</li>
          <li data-kind="care">{t.care}</li>
          <li data-kind="optional">
            {t.care} ({t.optional.toLowerCase()})
          </li>
          <li data-kind="key">
            <TbKey />
            The site is yours
          </li>
        </ul>

        <div className={styles.paths}>
          {ongoing.paths.map((path) => {
            const Icon = PATH_ICONS[path.id];
            return (
              <article key={path.id} className={styles.path} data-path={path.id} aria-labelledby={`ongoing-${path.id}`}>
                <h3 id={`ongoing-${path.id}`} className={styles.pathTitle}>
                  <span className={styles.pathIcon} aria-hidden="true">
                    <Icon />
                  </span>
                  {path.title}
                </h3>
                <Timeline billing={path.id} />
                <ol className={styles.steps}>
                  {path.steps.map((step, i) => (
                    <li
                      key={step.when}
                      className={styles.step}
                      data-kind={i === 0 ? "site" : path.id === "monthly" ? "care" : "optional"}
                    >
                      <span className={styles.when}>{step.when}</span>
                      {step.price === "package" ? (
                        <PackagePrices billing={path.id} />
                      ) : (
                        <span className={styles.stepPrice}>{step.price}</span>
                      )}
                      <p className={styles.stepText}>{step.text}</p>
                    </li>
                  ))}
                </ol>
              </article>
            );
          })}
        </div>

        <div className={styles.example}>
          <p className={styles.exampleTitle}>
            <TbCalculator aria-hidden="true" />
            {example.title}
          </p>
          <dl className={styles.stats}>
            {example.stats.map((s) => (
              <div key={s.label} className={styles.stat}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={styles.third}>
          <div className={styles.thirdHead}>
            <h3 className={styles.thirdTitle}>
              <TbReceipt aria-hidden="true" />
              {tp.heading}
            </h3>
            <p className={styles.thirdBody}>{tp.body}</p>
          </div>
          <ul className={styles.costs}>
            {tp.items.map((row) => {
              const Icon = COST_ICONS[row.icon];
              return (
                <li key={row.item} className={styles.costCard} data-icon={row.icon}>
                  <span className={styles.costIcon} aria-hidden="true">
                    <Icon />
                  </span>
                  <h4 className={styles.costName}>{row.item}</h4>
                  <p className={styles.costPrice}>{row.cost}</p>
                  <p className={styles.costNote}>{row.note}</p>
                  <span className={styles.who} data-required={row.required ?? false}>
                    {row.who}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
