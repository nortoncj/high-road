"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import type { IconType } from "react-icons";
import { TbArrowRight, TbChecklist, TbClock, TbFileDownload, TbMail, TbTool } from "react-icons/tb";
import { isGated, resourceLibrary as copy, type Resource, type ResourceType } from "@/content/resources";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { GateDialog } from "./GateDialog";
import { UNLOCKED_KEY, readStore, type GateResource } from "./GateForm";
import styles from "./ResourceLibrary.module.css";

type Filter = "all" | ResourceType;

const typeIcons: Record<ResourceType, IconType> = {
  tool: TbTool,
  checklist: TbChecklist,
  download: TbFileDownload,
};

const subscribeStorage = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

const matches = (r: Resource, f: Filter) => f === "all" || r.type === f;
const isLive = (r: Resource) => r.status === "live" && (r.type !== "tool" && isGated(r) ? true : Boolean(r.href));

/** Resource cards with type chips. Live ones come first; every card stays in the HTML and filtering only hides them. */
export function ResourceLibrary({ resources }: { resources: Resource[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [gate, setGate] = useState<GateResource | null>(null);
  // False on the server and during hydration, then whatever this browser remembers.
  const toolsUnlocked = useSyncExternalStore(subscribeStorage, () => Boolean(readStore(UNLOCKED_KEY)), () => false);
  const router = useRouter();

  const sorted = [...resources].sort((a, b) => Number(isLive(b)) - Number(isLive(a)));
  const types = (Object.keys(copy.types) as ResourceType[]).filter((t) => resources.some((r) => r.type === t));
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: copy.all },
    ...types.map((t) => ({ id: t, label: copy.types[t] })),
  ];
  const visible = sorted.filter((r) => matches(r, filter));

  const request = (r: Resource) => {
    if (r.type === "tool" && r.href && toolsUnlocked) router.push(r.href);
    else setGate({ id: r.id, type: r.type, title: r.title, href: r.href });
  };

  return (
    <section id="toolkit" className={styles.section} aria-labelledby="toolkit-heading">
      <div className="container">
        <header className={styles.header}>
          <div className={styles.titles}>
            <Eyebrow>{copy.eyebrow}</Eyebrow>
            <h2 id="toolkit-heading" className={styles.heading}>
              {copy.heading}
            </h2>
          </div>
          <p className={styles.status} aria-live="polite">
            {copy.showing(visible.length, resources.length)}
          </p>
        </header>

        <ol className={styles.steps}>
          {copy.steps.map((s, i) => (
            <li key={s}>
              <span className={styles.stepNum} aria-hidden="true">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>

        <div className={styles.chips} role="group" aria-label={copy.filterLabel}>
          {filters.map((f) => (
            <button key={f.id} type="button" className={styles.chip} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
              <span className={styles.count}>{resources.filter((r) => matches(r, f.id)).length}</span>
            </button>
          ))}
        </div>

        <ul className={styles.grid}>
          {visible.map((r, i) => (
            <li key={r.id} id={r.id} className="settle" style={{ "--i": i % 8 } as CSSProperties}>
              <ResourceCard resource={r} unlocked={toolsUnlocked} onRequest={() => request(r)} />
            </li>
          ))}
        </ul>
      </div>

      <GateDialog resource={gate} onClose={() => setGate(null)} />
    </section>
  );
}

function ResourceCard({ resource: r, unlocked, onRequest }: { resource: Resource; unlocked: boolean; onRequest: () => void }) {
  const Icon = typeIcons[r.type];
  const live = isLive(r);
  const gated = isGated(r);
  const direct = r.type === "tool" && (!gated || unlocked);

  return (
    <article className={`${styles.card} ${live ? styles.cardLive : styles.cardSoon}`}>
      <span className={styles.top}>
        <span className={styles.icon} data-type={r.type} aria-hidden="true">
          <Icon />
        </span>
        <span className={styles.badge}>{copy.typeBadge[r.type]}</span>
      </span>
      <h3 className={styles.name}>{r.title}</h3>
      <p className={styles.body}>{r.body}</p>
      <p className={styles.meta}>
        <span className={styles.goal}>{copy.goals[r.goal]}</span>
        {r.meta.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </p>

      {/* The action stretches over the whole card (see .go::after), so the card is one big target. */}
      {!live ? (
        <span className={styles.soon}>
          <TbClock aria-hidden="true" />
          {copy.soon}
        </span>
      ) : !gated ? (
        <Link href={r.href!} className={styles.go}>
          {copy.openDirect[r.type]}
          <TbArrowRight aria-hidden="true" />
        </Link>
      ) : (
        <button type="button" className={styles.go} onClick={onRequest} aria-haspopup={direct ? undefined : "dialog"}>
          {direct ? null : <TbMail aria-hidden="true" />}
          {direct ? copy.openDirect[r.type] : copy.open[r.type]}
          <TbArrowRight aria-hidden="true" />
          <span className="visually-hidden">: {r.title}</span>
        </button>
      )}
    </article>
  );
}
