// Copy for /services/logo-and-brand-design. Edit words here, not in components.
// The overview card on /services reads label, title, summary, highlights, price and image.

import { serviceBrand } from "@img/services";
import { price } from "./prices";
import type { Service } from "./types";

export const logoAndBrandDesign: Service = {
  slug: "logo-and-brand-design",
  label: "Logos and branding",
  icon: "brand",
  title: "A logo customers remember",
  keyword: "Logo design for small business",
  summary:
    "A logo, colors and fonts that look sharp on your truck, your shirts and your website, so people remember the name when they need you.",
  highlights: ["Works big, small and in one color", "Colors and fonts that match", "Ready for your truck, cards and signs"],
  price: `${price.brand}, or included in Grow`,
  image: {
    // TODO: stand-in. Swap public/assets/img/services/brand.webp for a real photo (see scripts/images/services-plan.json) and fix this alt.
    src: serviceBrand,
    alt: "Butcher Block Group's website, with the logo I designed in the top corner",
  },
  meta: {
    title: "Logo and Brand Design for Small Businesses in Tampa Bay",
    description: `Logo design for small businesses in Tampa Bay: a logo in every version you need, brand colors and fonts, laid out on your truck, cards and signs. ${price.brand}, or included with Grow and Run.`,
  },
  hero: {
    eyebrow: "Logo and brand design for Tampa Bay businesses",
    headline: "Logo design for small businesses that customers remember",
    intro:
      "Your logo goes on your truck, your shirts, your yard signs and your website. I design one that looks sharp in all of those places, with colors and fonts to match, so people remember your name when they need you.",
    badge: "Included in Grow and Run",
    reassurances: ["Free 15 minute call", "You approve the final design", "You own every file"],
  },
  pains: {
    heading: "Most small business logos cause the same three headaches.",
    items: [
      "My logo was made in five minutes on a free app, and it looks like it.",
      "It looks fine on my business card, but on the truck nobody can read it from the road.",
      "My website, my shirts and my Facebook page all use different colors. Nothing matches.",
    ],
  },
  features: {
    heading: "What goes into your logo and brand",
    items: [
      {
        title: "A logo that works everywhere",
        body: "A logo has to read on the side of a truck and on a phone screen the size of a stamp. You get one design in every version you'll need.",
        points: [
          "A main logo, plus stacked and wide versions",
          "An icon version for social media and your browser tab",
          "One-color versions for shirts, hats and stamps",
          "Files for print and for the web",
        ],
        visual: { mockup: "logoSet" },
      },
      {
        title: "Colors and fonts that match",
        body: "Use the same colors and fonts every time, and people start to recognize you before they read your name.",
        points: [
          "A small set of brand colors, with the exact codes your printer and web person need",
          "A font pairing for headings and body text",
          "Colors checked so text stays easy to read",
        ],
        visual: { mockup: "palette" },
      },
      {
        title: "On your truck, cards, signs and shirts",
        body: "A logo only works if people see it. I lay it out on the things your customers actually see, then hand you files your printer can use as is.",
        points: [
          "Business cards",
          "Truck or van lettering and wraps",
          "Yard signs",
          "Shirts and hats",
          "Social media profile and cover images",
        ],
        visual: { mockup: "applied" },
        link: { label: "Put it on a website too", href: "/services/small-business-website-design" },
      },
    ],
    note: "Printing, wraps and embroidery are paid to your printer or sign shop, not me. I send them print-ready files.",
  },
  work: {
    heading: "Brands I've designed for local businesses.",
    // Names as they appear in recentWork in content/home.ts.
    projects: ["Casa de la Paz", "Butcher Block Guy", "John R Clark & Co"],
    more: {
      heading: "Also designed for",
      names: [
        "Point North Contracting",
        "F&M Shed Movers",
        "Uncontained Dreams",
        "Bauhof Legal",
        "Optimal Digital Transformation Group",
        "Lachelle's Travels and Adventures",
      ],
    },
  },
  tools: {
    items: [
      {
        icon: "vector",
        name: "Vector files (SVG, PDF, EPS)",
        what: "Your logo drawn with lines instead of pixels, so it stays sharp from a business card to a billboard. Sign shops ask for these first.",
      },
      {
        icon: "image",
        name: "PNG and JPG files",
        what: "Ready-to-use pictures of your logo, with clear backgrounds, for your website, emails and invoices.",
      },
      {
        icon: "palette",
        name: "Color codes",
        what: "Every brand color as HEX for the web, RGB for screens and CMYK for print, so it looks the same everywhere.",
      },
      {
        icon: "type",
        name: "Fonts",
        what: "Fonts you're allowed to use for your business, and where to get them, so your flyers match your website.",
      },
      {
        icon: "print",
        name: "Print-ready files",
        what: "Set up the way printers, sign shops and embroiderers ask for them, so your order doesn't stall on a file problem.",
      },
      {
        icon: "mobile",
        name: "Social media sizes",
        what: "Profile pictures and cover images cut to the right size for Facebook, Instagram and Google.",
      },
    ],
  },
  pricing: {
    heading: "One flat price, or included with your website.",
    body: `On its own, logo and brand design is ${price.brand}. It's included in the Grow and Run website packages at no extra cost. Either way, you approve the design before it's final, and every file is yours.`,
    lines: [
      { label: "On its own", price: price.brand, note: "Logo in every version, colors and fonts, laid out on your cards, truck, signs, shirts and social media" },
      { label: "With Launch", price: `+ ${price.brand}`, note: "Add it to the Launch website package" },
      { label: "With Grow or Run", price: "Included", note: "Part of the package, no extra cost" },
    ],
    note: "Printing and installation are paid directly to your printer or sign shop.",
  },
  faqs: [
    {
      q: "How much does logo design cost for a small business?",
      a: `${price.brand} on its own, and it's included in the Grow and Run website packages. You can add it to Launch for ${price.brand}. Printing your cards, signs or truck lettering is paid to your printer.`,
    },
    {
      q: "Can I get just a logo, without a website?",
      a: "Yes. Plenty of owners start with the logo and add a website later. When you do, the site is built around the brand we already made, so everything matches.",
    },
    {
      q: "Do I own my logo?",
      a: "Yes. Once it's paid for, the logo and every file are yours to use however you want: on your truck, your shirts, your website or anywhere else.",
    },
    {
      q: "What do you need from me to get started?",
      a: "A 15 minute call. Tell me what you do, who your customers are, and a few logos you like or can't stand. If your truck is already painted, tell me the color.",
    },
    {
      q: "Will my logo work on my truck and on a shirt?",
      a: "That's the point. You get versions for wide spaces, tall spaces, tiny spaces and one-color printing, so it reads from the road and looks right stitched on a hat.",
    },
  ],
  cta: {
    heading: "Look like the business you actually are.",
    body: "Tell me what you do and show me what you use now. I'll tell you honestly what I'd change and what I'd keep, whether you hire me or not.",
  },
};
