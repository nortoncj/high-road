"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { TbX } from "react-icons/tb";
import { resourceGate as copy } from "@/content/resources";
import { GateForm, UNLOCKED_KEY, readStore, type GateResource } from "./GateForm";
import styles from "./Gate.module.css";

/** The email form in a modal. Open it by passing a resource; it calls onClose when dismissed. */
export function GateDialog({ resource, onClose }: { resource: GateResource | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (resource && !d.open) d.showModal();
    if (!resource && d.open) d.close();
  }, [resource]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={headingId}
      onClose={onClose}
      // A click on the backdrop lands on the <dialog> itself; clicks inside land on its children.
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      {resource ? (
        <div className={styles.panel}>
          <span className={styles.rule} aria-hidden="true" />
          <button type="button" className={styles.close} onClick={() => ref.current?.close()}>
            <TbX aria-hidden="true" />
            <span className="visually-hidden">{copy.close}</span>
          </button>
          <p className={styles.for}>{resource.title}</p>
          {/* Keyed so each resource starts with a fresh form. */}
          <GateForm key={resource.id} resource={resource} variant="dialog" headingId={headingId} onDone={() => ref.current?.close()} />
        </div>
      ) : null}
    </dialog>
  );
}

/**
 * Opens the gate for one resource, or goes straight to a tool this browser has already unlocked.
 * Used for the featured tool's button; the library manages one shared dialog itself.
 */
export function GateTrigger({ resource, className, children }: { resource: GateResource; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const onClick = () => {
    if (resource.type === "tool" && resource.href && readStore(UNLOCKED_KEY)) router.push(resource.href);
    else setOpen(true);
  };

  return (
    <>
      <button type="button" className={className} onClick={onClick} aria-haspopup="dialog">
        {children}
      </button>
      <GateDialog resource={open ? resource : null} onClose={() => setOpen(false)} />
    </>
  );
}
