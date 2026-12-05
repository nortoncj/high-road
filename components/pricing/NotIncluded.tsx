import type { IconType } from "react-icons";
import { TbCamera, TbPalette, TbShoppingCart, TbSpeakerphone, TbTools, TbX } from "react-icons/tb";
import { notIncluded, type Excluded } from "@/content/pricing";
import { Eyebrow } from "@/components/ui/Eyebrow";
import styles from "./NotIncluded.module.css";

const ICONS: Record<Excluded["icon"], IconType> = {
  logo: TbPalette,
  photo: TbCamera,
  ads: TbSpeakerphone,
  store: TbShoppingCart,
  tools: TbTools,
};

export function NotIncluded() {
  return (
    <section className={styles.section} aria-labelledby="excluded-heading">
      <div className={`container ${styles.grid}`}>
        <header className={styles.header}>
          <Eyebrow>{notIncluded.eyebrow}</Eyebrow>
          <h2 id="excluded-heading" className={styles.heading}>
            {notIncluded.heading}
          </h2>
        </header>
        <ul className={styles.list}>
          {notIncluded.items.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <li key={item.text} data-wide={item.icon === "tools" || undefined}>
                <span className={styles.icon} aria-hidden="true">
                  <Icon />
                  <span className={styles.x}>
                    <TbX />
                  </span>
                </span>
                {item.text}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
