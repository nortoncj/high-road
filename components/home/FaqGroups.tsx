import type { IconType } from "react-icons";
import { TbChartBar, TbKey, TbMapPinSearch, TbMessages, TbPlus } from "react-icons/tb";
import { faq, type Faq, type FaqGroup } from "@/content/home";
import styles from "./Faq.module.css";

export const FAQ_ICONS: Record<FaqGroup["icon"], IconType> = {
  seo: TbMapPinSearch,
  tracking: TbChartBar,
  ownership: TbKey,
  working: TbMessages,
};

/** Jump buttons, one per group, colored like the group. `base` is the page they link to ("" = this page). */
export function FaqTopics({ base = "", label = faq.jumpLabel }: { base?: string; label?: string }) {
  return (
    <nav aria-label={label} className={styles.jump}>
      {faq.groups.map((g) => {
        const Icon = FAQ_ICONS[g.icon];
        return (
          <a key={g.id} href={`${base}#${g.id}`} className={styles.jumpLink} data-icon={g.icon}>
            <Icon aria-hidden="true" />
            {g.label}
            <span className={styles.count}>{g.items.length}</span>
          </a>
        );
      })}
    </nav>
  );
}

/** Native <details> accordion: works without JavaScript and is crawlable. Shared `name` = one open at a time. */
export function FaqList({ items, openFirst = false }: { items: Faq[]; openFirst?: boolean }) {
  return (
    <div className={styles.list}>
      {items.map((item, i) => (
        <details key={item.q} name="faq" className={styles.item} open={openFirst && i === 0}>
          <summary className={styles.q}>
            <span>{item.q}</span>
            <span className={styles.pm} aria-hidden="true">
              <TbPlus />
            </span>
          </summary>
          <p className={styles.a}>{item.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Every question, under a colored heading per group. Used on /faq. */
export function FaqGroups() {
  return (
    <div className={styles.groups}>
      {faq.groups.map((g, gi) => {
        const Icon = FAQ_ICONS[g.icon];
        return (
          <div key={g.id} id={g.id} className={styles.group} data-icon={g.icon}>
            <h2 className={styles.groupTitle}>
              <span className={styles.groupIcon} aria-hidden="true">
                <Icon />
              </span>
              {g.label}
            </h2>
            <FaqList items={g.items} openFirst={gi === 0} />
          </div>
        );
      })}
    </div>
  );
}

/** The /faq body: topic buttons on the left (sticky on desktop), every group on the right. */
export function FaqDirectory() {
  return (
    <section className={styles.section} aria-label="Questions">
      <div className={`container ${styles.grid}`}>
        <div className={styles.header}>
          <p className={styles.topicsLabel}>{faq.jumpLabel}</p>
          <FaqTopics />
        </div>
        <FaqGroups />
      </div>
    </section>
  );
}
