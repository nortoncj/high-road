import Image from "next/image";
import { TbPlus } from "react-icons/tb";
import { about } from "@/content/home";
import { faq } from "@/content/pricing";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import styles from "./PricingFaq.module.css";

/** Native <details> accordion: no JS, crawlable, one open at a time in current browsers. */
export function PricingFaq() {
  return (
    <section id="faq" className={styles.section} aria-labelledby="pricing-faq-heading">
      <div className={`container ${styles.grid}`}>
        <header className={styles.header}>
          <Eyebrow>{faq.eyebrow}</Eyebrow>
          <h2 id="pricing-faq-heading" className={styles.heading}>
            {faq.heading}
          </h2>
          <aside className={styles.ask} aria-labelledby="faq-ask-heading">
            <div className={styles.askTop}>
              <span className={styles.avatar}>
                <Image src={about.photo.src} alt={about.photo.alt} fill sizes="64px" className={styles.avatarImg} />
              </span>
              <span className={styles.who}>
                <span className={styles.whoName}>{about.name}</span>
                <span className={styles.whoRole}>{about.role}</span>
              </span>
            </div>
            <h3 id="faq-ask-heading" className={styles.askHeading}>
              {faq.ask.heading}
            </h3>
            <p className={styles.askBody}>{faq.ask.body}</p>
            <Button href={faq.ask.cta.href} arrow>
              {faq.ask.cta.label}
            </Button>
          </aside>
        </header>
        <div className={styles.list}>
          {faq.items.map((item, i) => (
            <details key={item.q} name="pricing-faq" className={styles.item} open={i === 0}>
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
      </div>
    </section>
  );
}
