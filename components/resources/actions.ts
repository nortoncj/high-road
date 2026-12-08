"use server";

import { cookies, headers } from "next/headers";
import { resourceFiles } from "@/content/resource-files";
import { allResources, isGated, resourceGate } from "@/content/resources";
import { allow } from "@/lib/rate-limit";
import { TOOLS_COOKIE, TOOLS_COOKIE_MAX_AGE, addResourceContact, saveResourceLead, sendResourceEmail } from "@/lib/resources";

export type GateState = {
  /** "sent": the file is on its way by email. "unlocked": the tools cookie is set. */
  done?: "sent" | "unlocked";
  error?: string;
  field?: "email" | "firstName";
  /** Echoed back so the form keeps what they typed. */
  values?: { email: string; firstName: string };
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/**
 * The email gate. Saves the visitor as a lead (and to the Brevo list, if set), then either emails the checklist/download
 * or sets the cookie that unlocks every tool. The resource is looked up by id on the server, so the
 * form can't ask for anything that isn't live.
 */
export async function requestResource(_prev: GateState, fd: FormData): Promise<GateState> {
  const values = { email: str(fd, "email").toLowerCase(), firstName: str(fd, "firstName") };
  const e = resourceGate.errors;

  // Honeypot: bots get a fake success and nothing is sent.
  if (str(fd, "company")) return { done: "sent", values };

  const resource = allResources.find((r) => r.id === str(fd, "resource"));
  if (!resource || resource.status !== "live" || !isGated(resource)) return { error: e.unavailable, values };

  if (!EMAIL_RE.test(values.email)) return { error: e.email, field: "email", values };
  if (values.email.length > 254) return { error: e.tooLong, field: "email", values };
  if (values.firstName.length > 80) return { error: e.tooLong, field: "firstName", values };

  const file = resource.type === "tool" ? undefined : resourceFiles[resource.id];
  if (resource.type !== "tool" && !file) {
    console.error(`[resources] "${resource.id}" is live but has no file in content/resource-files.ts`);
    return { error: e.unavailable, values };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (!allow(`resource:${ip}`, 10)) return { error: e.rateLimited, values };

  // Capturing the lead is the point of the gate, so nothing is handed over unless it landed somewhere.
  const [listed, saved] = await Promise.all([
    addResourceContact(values.email, values.firstName),
    saveResourceLead(values.email, values.firstName, resource),
  ]);
  if (!listed && !saved) return { error: e.server, values };

  if (resource.type === "tool") {
    (await cookies()).set(TOOLS_COOKIE, "1", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: TOOLS_COOKIE_MAX_AGE,
      path: "/",
    });
    return { done: "unlocked", values };
  }

  const sent = await sendResourceEmail({ to: values.email, firstName: values.firstName, resource, file: file! });
  if (!sent) return { error: e.server, values };
  return { done: "sent", values };
}
