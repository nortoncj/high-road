// Copy and prices for /pricing. Every number on the page comes from here,
// so a price change is a one-line edit.

import { site } from "@/content/home";
import { serviceCare, serviceWebsites } from "@img/services";

export type Billing = "once" | "monthly";

export type Package = {
  id: "launch" | "grow" | "run";
  name: string;
  once: number;
  monthly: number;
  months: number;
  blurb: string;
  featured?: boolean;
  badge?: string;
  features: string[];
  cta: string;
};

export type CarePlan = { id: string; name: string; price: number; featured?: boolean; bestFor: string };
/** true = included, string = included with a limit, false/undefined = not included */
export type CareRow = {
  label: string;
  detail?: string;
  /** Picks the row's icon in components/pricing/CarePlans.tsx */
  icon: "hosting" | "security" | "edits" | "report" | "response";
  values: Record<string, boolean | string>;
};
export type ThirdPartyCost = {
  item: string;
  cost: string;
  who: string;
  /** true when every site needs it; drives the chip color */
  required?: boolean;
  note: string;
  icon: "domain" | "email" | "booking" | "hosting";
};

export type AddOn = {
  name: string;
  price: number;
  note?: string;
  /** Picks the icon in components/pricing/AddOns.tsx */
  icon: "page" | "booking" | "gbp" | "automation" | "copy" | "speed" | "email" | "logo";
};
export type Excluded = { text: string; icon: "photo" | "ads" | "store" | "tools" };
export type Faq = { q: string; a: string };

export const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const monthlyPrice = (once: number, multiplier: number, months = 12) =>
  Math.round((once * multiplier) / months);

/** What paying up front saves over a year of monthly payments. */
export const savings = (p: Package) => Math.round(p.monthly * p.months - p.once);

// Launch paid monthly is the lowest price there is. Copy across the site leads with it.
export const lowestMonthly = monthlyPrice(site.priceFloor, 1.192);

export const hero = {
  eyebrow: "Pricing",
  headline: "Three tiers. You only pay for what you need.",
  body: `Each price is the most a tier costs, not a fixed price. I quote your site before I start, so it can come in under the tier but never over it. Websites start as low as ${usd(lowestMonthly)} a month.`,
  cta: { label: "Book a free call", href: site.bookHref },
  reassurances: ["Pay monthly or up front", "You own your site", "No contracts on care plans"],
  /** Decorative background photo */
  image: serviceWebsites.src,
  /** The card beside the headline: each tier as a bar that stops at its ceiling */
  ceilings: {
    title: "How the tiers work",
    capLabel: "The most it can cost",
    note: "I quote your site before I start. It lands anywhere under the line, never over.",
  },
};

export const packages = {
  eyebrow: "Packages",
  heading: "Pick the one that fits where your business is now.",
  toggle: { monthly: "Pay monthly", once: "Pay up front" },
  /** Chip on the up-front toggle, followed by the biggest saving across the packages. */
  saveChip: "Save up to",
  upTo: "Up to",
  /** Short chips under each price */
  perks: { noMoneyDown: "No money down", careIncluded: "Care plan included", save: "Save", ownIt: "Yours from day one" },
  items: [
    {
      id: "launch",
      name: "Launch",
      once: site.priceFloor,
      monthly: lowestMonthly,
      months: 12,
      blurb: "Get a real site up, fast. For new businesses, or anyone who needs to look legit this month.",
      features: [
        "Up to 5 pages, built for phones first",
        "Click-to-call on every page",
        "Contact form that lands in your inbox",
        "You send the words, I tighten them",
        "2 rounds of revisions",
        "30 days of fixes after launch",
      ],
      cta: "Start with Launch",
    },
    {
      id: "grow",
      name: "Grow",
      once: site.priceFloor / 0.6,
      monthly: monthlyPrice(site.priceFloor / 0.6, 1.1952),
      months: 12,
      featured: true,
      badge: "Most popular",
      blurb: "The one most businesses need. For established businesses that want more calls and bookings.",
      features: [
        "Everything in Launch, up to 10 pages",
        "I write your copy",
        "Logo and brand design: logo, colors and fonts",
        "Booking or quote form, with email and text alerts the second a lead comes in",
        "Google Business Profile set up",
        "Local SEO for your service areas",
        "A launch report showing your speed and search setup",
        "3 rounds of revisions",
        "60 days of fixes after launch",
      ],
      cta: "Start with Grow",
    },
    {
      id: "run",
      name: "Run",
      once: site.priceFloor / 0.6 / 0.55555,
      monthly: monthlyPrice(site.priceFloor / 0.6 / 0.55555, 1.064),
      months: 12,
      blurb: "For businesses ready to track and automate every lead.",
      features: [
        "Everything in Grow, up to 15 pages",
        "Lead dashboard to see every call and form in one place",
        "2 custom automations for your workflow",
        "90-day check-in to tune what's working",
        "4 rounds of revisions",
        "90 days of fixes after launch",
      ],
      cta: "Start with Run",
    },
  ] satisfies Package[],
};



