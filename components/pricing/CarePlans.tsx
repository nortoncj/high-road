import Image from "next/image";
import type { IconType } from "react-icons";
import { TbBolt, TbChartBar, TbCheck, TbMinus, TbPencil, TbServer2, TbShieldCheck } from "react-icons/tb";
import { care, usd, type CarePlan, type CareRow } from "@/content/pricing";
import { Eyebrow } from "@/components/ui/Eyebrow";
import styles from "./CarePlans.module.css";

const ROW_ICONS: Record<CareRow["icon"], IconType> = {
  hosting: TbServer2,
  security: TbShieldCheck,
  edits: TbPencil,
  report: TbChartBar,
  response: TbBolt,
};

function RowIcon({ icon }: { icon: CareRow["icon"] }) {
  const Icon = ROW_ICONS[icon];
  return (
    <span className={styles.rowIcon} data-icon={icon} aria-hidden="true">
      <Icon />
    </span>
  );
}

function Cell({ value }: { value: boolean | string | undefined }) {
  if (typeof value === "string") return <span className={styles.limit}>{value}</span>;
  if (value)
    return (
      <span className={styles.yes}>
        <TbCheck aria-hidden="true" />
        <span className="visually-hidden">Included</span>
      </span>
    );
  return (
    <span className={styles.no}>
      <TbMinus aria-hidden="true" />
      <span className="visually-hidden">Not included</span>
    </span>
  );
}

function PlanHead({ plan }: { plan: CarePlan }) {
  return (
    <>
      <span className={styles.planName}>{plan.name}</span>
      <span className={styles.planPrice}>
        {usd(plan.price)}
        <span className={styles.per}>/month</span>
      </span>
      {plan.featured ? <span className={styles.note}>{care.includedNote}</span> : null}
      <span className={styles.bestFor}>{plan.bestFor}</span>
    </>
  );
}

/**
 * Phones get one card per plan; 900px and up get a comparison table.
 * Same data, two layouts, only one ever displayed.
 */
export function CarePlans() {
  return (
    <section id="care" className={styles.section} aria-labelledby="care-heading">
      <div className="container">
        <div className={styles.intro}>
          <header className={styles.header}>
            <Eyebrow>{care.eyebrow}</Eyebrow>
            <h2 id="care-heading" className={styles.heading}>
              {care.heading}
            </h2>
            <p className={styles.lead}>{care.body}</p>
          </header>
          <div className={styles.photo}>
            <Image
              src={care.image.src}
              alt={care.image.alt}
              fill
              sizes="(min-width: 900px) 440px, 100vw"
              className={styles.photoImg}
            />
          </div>
        </div>

        <ul className={styles.cards}>
          {care.plans.map((plan) => (
            <li key={plan.id} className={styles.card} data-featured={plan.featured ?? false}>
              <div className={styles.cardHead}>
                <PlanHead plan={plan} />
              </div>
              <ul className={styles.cardRows}>
                {care.rows.map((row) => (
                  <li key={row.label} data-on={Boolean(row.values[plan.id])}>
                    <Cell value={row.values[plan.id]} />
                    <span className={styles.rowText}>
                      {row.label}
                      {row.detail && row.values[plan.id] ? <span className={styles.detail}>{row.detail}</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className="visually-hidden">Care plans compared</caption>
            <thead>
              <tr>
                <td />
                {care.plans.map((plan) => (
                  <th key={plan.id} scope="col" data-featured={plan.featured ?? false}>
                    <div className={styles.thInner}>
                      <PlanHead plan={plan} />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {care.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">
                    <span className={styles.rowHead}>
                      <RowIcon icon={row.icon} />
                      <span>
                        {row.label}
                        {row.detail ? <span className={styles.detail}>{row.detail}</span> : null}
                      </span>
                    </span>
                  </th>
                  {care.plans.map((plan) => (
                    <td key={plan.id} data-featured={plan.featured ?? false}>
                      <Cell value={row.values[plan.id]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className={styles.fine}>{care.fine}</p>
      </div>
    </section>
  );
}
