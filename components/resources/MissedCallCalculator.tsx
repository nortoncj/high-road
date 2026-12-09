"use client";

import { useId, useRef, useState, type ChangeEvent } from "react";
import posthog from "posthog-js";
import { missedCallsCalc as copy, missedCallsMeta } from "@/content/missed-calls";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import styles from "./MissedCalls.module.css";

type Key = keyof typeof copy.sliders;
type Unit = (typeof copy.sliders)[Key]["unit"];

const WEEKS_PER_MONTH = 52 / 12;

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** Whole numbers stay whole; small ones keep a decimal so "0.4 jobs" doesn't read as zero. */
const count = (n: number) => (n >= 10 || Number.isInteger(n) ? String(Math.round(n)) : n.toFixed(1));

const show = (unit: Unit, v: number) => (unit === "money" ? money(v) : unit === "percent" ? `${v}%` : String(v));

/** What missed calls cost, from the visitor's own numbers. Nothing leaves the page. */
export function MissedCallCalculator() {
  const id = useId();
  const s = copy.sliders;
  const [vals, setVals] = useState<Record<Key, number>>({
    missed: s.missed.initial,
    gone: s.gone.initial,
    close: s.close.initial,
    job: s.job.initial,
  });
  const tracked = useRef(false);

  const missedMonth = vals.missed * WEEKS_PER_MONTH;
  const goneMonth = missedMonth * (vals.gone / 100);
  const jobsMonth = goneMonth * (vals.close / 100);
  const monthly = jobsMonth * vals.job;
  const yearly = monthly * 12;

  const jobsText = `${count(jobsMonth)} ${count(jobsMonth) === "1" ? "job" : "jobs"}`;
  const note = monthly > 0 ? copy.resultNote(jobsText, money(yearly)) : copy.resultNone;

  const set = (key: Key) => (e: ChangeEvent<HTMLInputElement>) => {
    setVals((v) => ({ ...v, [key]: Number(e.target.value) }));
    // Once per visit is enough to know the tool gets used.
    if (!tracked.current) {
      tracked.current = true;
      posthog.capture("resource_tool_used", { resource: missedCallsMeta.id });
    }
  };

  const breakdown = [
    { label: copy.breakdown.missed, value: count(missedMonth) },
    { label: copy.breakdown.gone, value: count(goneMonth) },
    { label: copy.breakdown.jobs, value: count(jobsMonth) },
    { label: copy.breakdown.value, value: money(vals.job) },
  ];

  return (
    <div className={styles.calc}>
      <div className={styles.left}>
        <header className={styles.header}>
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h2 id={`${id}-heading`} className={styles.heading}>
            {copy.heading}
          </h2>
          <p className={styles.lead}>{copy.body}</p>
        </header>

        <div className={styles.panel} role="group" aria-labelledby={`${id}-heading`}>
          {(Object.keys(s) as Key[]).map((key) => {
            const cfg = s[key];
            const inputId = `${id}-${key}`;
            return (
              <div key={key} className={styles.row}>
                <label htmlFor={inputId} className={styles.label}>
                  {cfg.label}
                  <output htmlFor={inputId} className={styles.value}>
                    {show(cfg.unit, vals[key])}
                  </output>
                </label>
                <input
                  id={inputId}
                  className={styles.range}
                  type="range"
                  min={cfg.min}
                  max={cfg.max}
                  step={cfg.step}
                  value={vals[key]}
                  aria-valuetext={show(cfg.unit, vals[key])}
                  onChange={set(key)}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.result} aria-live="polite">
          <p className={styles.resultLabel}>{copy.resultLabel}</p>
          <p key={Math.round(monthly)} className={styles.resultValue}>
            {money(monthly)}
          </p>
          <p className={styles.resultNote}>{note}</p>
        </div>

        <div className={styles.breakdown}>
          <p className={styles.breakdownLabel}>{copy.breakdownLabel}</p>
          <dl>
            {breakdown.map((b) => (
              <div key={b.label} className={styles.breakdownRow}>
                <dt>{b.label}</dt>
                <dd>{b.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className={styles.footnote}>{copy.footnote}</p>
        <Button href={copy.cta.href} arrow className={styles.cta}>
          {copy.cta.label}
        </Button>
      </div>
    </div>
  );
}