/** The most any package saves by paying up front. */
export const maxSavings = Math.max(...packages.items.map(savings));

/** Links each package CTA to the booking page with the package preselected. */
export const packageHref = (id: Package["id"], billing: Billing) =>
  `${site.bookHref}?package=${id}&billing=${billing}`;


export const payMonthly = {
  eyebrow: "Pay monthly",
  heading: "No money down.",
  body: "Rather not drop it all at once? Spread any package over your first year with no money down. The Handled care plan is included the whole time. After month 12 the payments stop, the site is 100% yours, and Handled continues at $79/month unless you switch plans or cancel.",
  columns: { pkg: "Package", monthly: "Pay monthly, up to", once: "Pay up front, up to" },
};

const careRows: CareRow[] = [
  {
    label: "Hosting, SSL, daily backups",
    icon: "hosting",
    detail: "Fast hosting, the padlock in the browser bar, and a copy of your site saved every day.",
    values: { hosted: true, handled: true, growth: true },
  },
  {
    label: "Updates and security monitoring",
    icon: "security",
    detail: "Software and plugin updates, plus checks for malware and downtime.",
    values: { hosted: false, handled: true, growth: true },
  },
  {
    label: "Small edits",
    icon: "edits",
    detail: "Text, photos, hours and price changes.",
    values: { hosted: false, handled: "30 min/month", growth: "Up to 2 hours/month" },
  },
  {
    label: "Monthly report of visits, calls and leads",
    icon: "report",
    detail: "What came in last month, in plain English.",
    values: { hosted: false, handled: false, growth: true },
  },
  {
    label: "Same-day response",
    icon: "response",
    detail: "A reply the same business day.",
    values: { hosted: false, handled: false, growth: true },
  },
];

export const care = {
  eyebrow: "Care plans",
  heading: "Keep your site online, updated and backed up.",
  body: "A care plan is the monthly cost of me looking after your site. Hosted is the minimum to stay on my hosting. Rather not have one? I'll move your site to a hosting account you own.",
  plans: [
    { id: "hosted", name: "Hosted", price: 49, bestFor: "Online and backed up. For sites that rarely change." },
    { id: "handled", name: "Handled", price: 79, featured: true, bestFor: "Kept updated, with small edits each month. Right for most businesses." },
    { id: "growth", name: "Growth", price: 149, bestFor: "For businesses pushing for more leads, with a monthly report and more edit time." },
  ] satisfies CarePlan[],
  rows: careRows,
  image: { src: serviceCare.src, alt: "Business owner checking her website at the kitchen table" },
  includedNote: "Included with pay monthly",
  fine: "Cancel any time. If you leave, I'll hand over your files or move the site wherever you want.",
};

const plan = (id: string) => care.plans.find((c) => c.id === id)!;
const pkgById = (id: Package["id"]) => packages.items.find((p) => p.id === id)!;

