// Prices for the service pages, read from content/pricing.ts so the two never drift apart.
// Rename an add-on there and the build fails here, instead of a service page showing an old price.

import { addOns, care, lowestMonthly, packages, usd, type Package } from "@/content/pricing";

function pkg(id: Package["id"]) {
  const p = packages.items.find((item) => item.id === id);
  if (!p) throw new Error(`content/services/prices.ts: no "${id}" package in content/pricing.ts`);
  return p;
}

// Packages are tiers, not fixed prices: each one is the most it costs, paid monthly over the first year.
const tier = (id: Package["id"]) => `Up to ${usd(pkg(id).monthly)}/mo`;

function addOn(name: string) {
  const a = addOns.items.find((item) => item.name === name);
  if (!a) throw new Error(`content/services/prices.ts: no add-on called "${name}" in content/pricing.ts`);
  return usd(a.price);
}

function carePlan(id: string) {
  const plan = care.plans.find((p) => p.id === id);
  if (!plan) throw new Error(`content/services/prices.ts: no "${id}" care plan in content/pricing.ts`);
  return `${usd(plan.price)}/mo`;
}

export const price = {
  /** The lowest a website gets. Lead with this, not a tier price. */
  from: `${usd(lowestMonthly)}/mo`,
  launch: tier("launch"),
  grow: tier("grow"),
  run: tier("run"),
  // The same tiers paid once, for the line under a price list.
  launchOnce: usd(pkg("launch").once),
  growOnce: usd(pkg("grow").once),
  runOnce: usd(pkg("run").once),
  extraPage: addOn("Extra page"),
  booking: addOn("Online booking setup"),
  googleProfile: addOn("Google Business Profile setup"),
  automation: addOn("Custom automation"),
  speedFix: addOn("Speed fix for an existing site"),
  email: addOn("Business email setup"),
  brand: addOn("Logo and brand design"),
  hosted: carePlan("hosted"),
  handled: carePlan("handled"),
  growth: carePlan("growth"),
};
