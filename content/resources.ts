// Copy and the resource list for /resources. Edit words and add resources here, not in the components.
//
// Every resource sits behind an email gate unless it says `gated: false`:
//   - Checklists and downloads are EMAILED. Put each one's link in content/resource-files.ts
//     (kept separate so the links never reach the browser), then set `status: "live"`.
//   - Tools open on the site. Give the tool an `href`, wrap its page in <ToolGate> (see
//     components/resources/ToolGate.tsx), then set `status: "live"`. One email unlocks every tool.
// Until a resource is live it shows as "Coming soon" and can't be requested.

import { site } from "@/content/home";

export type ResourceType = "tool" | "checklist" | "download";
export type ResourceGoal = "found" | "call" | "track";

export type Resource = {
  id: string;
  type: ResourceType;
  /** Which of the three jobs it helps with. Shown as a tag on the card. */
  goal: ResourceGoal;
  title: string;
  body: string;
  /** Short facts under the body, e.g. "PDF" or "5 min". */
  meta: string[];
  status: "live" | "soon";
  /** Tools (and ungated resources): the page it lives on. Checklists and downloads use resource-files.ts instead. */
  href?: string;
  /** false = no email needed, the card links straight to `href`. Defaults to true. */
  gated?: boolean;
  /** The stat in the delivery email, picked to match this resource. Falls back to resourceEmail.defaultFact. */
  emailFact?: EmailFact;
};

/** A real, sourced number. Only use stats you can point to. `url` is the source, for your records. */
export type EmailFact = { stat: string; source: string; url?: string };

export const isGated = (r: Pick<Resource, "gated">) => r.gated !== false;

export const resourcesMeta = {
  title: "Free tools and checklists for local businesses",
  description:
    "Free tools, checklists and templates for service businesses: check your local SEO, fix your Google Business Profile and get more calls from your website.",
  path: "/resources",
};

export const resourcesHero = {
  eyebrow: "Free resources",
  headline: "Free tools to get more calls from your website",
  body: "The same checks I run on client sites, turned into tools, checklists and templates you can use yourself. Plain English, no marketing degree required.",
  cta: "Browse the toolkit",
};

/** The flagship tool, shown big above the library. Its gate and launch work like any other tool. */
export const featuredTool = {
  resource: {
    id: "local-seo-checker",
    type: "tool",
    goal: "found",
    title: "Local SEO checker",
    body: "Enter your website and see how you show up when someone nearby searches for what you do.",
    meta: ["Free tool"],
    status: "soon",
    href: "/resources/local-seo-checker",
  } satisfies Resource as Resource,
  eyebrow: "Featured tool",
  body: "Enter your website and see how you show up when someone nearby searches for what you do. You get a short, plain English list of what's working and what to fix first.",
  checksLabel: "What it checks",
  checks: [
    "Your Google Business Profile, from photos to categories",
    "Whether each service and town has its own page",
    "Page titles and descriptions Google shows in results",
    "Phone speed and click-to-call on every page",
    "Reviews, and how you compare to the shop down the street",
  ],
  liveCta: "Check my site, free",
  liveNote: "Free with your email. Opens right away.",
  soonLabel: "Launching soon",
  soonCta: { label: "Want me to run it for you now?", href: "/book#message" },
  sample: {
    label: "Sample report",
    site: "yourbusiness.com",
    scoreLabel: "Local score",
    score: 64,
    rows: [
      { label: "Google Business Profile", status: "good" },
      { label: "Service pages", status: "warn" },
      { label: "Town pages", status: "bad" },
      { label: "Click-to-call", status: "good" },
      { label: "Mobile speed", status: "warn" },
    ] as const,
    statusText: { good: "Looks good", warn: "Needs work", bad: "Missing" },
  },
};

export const resourceLibrary = {
  eyebrow: "The toolkit",
  heading: "Tools, checklists and downloads",
  steps: [
    "Pick a resource",
    "Enter your email",
    "Tools open right away. Checklists and downloads land in your inbox.",
  ],
  filterLabel: "Filter resources",
  all: "All",
  types: {
    tool: "Free tools",
    checklist: "Checklists",
    download: "Downloads",
  } satisfies Record<ResourceType, string>,
  /** Singular, for the badge on each card. */
  typeBadge: {
    tool: "Tool",
    checklist: "Checklist",
    download: "Download",
  } satisfies Record<ResourceType, string>,
  goals: {
    found: "Get found",
    call: "Get the call",
    track: "Know what's working",
  } satisfies Record<ResourceGoal, string>,
  /** The card's action. Gated ones open the email form. */
  open: {
    tool: "Unlock the tool",
    checklist: "Email me the checklist",
    download: "Email me the download",
  } satisfies Record<ResourceType, string>,
  /** Ungated cards, and tools once this browser has unlocked them. */
  openDirect: {
    tool: "Open the tool",
    checklist: "Open the checklist",
    download: "Open the download",
  } satisfies Record<ResourceType, string>,
  soon: "Coming soon",
  showing: (shown: number, total: number) =>
    `Showing ${shown} of ${total} resources`,
};

