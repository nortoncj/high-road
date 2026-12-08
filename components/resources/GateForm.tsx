"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useRef } from "react";
import { TbAlertCircle, TbArrowRight, TbLoader2, TbMailCheck } from "react-icons/tb";
import posthog from "posthog-js";
import { resourceGate as copy, type Resource } from "@/content/resources";
import { requestResource, type GateState } from "./actions";
import styles from "./Gate.module.css";

/** Just what the browser needs to know about a resource. Never the emailed file. */
export type GateResource = Pick<Resource, "id" | "type" | "title" | "href">;

const initial: GateState = {};

// Per-browser conveniences: prefill the form, and skip it for tools once unlocked. The cookie is what counts.
const EMAIL_KEY = "wtn-resource-email";
const NAME_KEY = "wtn-resource-name";
export const UNLOCKED_KEY = "wtn-tools-unlocked";

export const readStore = (key: string) => {
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
};

const writeStore = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* private mode or blocked storage: nothing to remember */
  }
};

type GateFormProps = {
  resource: GateResource;
  /** "dialog" heads to the tool after unlocking; "inline" (on the tool's own page) just refreshes into it. */
  variant: "dialog" | "inline";
  headingId: string;
  /** Closes the dialog from the "Check your inbox" screen. */
  onDone?: () => void;
};

/** Email (and optional first name) for a resource. Shows "check your inbox" in place once a file is sent. */
export function GateForm({ resource, variant, headingId, onDone }: GateFormProps) {
  const [state, action, pending] = useActionState(requestResource, initial);
  const router = useRouter();
  const uid = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);

  // Prefill from last time, without a hydration mismatch.
  useEffect(() => {
    if (emailRef.current && !emailRef.current.value) emailRef.current.value = readStore(EMAIL_KEY);
    if (nameRef.current && !nameRef.current.value) nameRef.current.value = readStore(NAME_KEY);
  }, []);

  useEffect(() => {
    if (state.field === "email") emailRef.current?.focus();
    if (state.field === "firstName") nameRef.current?.focus();
  }, [state]);

  useEffect(() => {
    if (!state.done || !state.values) return;
    writeStore(EMAIL_KEY, state.values.email);
    if (state.values.firstName) writeStore(NAME_KEY, state.values.firstName);
    posthog.capture(state.done === "unlocked" ? "resource_unlocked" : "resource_sent", { resource: resource.id, type: resource.type });

    if (state.done === "unlocked") {
      writeStore(UNLOCKED_KEY, "1");
      if (variant === "dialog" && resource.href) router.push(resource.href);
      else router.refresh();
    } else {
      doneRef.current?.focus();
    }
  }, [state.done, state.values, resource, variant, router]);

  const type = resource.type;

  if (state.done === "sent") {
    return (
      <div className={styles.sent} role="status">
        <span className={styles.sentIcon} aria-hidden="true">
          <TbMailCheck />
        </span>
        <h2 id={headingId} className={styles.heading}>
          {copy.sent.heading}
        </h2>
        <p className={styles.body}>{copy.sent.body(state.values?.email ?? "")}</p>
        {onDone ? (
          <button ref={doneRef} type="button" className={styles.submit} onClick={onDone}>
            {copy.sent.done}
          </button>
        ) : null}
      </div>
    );
  }

  const unlocking = state.done === "unlocked";

  return (
    <>
      <h2 id={headingId} className={styles.heading}>
        {copy.heading[type]}
      </h2>
      <p className={styles.body}>{copy.body[type]}</p>

      <form
        action={action}
        onSubmit={() => posthog.capture("resource_requested", { resource: resource.id, type })}
        className={styles.form}
      >
        <input type="hidden" name="resource" value={resource.id} />
        {/* Honeypot: hidden from people and screen readers, irresistible to bots. */}
        <div className={styles.trap} aria-hidden="true">
          <label htmlFor={`${uid}-company`}>Company</label>
          <input id={`${uid}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {state.error && !state.field ? (
          <p className={styles.formError} role="alert">
            <TbAlertCircle aria-hidden="true" />
            <span>{state.error}</span>
          </p>
        ) : null}

        <div className={styles.field}>
          <label htmlFor={`${uid}-name`} className={styles.label}>
            {copy.firstName.label} <span className={styles.optional}>({copy.firstName.optional})</span>
          </label>
          <input
            ref={nameRef}
            id={`${uid}-name`}
            name="firstName"
            type="text"
            autoComplete="given-name"
            maxLength={80}
            placeholder={copy.firstName.placeholder}
            defaultValue={state.values?.firstName}
            aria-invalid={state.field === "firstName" ? true : undefined}
            aria-describedby={state.field === "firstName" ? `${uid}-name-error` : undefined}
            className={styles.input}
          />
          {state.field === "firstName" ? (
            <p id={`${uid}-name-error`} className={styles.fieldError}>
              {state.error}
            </p>
          ) : null}
        </div>

        <div className={styles.field}>
          <label htmlFor={`${uid}-email`} className={styles.label}>
            {copy.email.label}
          </label>
          <input
            ref={emailRef}
            id={`${uid}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder={copy.email.placeholder}
            defaultValue={state.values?.email}
            aria-invalid={state.field === "email" ? true : undefined}
            aria-describedby={state.field === "email" ? `${uid}-email-error` : undefined}
            className={styles.input}
          />
          {state.field === "email" ? (
            <p id={`${uid}-email-error`} className={styles.fieldError}>
              {state.error}
            </p>
          ) : null}
        </div>

        <button type="submit" className={styles.submit} disabled={pending || unlocking}>
          {pending || unlocking ? <TbLoader2 className={styles.spin} aria-hidden="true" /> : null}
          <span>{unlocking ? copy.opening : pending ? copy.sending : copy.submit[type]}</span>
          {pending || unlocking ? null : <TbArrowRight className={styles.arrow} aria-hidden="true" />}
        </button>

        <p className={styles.consent}>
          {copy.consent} <Link href={copy.privacy.href}>{copy.privacy.label}</Link>
        </p>
      </form>
    </>
  );
}
