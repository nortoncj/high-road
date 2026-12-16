/**
 * Moves seo.metaTitle and seo.metaDescription to seo.title and seo.description, the names every
 * other document type uses, on every document that still has the old names (drafts too).
 *
 *   npm run sanity:rename-seo              (dry run: lists what would change)
 *   npm run sanity:rename-seo -- --apply   (writes it)
 *
 * Safe to run twice. A title or description that's already filled in is kept, never overwritten.
 */
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2026-10-01", perspective: "raw" });
const apply = process.argv.includes("--apply");

type Doc = {
  _id: string;
  _type: string;
  name: string | null;
  seo: { title?: string; description?: string; metaTitle?: string; metaDescription?: string };
};

async function main() {
  const docs = await client.fetch<Doc[]>(
    `*[defined(seo.metaTitle) || defined(seo.metaDescription)]{ _id, _type, "name": coalesce(businessName, title, name), seo }`,
  );
  if (!docs.length) {
    console.log("Nothing to rename.");
    return;
  }

  const tx = client.transaction();
  for (const d of docs) {
    const set: Record<string, string> = {};
    if (d.seo.metaTitle && !d.seo.title) set["seo.title"] = d.seo.metaTitle;
    if (d.seo.metaDescription && !d.seo.description) set["seo.description"] = d.seo.metaDescription;
    console.log(`${d._type} ${d._id} (${d.name ?? "untitled"}): ${Object.keys(set).join(", ") || "already has both"}; removing old fields`);
    tx.patch(d._id, (p) => p.set(set).unset(["seo.metaTitle", "seo.metaDescription"]));
  }

  if (!apply) {
    console.log(`\nDry run: ${docs.length} documents. Run with --apply to write.`);
    return;
  }
  await tx.commit();
  console.log(`\nRenamed on ${docs.length} documents.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