/** Every cost after launch: what you pay me, when, and what you pay other companies. */
export const ongoing = {
  eyebrow: "Ongoing costs",
  heading: "What you'll pay after the site is built.",
  body: "No surprise renewals. Here's every cost that comes after launch, who it goes to and when.",
  paths: [
    {
      id: "monthly" as Billing,
      title: "If you pay monthly",
      steps: [
        {
          when: "Months 1 to 12",
          price: "package" as const,
          text: `Your package payment, nothing else. ${plan("handled").name} care is included.`,
        },
        {
          when: "Month 13 on",
          price: `${usd(plan("handled").price)}/mo`,
          text: `The site is paid off and yours. ${plan("handled").name} care continues unless you switch plans or cancel.`,
        },
      ],
    },
    {
      id: "once" as Billing,
      title: "If you pay up front",
      steps: [
        {
          when: "Before launch",
          price: "package" as const,
          text: "One payment for the site, split in two: half to start, half at launch. Run is split in three.",
        },
        {
          when: "After launch",
          price: `From ${usd(plan("hosted").price)}/mo`,
          text: `The care plan you pick. Or skip it and I'll move the site to a hosting account you own.`,
        },
      ],
    },
  ],
  /** Labels for the month-by-month bar in each card */
  timeline: {
    site: "Paying for your site",
    care: "Care plan",
    optional: "Optional",
    yearOne: "Year 1",
    after: "Year 2 on",
    launch: "Launch",
    afterLaunch: "Every month after",
  },
  example: {
    title: `Example: ${pkgById("grow").name}, paid monthly`,
    stats: [
      { value: usd(pkgById("grow").monthly * 12), label: "Most you'll pay in year one, care included" },
      { value: `${usd(plan("handled").price * 12)}/yr`, label: `${plan("handled").name} care from year two, if you keep it` },
      { value: "$10–$20/yr", label: "Your domain, paid to your registrar" },
    ],
  },
  thirdParty: {
    heading: "Paid to other companies, not me",
    body: "Typical prices. You pay these directly, so every account is in your name.",
    columns: { item: "What", cost: "Typical cost", who: "Who needs it" },
    items: [
      {
        item: "Domain name",
        icon: "domain",
        required: true,
        cost: "About $10–$20 a year",
        who: "Everyone",
        note: "Your web address, paid to a domain registrar.",
      },
      {
        item: "Business email",
        icon: "email",
        cost: "About $6–$8 per inbox a month",
        who: "Optional",
        note: "An address like you@yourbusiness.com, through Google Workspace or Microsoft 365.",
      },
      {
        item: "Booking or scheduling app",
        icon: "booking",
        cost: "Free to about $30 a month",
        who: "Only if you book online",
        note: "Many have a free plan that's plenty for a small business.",
      },
      {
        item: "Hosting without a care plan",
        icon: "hosting",
        cost: "About $5–$30 a month",
        who: "Only if you host it yourself",
        note: "Paid to the hosting company. I'll move the site over for you.",
      },
    ] satisfies ThirdPartyCost[],
  },
};

export const meta = {
  title: "Pricing",
  description: `Tiered website pricing for local businesses, from ${usd(lowestMonthly)}/month for the first year with no money down. Or pay once up front: Launch up to ${usd(packages.items[0].once)}, Grow up to ${usd(packages.items[1].once)}, Run up to ${usd(packages.items[2].once)}. Optional care plans from ${usd(care.plans[0].price)}/month.`,
  path: "/pricing",
};

export const addOns = {
  eyebrow: "Add-ons",
  heading: "Need one more thing?",
  body: "Add it to any package.",
  items: [
    { name: "Logo and brand design", price: 60, note: "Included in Grow and Run", icon: "logo" },
    { name: "Extra page", price: 200, icon: "page" },
    { name: "Online booking setup", price: 300, icon: "booking" },
    { name: "Google Business Profile setup", price: 350, note: "Launch only", icon: "gbp" },
    { name: "Custom automation", price: 400, icon: "automation" },
    { name: "Full copywriting", price: 500, note: "Launch only", icon: "copy" },
    { name: "Speed fix for an existing site", price: 500, icon: "speed" },
    { name: "Business email setup", price: 600, icon: "email" },
  ] satisfies AddOn[],
  budget: {
    heading: "Working with a smaller budget?",
    body: "Tell me what you've got and I'll tell you exactly what it buys. No pressure to upgrade, and no pretending it buys more than it does.",
    cta: { label: "Tell me your budget", href: `${site.bookHref}?topic=budget` },
  },
};

