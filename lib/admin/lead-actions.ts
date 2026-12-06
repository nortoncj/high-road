"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "./auth";
import { createSupabase } from "./supabase";
import { FOUND_VIA_MAX, isLeadStatus, tables } from "./schema";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function updateLeadStatus(id: string, status: string): Promise<ActionResult> {
  await requireAdmin();
  if (!isLeadStatus(status)) return { ok: false, error: "Unknown status" };

  const L = tables.leads;
  const db = await createSupabase();
  const { error, count } = await db
    .from(L.table)
    .update({ [L.columns.status]: status }, { count: "exact" })
    .eq(L.columns.id, id);

  if (error) return { ok: false, error: error.message };
  // RLS doesn't error when it blocks an update, it just updates nothing. Say so instead of faking success.
  if (count === 0) return { ok: false, error: "Nothing was updated. Check the leads update policy in Supabase." };

  revalidatePath("/admin", "layout");
  return { ok: true };
}

const MIGRATION = "supabase/migrations/20261206000000_leads_found_via_delete.sql";
const missingColumn = (e: { code?: string; message: string }) =>
  e.code === "42703" || e.code === "PGRST204" || /found_via/.test(e.message);

/** "Found us via". An empty value clears it. */
export async function updateLeadFoundVia(id: string, value: string | null): Promise<ActionResult> {
  await requireAdmin();
  const v = value?.trim().replace(/\s+/g, " ") || null;
  if (v && v.length > FOUND_VIA_MAX) return { ok: false, error: `Keep it under ${FOUND_VIA_MAX} characters.` };

  const L = tables.leads;
  const db = await createSupabase();
  const { error, count } = await db
    .from(L.table)
    .update({ [L.foundVia]: v }, { count: "exact" })
    .eq(L.columns.id, id);

  if (error) return { ok: false, error: missingColumn(error) ? `Run ${MIGRATION} in Supabase first.` : error.message };
  if (count === 0) return { ok: false, error: "Nothing was updated. Check the leads update policy in Supabase." };

  revalidatePath("/admin", "layout");
  return { ok: true };
}

/**
 * Deletes a lead for good (spam, tests, duplicates). The migration's trigger clears its status
 * history, and a client made from it stays but stops linking back.
 */
export async function deleteLead(id: string): Promise<ActionResult> {
  await requireAdmin();
  const L = tables.leads;
  const db = await createSupabase();
  const { error, count } = await db.from(L.table).delete({ count: "exact" }).eq(L.columns.id, id);

  if (error) return { ok: false, error: error.message };
  // No delete policy yet means RLS quietly deletes nothing.
  if (count === 0) return { ok: false, error: `Nothing was deleted. Run ${MIGRATION} in Supabase first.` };

  revalidatePath("/admin", "layout");
  return { ok: true };
}
