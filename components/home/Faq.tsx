import { faq } from "@/content/home";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { FaqList, FaqTopics } from "./FaqGroups";
import styles from "./Faq.module.css";

const featured = faq.groups.flatMap((g) => g.items.filter((i) => i.featured));
const total = faq.groups.reduce((n, g) => n + g.items.length, 0);

/** Home page FAQ: a handful of the most asked questions, then a link to the full list on /faq. */
export function Faq() {
  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-heading">
      <div className={`container ${styles.grid}`}>
        <header className={styles.header}>
          <Eyebrow>{faq.eyebrow}</Eyebrow>
          <h2 id="faq-heading" className={styles.heading}>
            {faq.heading}
          </h2>
          <p className={styles.lead}>{faq.body}</p>
          <p className={styles.topicsLabel}>{faq.topicsLabel}</p>
          <FaqTopics base={faq.href} label={faq.topicsLabel} />
        </header>

        <div className={styles.teaser}>
          <FaqList items={featured} openFirst />
          <Button href={faq.href} variant="secondary" arrow className={styles.all}>
            {faq.allLabel.replace("{n}", String(total))}
          </Button>
        </div>
      </div>
    </section>
  );
}
