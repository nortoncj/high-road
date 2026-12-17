/**
 * Fills in "Map pin" on service areas that don't have one yet, so each dot on the /service-areas map
 * sits on its town instead of the middle of the state. Drafts too.
 *
 *   npm run sanity:map-pins              (dry run: lists what would change)
 *   npm run sanity:map-pins -- --apply   (writes it)
 *
 * Safe to run twice. A pin that's already filled in is kept, never overwritten. A new town that isn't
 * listed below is skipped: paste its pin in the Studio (Card tab).
 */
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2026-10-01", perspective: "raw" });
const apply = process.argv.includes("--apply");

/** "Name, ST" → city center, as Google Maps copies it. */
const PINS: Record<string, string> = {
  "Brandon, FL": "27.9378, -82.2859",
  "Clearwater, FL": "27.9659, -82.8001",
  "Largo, FL": "27.9095, -82.7873",
  "Miami, FL": "25.7617, -80.1918",
  "Ocala, FL": "29.1872, -82.1401",
  "Orlando, FL": "28.5383, -81.3792",
  // Pasco County: Land O' Lakes, near the middle of the county
  "Pasco, FL": "28.2189, -82.4576",
  "St. Petersburg, FL": "27.7676, -82.6403",
  "Tampa, FL": "27.9506, -82.4572",
  "West Palm Beach, FL": "26.7153, -80.0534",
  "Boise, ID": "43.6150, -116.2023",
  "Indianapolis, IN": "39.7684, -86.1581",
  "Westminster, MD": "39.5754, -76.9958",
  "Columbia, SC": "34.0007, -81.0348",
  "Memphis, TN": "35.1495, -90.0490",
  "Houston, TX": "29.7604, -95.3698",
  "Sugarland, TX": "29.6197, -95.6349",
  "Sugar Land, TX": "29.6197, -95.6349",
};

type Area = { _id: string; name: string | null; state: string | null };

async function main() {
  const areas = await client.fetch<Area[]>(`*[_type == "location" && !defined(mapPin)]{ _id, name, state } | order(name asc)`);
  if (!areas.length) {
    console.log("Every area already has a pin.");
    return;
  }

  const tx = client.transaction();
  let count = 0;
  for (const a of areas) {
    const key = `${a.name?.trim()}, ${a.state?.trim().toUpperCase()}`;
    const pin = PINS[key];
    if (!pin) {
      console.log(`skip  ${a._id} (${key}): not in the list, add it in the Studio`);
      continue;
    }
    console.log(`pin   ${a._id} (${key}): ${pin}`);
    tx.patch(a._id, (p) => p.set({ mapPin: pin }));
    count++;
  }

  if (!count) return;
  if (!apply) {
    console.log(`\nDry run: ${count} areas. Run with --apply to write.`);
    return;
  }
  await tx.commit();
  console.log(`\nPinned ${count} areas.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
