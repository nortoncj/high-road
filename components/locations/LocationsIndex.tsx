import Link from "next/link";
import { TbArrowRight, TbBriefcase, TbMapPin } from "react-icons/tb";
import { footer } from "@/content/home";
import { locationBrowser as copy } from "@/content/locations";
import { Thumb } from "@/components/blog";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { byCounty, type LocationCardView } from "./views";
import styles from "./LocationsIndex.module.css";

/** "St. Petersburg" and "St Petersburg" are the same town. */
export const sameTown = (a: string, b: string) => {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  return norm(a) === norm(b);
};

function AreaCard({ area: a, index }: { area: LocationCardView; index: number }) {
  return (
    <Reveal className={styles.card} index={index}>
      <span className={styles.media}>
        <Thumb image={a.image} sizes="(min-width: 1080px) 380px, (min-width: 640px) 50vw, 100vw" />
        {a.workLabel ? (
          <span className={styles.badge}>
            <TbBriefcase aria-hidden="true" />
            {a.workLabel}
          </span>
        ) : null}
      </span>
      <div className={styles.body}>
        <h3 className={styles.name}>
          <Link href={a.href} className={styles.link}>
            {a.place}
          </Link>
        </h3>
        {a.line ? <p className={styles.line}>{a.line}</p> : null}
        {a.industries.length ? (
          <ul className={styles.tags} aria-label="Industries">
            {a.industries.slice(0, 4).map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        ) : null}
        <span className={styles.go} aria-hidden="true">
          {copy.go}
          <TbArrowRight />
        </span>
      </div>
    </Reveal>
  );
}

/** Every area with a page, one block per county. */
export function LocationBrowser({ areas }: { areas: LocationCardView[] }) {
  if (!areas.length) return null;
  return (
    <section id="areas" className={styles.section} aria-labelledby="areas-heading">
      <div className="container">
        <header className={styles.head}>
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h2 id="areas-heading" className={styles.heading}>
            {copy.heading}
          </h2>
        </header>
        <div className={styles.counties}>
          {byCounty(areas).map((g) => (
            <section key={g.county} className={styles.county} aria-label={g.county}>
              <h3 className={styles.countyName}>
                <TbMapPin aria-hidden="true" />
                {g.county}
              </h3>
              <ul className={styles.grid}>
                {g.items.map((a, i) => (
                  <li key={a.id}>
                    <AreaCard area={a} index={i % 3} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The full county and city list from the footer. Towns with a page are links. */
export function AlsoServing({ areas }: { areas: LocationCardView[] }) {
  const { regions, remote } = footer.areas;
  const pageFor = (city: string) => areas.find((a) => sameTown(a.name, city));
  return (
    <section className={styles.also} aria-labelledby="also-heading">
      <div className="container">
        <header className={styles.head}>
          <Eyebrow>{copy.alsoEyebrow}</Eyebrow>
          <h2 id="also-heading" className={styles.heading}>
            {copy.alsoHeading}
          </h2>
          <p className={styles.lead}>{areas.length ? copy.alsoBody : copy.empty}</p>
        </header>
        <ul className={styles.regions}>
          {regions.map((r) => (
            <li key={r.name} className={styles.region}>
              <h3 className={styles.regionName}>{r.name}</h3>
              <ul className={styles.cities}>
                {r.cities.map((city) => {
                  const page = pageFor(city);
                  return (
                    <li key={city}>
                      {page ? (
                        <Link href={page.href} className={styles.cityLink}>
                          {city}
                          <TbArrowRight aria-hidden="true" />
                        </Link>
                      ) : (
                        <span className={styles.city}>{city}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
        <p className={styles.remote}>{remote}</p>
      </div>
    </section>
  );
}
