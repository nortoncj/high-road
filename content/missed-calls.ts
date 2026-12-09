// Copy and numbers for /resources/missed-call-calculator. Edit words here, not in the components.

import { site } from "@/content/home";
import { serviceHref } from "@/content/services";

export const missedCallsMeta = {
  id: "missed-call-calculator",
  title: "Missed call cost calculator",
  description:
    "Free calculator for service businesses: enter how many calls go to voicemail and what a job is worth, and see what missed calls cost you every month and year.",
  path: "/resources/missed-call-calculator",
};

export const missedCallsHero = {
  eyebrow: "Free tool",
  headline: "What are missed calls costing you?",
  body: "Every call that goes to voicemail is a job someone else might book. Put in your own numbers and see what slips away each month.",
  crumbs: [
    { label: "Home", href: "/" },
    { label: "Free resources", href: "/resources" },
    { label: "Missed call calculator" },
  ],
};

export const missedCallsCalc = {
  eyebrow: "Your numbers",
  heading: "Slide each one to match your week",
  body: "Not sure? Check your phone's recent calls for a normal week. Guesses are fine. Nothing you enter leaves this page.",

  sliders: {
    missed: {
      label: "Calls that go to voicemail each week",
      min: 0,
      max: 40,
      step: 1,
      initial: 8,
      unit: "count",
    },
    gone: {
      label: "Of those, how many call someone else",
      min: 0,
      max: 100,
      step: 5,
      initial: 75,
      unit: "percent",
    },
    close: {
      label: "Calls you'd usually turn into a job",
      min: 0,
      max: 100,
      step: 5,
      initial: 40,
      unit: "percent",
    },
    job: {
      label: "Average job value",
      min: 50,
      max: 10000,
      step: 50,
      initial: 450,
      unit: "money",
    },
  },

  resultLabel: "Slipping away every month",
  resultNote: (jobs: string, yearly: string) => `That's about ${jobs} a month, and ${yearly} a year.`,
  resultNone: "No missed calls, no lost jobs. Nice work.",

  breakdownLabel: "How it adds up",
  breakdown: {
    missed: "Missed calls a month",
    gone: "Call the next company",
    jobs: "Would have booked",
    value: "Each one worth",
  },

  footnote:
    "An estimate from your own numbers, not a promise. It doesn't count repeat work or referrals, so the real cost is often higher.",
  cta: { label: "Show me how to catch those calls", href: site.bookHref },
};

export const missedCallsFixes = {
  eyebrow: "What to do about it",
  heading: "Three ways to stop losing those jobs",
  items: [
    {
      title: "Text back every missed call",
      body: "An automatic text the moment a call goes unanswered: \"Sorry I missed you, I'm on a job. What do you need?\" Plenty of people would rather text than call the next company.",
    },
    {
      title: "Let them reach you without a call",
      body: "A short quote form or booking link on your site catches the people who won't leave a voicemail, at 9pm or while you're up on a roof.",
    },
    {
      title: "Get alerts you'll actually see",
      body: "New leads land on your phone right away, with their name and what they need, so you call back while they're still deciding.",
    },
  ],
  link: { label: "How I set this up for you", href: serviceHref("lead-management-automation") },
};

export const missedCallsCta = {
  eyebrow: "Rather have me fix it?",
  heading: "Stop paying for calls you never answer",
  body: "Free 15 minute call. I'll look at how customers reach you today and show you where the calls are slipping through, whether you hire me or not.",
  primaryCta: { label: "Book a free call", href: site.bookHref },
  secondaryCta: { label: "More free tools", href: "/resources" },
};
