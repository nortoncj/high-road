import { Suspense, type ReactNode } from "react";
import { TbLock } from "react-icons/tb";
import { allResources } from "@/content/resources";
import { hasToolAccess } from "@/lib/resources";
import { GateForm } from "./GateForm";
import styles from "./Gate.module.css";

/**
 * Wrap a tool's page content in this. Visitors who've given their email (the tools cookie) see the
 * tool; everyone else sees the email form in its place, and the tool appears as soon as they submit.
 * The rest of the page around it still prerenders; only this part waits on the cookie.
 *
 *   <ToolGate id="local-seo-checker">
 *     <SeoChecker />
 *   </ToolGate>
 */
export function ToolGate({ id, children }: { id: string; children: ReactNode }) {
  const resource = allResources.find((r) => r.id === id && r.type === "tool");
  if (!resource) throw new Error(`ToolGate: no tool with id "${id}" in content/resources.ts`);

  return (
    <Suspense fallback={<div className={styles.inlineSkeleton} aria-hidden="true" />}>
      <Check resource={{ id: resource.id, type: resource.type, title: resource.title, href: resource.href }}>{children}</Check>
    </Suspense>
  );
}

async function Check({ resource, children }: { resource: Parameters<typeof GateForm>[0]["resource"]; children: ReactNode }) {
  if (await hasToolAccess()) return children;

  return (
    <section className={styles.inline} aria-labelledby={`${resource.id}-gate`}>
      <div className={styles.panel}>
        <span className={styles.rule} aria-hidden="true" />
        <p className={styles.for}>
          <TbLock aria-hidden="true" />
          {resource.title}
        </p>
        <GateForm resource={resource} variant="inline" headingId={`${resource.id}-gate`} />
      </div>
    </section>
  );
}
