"use client";

import { useActionState, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { TbArrowLeft, TbArrowRight, TbLoader2, TbLock } from "react-icons/tb";
import posthog from "posthog-js";
import { book } from "@/content/book";
import { contactForm } from "@/content/contact";
import { RichText } from "@/components/legal/RichText";
import { submitLead, type ContactState, type Field } from "@/components/contact/actions";
import styles from "./ContactForm.module.css";

type Errors = Partial<Record<Field, string>>;

const initial: ContactState = {};
const FIELD_ORDER: Field[] = ["message", "website", "name", "email", "phone"];
/** One question per step. Every field stays in the form, so the last step submits them all at once. */
const STEPS: Field[][] = [["message"], ["website"], ["name"], ["email", "phone"]];
const LAST = STEPS.length - 1;
const stepOf = (k: Field) => STEPS.findIndex((s) => s.includes(k));

// Same email check as the server (components/contact/actions.ts), so a step only moves on when the server would agree.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function check(step: number, fd: FormData): Errors {
  const e = contactForm.errors;
  const val = (k: string) => String(fd.get(k) ?? "").trim();
  const errors: Errors = {};
  for (const k of STEPS[step]) {
    const v = val(k);
    if (k === "message") {
      if (v.length < 2) errors.message = e.message;
      else if (v.length > 4000) errors.message = e.tooLong;
    }
    if (k === "website" && v.length > 300) errors.website = e.tooLong;
    if (k === "name") {
      if (!v) errors.name = e.name;
      else if (v.length > 120) errors.name = e.tooLong;
    }
    if (k === "email" && !EMAIL_RE.test(v)) errors.email = e.email;
  }
  return errors;
}

/**
 * Message form under the calendar, one question at a time. Same server action as /contact: emails you
 * through Brevo, saves the lead (source "book"), then the server sends them to /thanks/message.
 * Spam: a hidden honeypot field plus a minimum fill time, both checked on the server.
 */