export const resources: Resource[] = [
  {
    id: "shared-lead-calculator",
    type: "tool",
    goal: "track",
    title: "Shared lead cost calculator",
    body: "Plug in what you pay for leads from Angi, Thumbtack and the like, and see what it adds up to in a year.",
    meta: ["Calculator", "1 min"],
    status: "live",
    href: "/#lead-math",
    // It's already free on the homepage, so there's nothing to gate.
    gated: false,
  },
  {
    id: "missed-call-calculator",
    type: "tool",
    goal: "call",
    title: "Missed call cost calculator",
    body: "How many calls go to voicemail each week, and what's the average job worth? See what slips away every month.",
    meta: ["Calculator", "2 min"],
    status: "live",
    href: "/resources/missed-call-calculator",
  },
  {
    id: "gbp-checklist",
    type: "checklist",
    goal: "found",
    title: "Google Business Profile checklist",
    body: "Every field, photo and setting that helps you show up in the map pack, in the order that matters most.",
    meta: ["PDF", "20 min"],
    emailFact: {
      stat: "Businesses with a complete Google Business Profile are 2.7x more likely to be seen as reputable.",
      source: "Google",
      url: "https://www.google.com/business/",
    },
    status: "live",
  },
  {
    id: "website-health-check",
    type: "checklist",
    goal: "call",
    title: "15 minute website check-up",
    body: "Test your phone buttons, forms and contact info on your own phone. The things that quietly break and cost you calls.",
    meta: ["PDF", "15 min"],
    emailFact: {
      stat: "53% of mobile visitors leave if a page takes longer than 3 seconds to load.",
      source: "Google research, 2016",
      url: "https://www.thinkwithgoogle.com/marketing-strategies/app-and-mobile/mobile-page-speed-new-industry-benchmarks/",
    },
    status: "soon",
  },
  {
    id: "launch-checklist",
    type: "checklist",
    goal: "track",
    title: "New website launch checklist",
    body: "Redirects, tracking, forms and Google settings to check before and after a new site goes live, so you don't lose rankings.",
    meta: ["PDF", "30 min"],
    emailFact: {
      stat: "As page load time goes from 1 second to 3 seconds, the chance a visitor leaves goes up 32%.",
      source: "Google/SOASTA research, 2017",
      url: "https://www.thinkwithgoogle.com/marketing-strategies/app-and-mobile/page-load-time-statistics/",
    },
    status: "soon",
  },
  {
    id: "review-templates",
    type: "download",
    goal: "found",
    title: "Review request text templates",
    body: "Short, friendly texts and emails that get happy customers to leave a Google review, with the right time to send each one.",
    meta: ["Copy and paste", "Text and email"],
    emailFact: {
      stat: "98% of consumers read online reviews for local businesses.",
      source: "BrightLocal Local Consumer Review Survey, 2023",
      url: "https://www.brightlocal.com/research/local-consumer-review-survey-2023/",
    },
    status: "soon",
  },
  {
    id: "service-page-template",
    type: "download",
    goal: "found",
    title: "Service page outline",
    body: "The section-by-section layout I use for service pages that rank and get calls. Fill in the blanks for each thing you sell.",
    meta: ["Google Doc"],
    emailFact: {
      stat: "76% of people who search on their phone for something nearby visit a related business within a day.",
      source: "Google, 2016",
      url: "https://www.thinkwithgoogle.com/marketing-strategies/app-and-mobile/mobile-search-trends-consumers-to-stores/",
    },
    status: "soon",
  },
  {
    id: "lead-tracker",
    type: "download",
    goal: "track",
    title: "Lead tracking spreadsheet",
    body: "Log every call and form, where it came from and whether it turned into a job. See which marketing actually pays.",
    meta: ["Google Sheet"],
    emailFact: {
      stat: "Businesses that contact a lead within an hour are nearly 7x more likely to qualify it.",
      source: "Harvard Business Review, 2011",
      url: "https://hbr.org/2011/03/the-short-life-of-online-sales-leads",
    },
    status: "live",
  },
];

/** Every resource, the featured tool included. The server looks requests up here, never trusting the form. */
export const allResources: Resource[] = [featuredTool.resource, ...resources];

/** Where a link to a resource should go: the tool's own page, or its card on /resources. */
export const resourceLink = (r: Resource) =>
  r.href ?? `${resourcesMeta.path}#${r.id}`;

/** The "Free resources" column in the site footer. Lists live resources only, featured tool first. */
export const resourcesFooter = {
  title: "Free resources",
  /** Most to list before "all" takes over. */
  max: 5,
  all: { label: "Browse all free resources", href: resourcesMeta.path },
};

