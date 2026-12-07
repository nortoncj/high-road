"use client";

import Image from "next/image";
import { useActionState, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { TbArrowLeft, TbArrowRight, TbLoader2 } from "react-icons/tb";
import posthog from "posthog-js";
import { book } from "@/content/home";
import { contactForm } from "@/content/contact";
import { submitLead, type ContactState } from "@/components/contact/actions";
import { Eyebrow } from "@/components/ui/Eyebrow";
import styles from "./BookCta.module.css";

type Key = "name" | "business" | "contact";
type Errors = Partial<Record<Key, string>>;

const initial: ContactState = {};
/** One question per step. Every field stays in the form, so the last step submits them all at once. */
const STEPS: Key[] = ["name", "business", "contact"];
const LAST = STEPS.length - 1;

// Same checks as the server (components/contact/actions.ts), so a step only moves on when the server would agree.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function check(k: Key, fd: FormData): string | undefined {
  const e = contactForm.errors;
  const v = String(fd.get(k) ?? "").trim();
  if (k === "name") return !v ? e.name : v.length > 120 ? e.tooLong : undefined;
  if (k === "business") return !v ? e.business : v.length > 200 ? e.tooLong : undefined;
  if (v.includes("@")) return !EMAIL_RE.test(v) ? e.email : v.length > 254 ? e.tooLong : undefined;
  const digits = v.replace(/\D/g, "");
  return digits.length < 10 || digits.length > 15 ? e.phone : undefined;
}

/** The server reports the phone-or-email box as whichever of the two it checked. */
function fromServer(errors: ContactState["errors"]): Errors {
  if (!errors) return {};
  const out: Errors = {};
  if (errors.name) out.name = errors.name;
  if (errors.business) out.business = errors.business;
  const contact = errors.email ?? errors.phone;
  if (contact) out.contact = contact;
  return out;
}

/**
 * Closing ask on a photo: a lead form, one question at a time, like the /book message form. Same server
 * action as /book and /contact: emails you through Brevo, saves the lead (source "home"), then sends
 * them to /thanks/message.
 */