export function ContactForm() {
  const m = book.message;
  const f = m.fields;
  const id = useId();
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
    setErrors(state.errors ?? {});
    const first = FIELD_ORDER.find((k) => state.errors?.[k]);
    if (first) {
      setTouched(true);
      setStep(stepOf(first));
    }
  }

  // Timestamp for the "too fast to be human" check. Set after mount to avoid a hydration mismatch.
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, []);

  // On each new step, focus the field with a problem, or the first field.
  useEffect(() => {
    if (!touched) return;
    const k = STEPS[step].find((key) => errors[key]) ?? STEPS[step][0];
    formRef.current?.querySelector<HTMLElement>(`[name="${k}"]`)?.focus();
  }, [touched, step, errors]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    setTouched(true);
    const found = check(step, new FormData(e.currentTarget));
    const cleared = { ...errors };
    for (const k of STEPS[step]) delete cleared[k];
    setErrors({ ...cleared, ...found });
    if (Object.keys(found).length) {
      e.preventDefault();
      return;
    }
    posthog.capture("lead_form_step_completed", { source: "book", step: step + 1, fields: STEPS[step].join("+") });
    if (step < LAST) {
      // Enter or Next on an early step moves on instead of sending.
      e.preventDefault();
      setStep(step + 1);
      return;
    }
    posthog.capture("lead_form_submit_attempted", { source: "book" });
  }

  function back() {
    setTouched(true);
    setStep((s) => Math.max(0, s - 1));
  }

  const fid = (k: string) => `${id}-${k}`;
  const v = state.values ?? {};
  const describe = (k: Field, hint?: boolean) =>
    [errors[k] ? fid(`${k}-error`) : null, hint ? fid(`${k}-hint`) : null].filter(Boolean).join(" ") || undefined;
  const fieldError = (k: Field) =>
    errors[k] ? (
      <p id={fid(`${k}-error`)} className={styles.fieldError}>
        {errors[k]}
      </p>
    ) : null;

  return (
    <div className={styles.wrap}>
      <div className={styles.intro}>
        <h2 className={styles.heading}>{m.heading}</h2>
        <p className={styles.body}>{m.body}</p>
      </div>

      <form ref={formRef} className={styles.form} action={action} onSubmit={onSubmit} noValidate>
        <input type="hidden" name="source" value="book" />
        <input ref={startedRef} type="hidden" name="startedAt" defaultValue="" />

        <div className={styles.progress}>
          <p className={styles.progressText} aria-live="polite">
            {m.progress(step + 1, STEPS.length)}
          </p>
          <div className={styles.progressBar} aria-hidden="true">
            <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
        </div>

        <div className={styles.step} hidden={step !== 0}>
          <div className={styles.field}>
            <label htmlFor={fid("message")} className={styles.question}>
              {f.message.label}
            </label>
            <textarea
              id={fid("message")}
              name="message"
              rows={5}
              placeholder={f.message.placeholder}
              defaultValue={v.message}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={describe("message")}
              required
            />
            {fieldError("message")}
          </div>
        </div>

        <div className={styles.step} hidden={step !== 1}>
          <div className={styles.field}>
            <label htmlFor={fid("website")} className={styles.question}>
              {f.website.label}
            </label>
            <input
              id={fid("website")}
              name="website"
              inputMode="url"
              autoComplete="url"
              placeholder={f.website.placeholder}
              defaultValue={v.website}
              aria-invalid={errors.website ? true : undefined}
              aria-describedby={describe("website", true)}
            />
            <p id={fid("website-hint")} className={styles.hint}>
              {f.website.hint}
            </p>
            {fieldError("website")}
          </div>
        </div>

        <div className={styles.step} hidden={step !== 2}>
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

        <fieldset className={styles.step} hidden={step !== 3}>
          <legend className={styles.question}>{m.replyHeading}</legend>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor={fid("email")}>{f.email.label}</label>
              <input
                id={fid("email")}
                name="email"
                type="email"
                autoComplete="email"
                placeholder={f.email.placeholder}
                defaultValue={v.email}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={describe("email")}
                required
              />
              {fieldError("email")}
            </div>
            <div className={styles.field}>
              <label htmlFor={fid("phone")}>{f.phone.label}</label>
              <input
                id={fid("phone")}
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder={f.phone.placeholder}
                defaultValue={v.phone}
                aria-invalid={errors.phone ? true : undefined}
                aria-describedby={describe("phone", true)}
              />
              <p id={fid("phone-hint")} className={styles.hint}>
                {f.phone.hint}
              </p>
              {fieldError("phone")}
              <label className={styles.consent}>
                <input type="checkbox" name="sms_consent" value="yes" defaultChecked={v.smsConsent === "yes"} />
                <span>
                  <RichText text={contactForm.smsConsent} />
                </span>
              </label>
            </div>
          </div>
        </fieldset>

        {/* Honeypot: hidden from people and screen readers, irresistible to bots */}
        <div className={styles.trap} aria-hidden="true">
          <label htmlFor={fid("company")}>Company website</label>
          <input id={fid("company")} name="company" tabIndex={-1} autoComplete="off" />
        </div>

        {state.formError ? (
          <p className={styles.error} role="alert">
            {state.formError}
          </p>
        ) : null}

        <div className={styles.foot}>
          <div className={styles.actions}>
            {step > 0 ? (
              <button type="button" className={styles.back} onClick={back} disabled={pending}>
                <TbArrowLeft aria-hidden="true" />
                {m.back}
              </button>
            ) : null}
            <button type="submit" className={styles.submit} disabled={pending}>
              {pending ? (
                <>
                  <TbLoader2 className={styles.spin} aria-hidden="true" />
                  {m.sending}
                </>
              ) : (
                <>
                  {step < LAST ? m.next : m.submit}
                  <TbArrowRight aria-hidden="true" />
                </>
              )}
            </button>
          </div>
          <p className={styles.privacy}>
            <TbLock aria-hidden="true" />
            <span>
              <RichText text={m.privacy} />
            </span>
          </p>
        </div>
      </form>
    </div>
  );
}