/** The email form, in the pop-up on /resources and in place of a tool on its own page. */
export const resourceGate = {
  heading: {
    tool: "Unlock this free tool",
    checklist: "Where should I send it?",
    download: "Where should I send it?",
  } satisfies Record<ResourceType, string>,
  body: {
    tool: "Enter your email and it opens right away. One email unlocks every tool in the toolkit.",
    checklist:
      "Enter your email and the checklist will be in your inbox in a minute.",
    download:
      "Enter your email and the download will be in your inbox in a minute.",
  } satisfies Record<ResourceType, string>,
  firstName: { label: "First name", optional: "optional", placeholder: "Dana" },
  email: { label: "Email", placeholder: "you@yourbusiness.com" },
  submit: {
    tool: "Unlock the tool",
    checklist: "Email me the checklist",
    download: "Email it to me",
  } satisfies Record<ResourceType, string>,
  sending: "Sending...",
  opening: "Opening...",
  consent:
    "I'll also email you occasional news and offers. Unsubscribe any time. I won't sell or share your email.",
  privacy: { label: "Privacy policy", href: "/privacy" },
  close: "Close",
  sent: {
    heading: "Check your inbox",
    body: (email: string) =>
      `I sent it to ${email}. If it's not there in a couple of minutes, check your spam or Promotions folder.`,
    done: "Got it",
  },
  errors: {
    email: "That email doesn't look right.",
    tooLong: "That's a bit long. Can you trim it down?",
    unavailable: "That one isn't ready yet. Check back soon.",
    rateLimited:
      "Looks like you've asked for a few already. Give it a few minutes.",
    server: "Something went wrong on my end. Please try again in a minute.",
  },
};

/**
 * The email that delivers a checklist or download (layout: lib/resource-email.ts).
 * Sent from RESOURCE_EMAIL_FROM (or LEAD_ALERT_FROM). Every promise here is one you have to keep.
 */
export const resourceEmail = {
  senderName: "Chris at WebTech Ninjas",
  subject: (title: string) => `Your ${title} is here`,
  preheader: "Your download is inside, plus a free check of your website.",
  eyebrow: "Your download",
  headline: (title: string) => `Here's your ${title}.`,
  greeting: (firstName?: string) =>
    firstName ? `Hi ${firstName},` : "Hi there,",
  intro: "Thanks for grabbing it. Your copy is one click away.",
  button: {
    checklist: "Download it now",
    download: "Download it now",
  } satisfies Record<Exclude<ResourceType, "tool">, string>,
  tip: {
    checklist:
      "Quick tip: read it with your own website open in another tab. You'll spot the fixes faster.",
    download:
      "Quick tip: save a copy to your computer first, then fill it in as you go.",
  } satisfies Record<Exclude<ResourceType, "tool">, string>,
  /** Used when a resource has no emailFact of its own. */
  defaultFact: {
    stat: "53% of mobile visitors leave if a page takes longer than 3 seconds to load.",
    source: "Google research, 2016",
  } satisfies EmailFact,

  audit: {
    heading: "Want us to check your site for you?",
    lead: "Send us your web address and we'll look at the 3 things that cost small businesses the most leads:",
    items: [
      {
        icon: "icon-website.png",
        title: "Speed and mobile",
        body: "How fast your site loads on a phone, and where visitors give up.",
      },
      {
        icon: "icon-search.png",
        title: "Google visibility",
        body: "Whether you show up on Google Maps and in local searches for what you do.",
      },
      {
        icon: "icon-automation.png",
        title: "Follow-up",
        body: "What happens after someone fills out your form, and how fast they hear back.",
      },
    ],
    outro:
      "You get a short video walkthrough with your top 3 fixes. Free, and no sales call required.",
    bandEyebrow: "Free site audit",
    bandHeading: "Find out what your site is costing you.",
    bandBody:
      "Reply to this email with your website, or hit the button. Your audit lands in your inbox within 3 business days.",
    bandNote: "Takes 30 seconds to request.",
    // No /audit page yet: the /book message form asks for their website.
    cta: { label: "Get my free site audit", href: "/book#message" },
  },

  signoff: "Talk soon,",
  signature: "Chris Norton Jr.",
  signatureLine: "WebTech Ninjas · Websites, SEO and automation",
  tagline: "Websites · SEO · Automation",
  /** Footer links. Add Instagram or LinkedIn once you have them: { label: "Instagram", href: "https://www.instagram.com/..." }. */
  social: [{ label: "Website", href: "/" }] as {
    label: string;
    href: string;
  }[],
  footer:
    "You're getting this because you downloaded a free resource from WebTech Ninjas.",
  unsubscribe: "Unsubscribe",
  /** CAN-SPAM: promotional email must show a real postal address. A PO box or virtual mailbox is fine. */
  mailingAddress: "5146 Kernwood CT, Palm Harbor, FL 34685", // TODO: your PO box or virtual mailbox
};

export const resourcesCta = {
  eyebrow: "Rather have me do it?",
  heading: "I'll run every check on your site for you",
  body: "Free 15 minute call. I'll look at your site and Google listing the way your customers do and tell you what to fix first, whether you hire me or not.",
  primaryCta: { label: "Book a free call", href: site.bookHref },
  secondaryCta: { label: "See pricing", href: "/pricing" },
};
