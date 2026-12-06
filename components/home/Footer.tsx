import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { footer, navLinks, site } from "@/content/home";
import { getLocationLinks } from "@/lib/sanity/data";
import styles from "./Footer.module.css";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/** "St. Petersburg" and "St Petersburg" are the same town. */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

/** The county list. Towns with a service area page in Sanity are links (cached; a publish refreshes it). */
async function AreaList() {
  const pages = await getLocationLinks();
  const pageFor = (city: string) => pages.find((p) => norm(p.name) === norm(city));
  return (
    <ul className={styles.regions}>
      {footer.areas.regions.map((r) => (
        <li key={r.name}>
          <strong>{r.name}:</strong>{" "}
          {r.cities.map((city, i) => {
            const page = pageFor(city);
            return (
              <span key={city}>
                {i > 0 ? ", " : null}
                {page ? (
                  <Link href={`/service-areas/${page.slug}`} className={styles.cityLink}>
                    {city}
                  </Link>
                ) : (
                  city
                )}
              </span>
            );
          })}
        </li>
      ))}
    </ul>
  );
}

export function Footer() {
  const { areas } = footer;
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        {/* The Luxury Coastal gradient, demoted to a thin rule */}
        <div className={styles.rule} aria-hidden="true" />

        <div className={styles.columns}>
          <div className={styles.brandCol}>
            <Link href="/" className={styles.brand}>
              <Image src={site.logo.onDark} alt="Webtech Ninjas" width={30} height={38} className={styles.mark} />
              {/* <span className={styles.wordmark}>{site.name}</span> */}
            </Link>
            <p className={styles.oneLiner}>{site.oneLiner}</p>
          </div>

          <nav aria-label="Footer" className={styles.col}>
            <p className={styles.colTitle}>Quick links</p>
            <ul>
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/faq">FAQ</Link>
              </li>
              <li>
                <Link href={site.bookHref}>Book a free call</Link>
              </li>
            </ul>
          </nav>

          <div className={styles.col}>
            <p className={styles.colTitle}>Contact</p>
            <ul>
              {/* <li>
                <a href={site.phoneHref} className={styles.mono}>
                  {site.phone}
                </a>
              </li> */}
              <li>
                <a href={site.emailHref}>{site.email}</a>
              </li>
              <li>{site.city}</li>
            </ul>
          </div>

          <div className={styles.col}>
            <p className={styles.colTitle}>Legal</p>
            <ul>
              {footer.legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <section className={styles.areas} aria-labelledby="footer-areas">
          <h2 id="footer-areas" className={styles.areasHeading}>
            <Link href="/service-areas">{areas.heading}</Link>
          </h2>
          <p className={styles.areasIntro}>{areas.intro}</p>
          <AreaList />
          <p className={styles.areasIntro}>{areas.remote}</p>
        </section>

        <div className={styles.bottom}>
          <p>
            © <CurrentYear /> {site.name}
          </p>
          <p className={styles.tagline}>{site.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