export function BookCta() {
  const id = useId();
  const f = book.fields;
  const [state, action, pending] = useActionState(submitLead, initial);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [serverErrors, setServerErrors] = useState(state.errors);
  // Only move focus once they've started, so the page doesn't jump on load.
  const [touched, setTouched] = useState(false);
  const startedRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // A failed submit: show the server's errors and go back to the first step with one.
  if (state.errors !== serverErrors) {
    setServerErrors(state.errors);
    const mapped = fromServer(state.errors);
    setErrors(mapped);
    const first = STEPS.findIndex((k) => mapped[k]);
    if (first >= 0) {
      setTouched(true);
      setStep(first);
    }
  }

  // Timestamp for the server's "too fast to be human" check. Set after mount to avoid a hydration mismatch.
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, []);

  // On each new step, focus its field.
  useEffect(() => {
    if (!touched) return;
    formRef.current?.querySelector<HTMLElement>(`[name="${STEPS[step]}"]`)?.focus();
  }, [touched, step]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    setTouched(true);
    const k = STEPS[step];
    const problem = check(k, new FormData(e.currentTarget));
    setErrors((prev) => ({ ...prev, [k]: problem }));
    if (problem) {
      e.preventDefault();
      return;
    }
    posthog.capture("lead_form_step_completed", { source: "home", step: step + 1, fields: k });
    if (step < LAST) {
      // Enter or Next on an early step moves on instead of sending.
      e.preventDefault();
      setStep(step + 1);
      return;
    }
    posthog.capture("lead_form_submit_attempted", { source: "home" });
  }

  function back() {
    setTouched(true);
    setStep((s) => Math.max(0, s - 1));
  }

  const fid = (k: string) => `${id}-${k}`;
  const v = state.values ?? {};
  const describe = (k: Key, hint?: boolean) =>
    [errors[k] ? fid(`${k}-error`) : null, hint ? fid(`${k}-hint`) : null].filter(Boolean).join(" ") || undefined;
  const fieldError = (k: Key) =>
    errors[k] ? (
      <p id={fid(`${k}-error`)} className={styles.fieldError}>
        {errors[k]}
      </p>
    ) : null;

  return (
    <section id="book" className={styles.section} aria-labelledby="book-heading">
      <div className={styles.media} aria-hidden="true">
        <Image src={book.image.src} alt="" fill sizes="100vw" className={styles.bg} />
        <div className={styles.shade} />
      </div>

      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <Eyebrow>{book.eyebrow}</Eyebrow>
          <h2 id="book-heading" className={styles.heading}>
            {book.heading}
          </h2>
          <p className={styles.body}>{book.body}</p>
        </div>

        <div className={styles.card}>
          <form ref={formRef} className={styles.form} action={action} onSubmit={onSubmit} noValidate>
            <input type="hidden" name="source" value="home" />
            <input ref={startedRef} type="hidden" name="startedAt" defaultValue="" />

            <div className={styles.progress}>
              <p className={styles.progressText} aria-live="polite">
                {book.progress(step + 1, STEPS.length)}
              </p>
              <div className={styles.progressBar} aria-hidden="true">
                <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
              </div>
            </div>

            <div className={styles.step} hidden={step !== 0}>
              <div className={styles.field}>
                <label htmlFor={fid("name")} className={styles.question}>
                  {f.name.label}
                </label>
                <input
                  id={fid("name")}
                  name="name"
                  autoComplete="name"
                  maxLength={120}
                  placeholder={f.name.placeholder}
                  defaultValue={v.name}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={describe("name")}
                  required
                />
                {fieldError("name")}
              </div>
            </div>

            <div className={styles.step} hidden={step !== 1}>
              <div className={styles.field}>
                <label htmlFor={fid("business")} className={styles.question}>
                  {f.business.label}
                </label>
                <input
                  id={fid("business")}
                  name="business"
                  autoComplete="organization"
                  maxLength={200}
                  placeholder={f.business.placeholder}
                  defaultValue={v.business}
                  aria-invalid={errors.business ? true : undefined}
                  aria-describedby={describe("business")}
                  required
                />
                {fieldError("business")}
              </div>
            </div>

            <div className={styles.step} hidden={step !== 2}>
              <div className={styles.field}>
                <label htmlFor={fid("contact")} className={styles.question}>
                  {f.contact.label}
                </label>
                <input
                  id={fid("contact")}
                  name="contact"
                  autoComplete="tel"
                  placeholder={f.contact.placeholder}
                  defaultValue={v.email || v.phone}
                  aria-invalid={errors.contact ? true : undefined}
                  aria-describedby={describe("contact", true)}
                  required
                />
                <p id={fid("contact-hint")} className={styles.hint}>
                  {f.contact.hint}
                </p>
                {fieldError("contact")}
              </div>
            </div>

            {/* Honeypot: hidden from people and screen readers, irresistible to bots */}
            <div hidden aria-hidden="true">
              <label htmlFor={fid("company")}>Company website</label>
              <input id={fid("company")} name="company" tabIndex={-1} autoComplete="off" />
            </div>

            {state.formError ? (
              <p className={styles.error} role="alert">
                {state.formError}
              </p>
            ) : null}

            <div className={styles.actions}>
              {step > 0 ? (
                <button type="button" className={styles.back} onClick={back} disabled={pending}>
                  <TbArrowLeft aria-hidden="true" />
                  {book.back}
                </button>
              ) : null}
              <button type="submit" className={styles.submit} disabled={pending}>
                {pending ? (
                  <>
                    <TbLoader2 className={styles.spin} aria-hidden="true" />
                    {book.sending}
                  </>
                ) : (
                  <>
                    {step < LAST ? book.next : book.submit}
                    <TbArrowRight aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
