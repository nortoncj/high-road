import Image from "next/image";
import { TbArrowUpRight, TbBrandGoogle, TbStarFilled } from "react-icons/tb";
import { googleReviewsCopy as copy } from "@/content/home";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { getGoogleReviews, type GoogleReviews as Reviews } from "@/lib/google-reviews";
import styles from "./GoogleReviews.module.css";

const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;

function Stars({ rating, size = "sm" }: { rating: number; size?: "sm" | "lg" }) {
  const row = Array.from({ length: 5 }, (_, i) => <TbStarFilled key={i} />);
  return (
    <span className={`${styles.stars} ${size === "lg" ? styles.starsLg : ""}`} role="img" aria-label={copy.stars(rating)}>
      <span className={styles.starsEmpty} aria-hidden="true">
        {row}
      </span>
      {/* Gold row clipped to the rating, so 4.6 fills six-tenths of the fifth star. */}
      <span className={styles.starsFull} style={{ width: `${(rating / 5) * 100}%` }} aria-hidden="true">
        {row}
      </span>
    </span>
  );
}

const monthYear = (ym: string) =>
  new Date(`${ym}-01T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** The reviews copied into content/home.ts, shaped like the live feed. null if there are none. */
function manualReviews(): Reviews | null {
  const list = copy.manual;
  if (!list.length) return null;
  const profile = copy.profileHref || undefined;
  return {
    rating: list.reduce((sum, r) => sum + r.rating, 0) / list.length,
    count: list.length,
    reviews: list.map((r) => ({
      id: `${r.author}-${r.date}`,
      author: r.author,
      authorUri: profile,
      rating: r.rating,
      text: r.text,
      when: monthYear(r.date),
      publishTime: r.date,
    })),
    reviewsUri: profile,
    writeReviewUri: copy.writeReviewHref || undefined,
  };
}

/**
 * Google rating and reviews. Live from the Places API (refreshed daily) once it's set up; until then,
 * or if Google fails, the reviews copied into content/home.ts. Renders nothing if there are neither.
 */
export async function GoogleReviews() {
  const data = (await getGoogleReviews()) ?? manualReviews();
  if (!data) return null;
  const rating = Math.round(data.rating * 10) / 10;

  return (
    <section className={styles.section} aria-labelledby="reviews-heading">
      <div className="container">
        <header className={styles.header}>
          <div className={styles.headerText}>
            <Eyebrow>{copy.eyebrow}</Eyebrow>
            <h2 id="reviews-heading" className={styles.heading}>
              {copy.heading}
            </h2>
          </div>
          <div className={styles.score}>
            <span className={styles.scoreValue}>{rating.toFixed(1)}</span>
            <span className={styles.scoreDetail}>
              <Stars rating={rating} size="lg" />
              <span className={styles.scoreCount}>{copy.summary(data.count)}</span>
            </span>
          </div>
        </header>

        {data.reviews.length ? (
          <ul className={styles.grid}>
            {data.reviews.map((r, i) => (
              <li key={r.id}>
                <Reveal className={styles.reveal} index={i}>
                  <figure className={styles.card}>
                    <Stars rating={r.rating} />
                    <blockquote className={styles.quote}>
                      <p>{r.text}</p>
                    </blockquote>
                    <figcaption className={styles.by}>
                      {r.photo ? (
                        <Image src={r.photo} alt="" width={40} height={40} className={styles.avatar} />
                      ) : (
                        <span className={styles.avatar} aria-hidden="true">
                          {r.author.charAt(0)}
                        </span>
                      )}
                      <span className={styles.byText}>
                        {r.authorUri ? (
                          <a href={r.authorUri} {...newTab} className={styles.author}>
                            {r.author}
                          </a>
                        ) : (
                          <span className={styles.author}>{r.author}</span>
                        )}
                        <span className={styles.meta}>
                          <TbBrandGoogle aria-hidden="true" />
                          {copy.postedOn}
                          {r.when ? <time dateTime={r.publishTime}> · {r.when}</time> : null}
                        </span>
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              </li>
            ))}
          </ul>
        ) : null}

        <div className={styles.links}>
          {data.reviewsUri ? (
            <a href={data.reviewsUri} {...newTab} className={styles.link}>
              {copy.readAll}
              <TbArrowUpRight aria-hidden="true" />
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          ) : null}
          {data.writeReviewUri ? (
            <a href={data.writeReviewUri} {...newTab} className={styles.quiet}>
              {copy.write}
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