export const notIncluded = {
  eyebrow: "What's not included",
  heading: "So nothing surprises you later.",
  items: [
    { text: "Photography (I can recommend someone)", icon: "photo" },
    { text: "Paid ads management", icon: "ads" },
    { text: "Online stores with lots of products", icon: "store" },
    {
      text: "Domain registration and third-party tools (booking software, email inboxes, etc.). You pay those directly, so you own the accounts.",
      icon: "tools",
    },
  ] satisfies Excluded[],
};

export const faq = {
  eyebrow: "Pricing questions",
  heading: "Straight answers about money.",
  /** Card under the heading, with your photo */
  ask: {
    heading: "Still have a question?",
    body: "Ask me on a free 15 minute call. You'll get a straight answer from me, not a sales team.",
    cta: { label: "Book a free call", href: site.bookHref },
  },
  items: [
    {
      q: "Why do your prices say \"up to\"?",
      a: `Because not every site needs everything in a tier. Each price is the most that tier costs. After our call I quote what your site actually needs, so it can come in lower, and it never goes over. Websites start as low as ${usd(lowestMonthly)} a month.`,
    },
    {
      q: "Why don't you just charge $500 like the template guys?",
      a: "Because a $500 site is a template with your logo on it. You're paying for a site that's built to bring in leads, with copy that sells, alerts so you never miss one, and tracking so you know it's working.",
    },
    {
      q: "How do payments work?",
      a: "Pay monthly and there's no money down, just the monthly payment for your first year. Pay up front and it's a one-time cost: half to get on the schedule, half at launch. Run up front is split into three payments: 40% to start, 30% at the design approval and 30% at launch.",
    },
    {
      q: "What will I pay after the first year?",
      a: `On pay monthly, the package payments stop after month 12 and the site is yours. ${plan("handled").name} care continues at ${usd(plan("handled").price)}/month unless you switch plans or cancel. On pay up front, the only ongoing cost to me is the care plan you pick, from ${usd(plan("hosted").price)}/month. Either way, you also pay for your domain (about $10–$20 a year) and any tools you choose, directly to those companies.`,
    },
    {
      q: "Do I have to keep a care plan?",
      a: `No. ${plan("hosted").name} (${usd(plan("hosted").price)}/month) is the minimum to stay on my hosting. If you'd rather not have one, I'll move your site to a hosting account you own and hand over everything.`,
    },
    {
      q: "What if I go over on revisions?",
      a: "Extra rounds are $85/hour, and I'll always tell you before we cross that line.",
    },
    {
      q: "What happens if I cancel pay monthly early?",
      a: "The remaining balance is due, or the site comes down. It's all in the agreement before we start, in plain English.",
    },
    {
      q: "Do I own the website?",
      a: "Yes. Your domain, your content and your photos are yours. On pay monthly, the site is fully yours once the first year is done.",
    },
    {
      q: "Do you design logos?",
      a: `Yes. Logo and brand design is included in Grow and Run: your logo in every version you need, brand colors and fonts, laid out on your cards, truck, signs and shirts. On Launch, or on its own without a website, it's ${usd(addOns.items.find((a) => a.icon === "logo")!.price)}.`,
    },
    {
      q: "Can I upgrade later?",
      a: "Yes. Start with Launch and move up to Grow or Run any time. You only pay the difference.",
    },
    {
      q: "How long does it take?",
      a: "About 2 weeks for Launch, 3 to 4 weeks for Grow and 5 to 6 weeks for Run, as long as you send photos and approvals on time.",
    },
  ] satisfies Faq[],
};

export const cta = {
  eyebrow: "Free 15 minute call",
  heading: "Not sure which one you need?",
  body: "Book a free 15 minute call. I'll look at what you have now, ask what you need it to do, and tell you which package fits. Sometimes the answer is the cheapest one.",
  primaryCta: { label: "Book a free call", href: site.bookHref },
};
