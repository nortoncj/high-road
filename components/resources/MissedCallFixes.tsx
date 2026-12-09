import Link from "next/link";
import { TbArrowRight } from "react-icons/tb";
import { missedCallsFixes as copy } from "@/content/missed-calls";
import { Eyebrow } from "@/components/ui/Eyebrow";
import styles from "./MissedCalls.module.css";

/** Under the calculator, and shown whether or not it's unlocked: what to do about the number. */
export function MissedCallFixes() {
  return (
    <section className={styles.fixes} aria-labelledby="missed-fixes-heading">
      <div className="container">
        <header className={styles.fixesHeader}>
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h2 id="missed-fixes-heading" className={styles.heading}>
            {copy.heading}
          </h2>
        </header>
        <ol className={styles.fixList}>
          {copy.items.map((f) => (
            <li key={f.title} className={styles.fix}>
              <h3 className={styles.fixTitle}>{f.title}</h3>
              <p className={styles.fixBody}>{f.body}</p>
            </li>
          ))}
        </ol>
        <Link href={copy.link.href} className={styles.fixLink}>
          {copy.link.label}
          <TbArrowRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
