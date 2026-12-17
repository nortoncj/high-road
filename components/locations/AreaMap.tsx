import Link from "next/link";
import type { CSSProperties } from "react";
import { locationMap as copy } from "@/content/locations";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { areaPoint, stateByCode } from "./us-map";
import { US_STATES, US_VIEWBOX } from "./us-states";
import type { LocationCardView } from "./views";
import styles from "./AreaMap.module.css";

type StateGroup = { code: string; name: string; areas: LocationCardView[] };

/** Areas by state: most areas first, then A to Z. */
function byState(areas: LocationCardView[]): StateGroup[] {
  const groups = new Map<string, StateGroup>();
  for (const a of areas) {
    const code = a.state.toUpperCase();
    const g = groups.get(code) ?? { code, name: stateByCode(code)?.name ?? code, areas: [] };
    g.areas.push(a);
    groups.set(code, g);
  }
  return [...groups.values()].sort((a, b) => b.areas.length - a.areas.length || a.name.localeCompare(b.name));
}

/**
 * A map of the US with a pulsing dot on every service area, and the same areas listed by state.
 * Drawn on the server as plain SVG: no map library and no JavaScript in the browser. The dots are for
 * pointing and clicking; keyboards and screen readers get the list, which has every link.
 */
export function AreaMap({ areas }: { areas: LocationCardView[] }) {
  if (!areas.length) return null;
  const groups = byState(areas);
  const served = new Set(groups.map((g) => g.code));
  // Northern dots first, so a dot further south draws over the one above it, like a pin would
  const dots = areas
    .map((a) => ({ area: a, at: areaPoint(a) }))
    .filter((d): d is { area: LocationCardView; at: { x: number; y: number } } => d.at !== null)
    .sort((a, b) => a.at.y - b.at.y);

  return (
    <section className={styles.section} aria-labelledby="map-heading">
      <div className="container">
        <header className={styles.head}>
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h2 id="map-heading" className={styles.heading}>
            {copy.heading}
          </h2>
          <p className={styles.lead}>{copy.body(areas.length, groups.length)}</p>
        </header>

        <div className={styles.layout}>
          <div className={styles.frame}>
            <svg
              className={styles.map}
              viewBox={`0 0 ${US_VIEWBOX.width} ${US_VIEWBOX.height}`}
              role="img"
              aria-label={copy.mapLabel(areas.map((a) => a.place).join("; "))}
            >
              <g>
                {US_STATES.map((s) => (
                  <path key={s.code} d={s.d} className={served.has(s.code) ? styles.served : styles.state} />
                ))}
              </g>
              <g>
                {dots.map(({ area, at }, i) => (
                  <a
                    key={area.id}
                    href={area.href}
                    tabIndex={-1}
                    className={styles.pin}
                    style={{ "--i": i } as CSSProperties}
                  >
                    <circle className={styles.pulse} cx={at.x} cy={at.y} r={6} />
                    <circle className={styles.dot} cx={at.x} cy={at.y} r={6} />
                    {/* Room around the dot so a finger can hit it */}
                    <circle className={styles.hit} cx={at.x} cy={at.y} r={11} />
                    <text className={styles.label} x={at.x} y={at.y - 16} textAnchor="middle">
                      {area.place}
                    </text>
                  </a>
                ))}
              </g>
            </svg>
          </div>

          <ul className={styles.states} aria-label={copy.listLabel}>
            {groups.map((g) => (
              <li key={g.code} className={styles.group}>
                <h3 className={styles.stateName}>
                  {g.name}
                  <span className={styles.count}>{g.areas.length}</span>
                </h3>
                <ul className={styles.towns}>
                  {g.areas.map((a) => (
                    <li key={a.id}>
                      <Link href={a.href} className={styles.town}>
                        <span className={styles.townDot} aria-hidden="true" />
                        {a.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
