import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * One town or city you serve: its card on /service-areas and its own page at /service-areas/<slug>.
 *
 * Client work links both ways: pick case studies here (Proof tab), or add this area to "Service areas" on the case
 * study (Page sections tab). The page shows both, picked ones first, and each case study links back.
 * The industries of that work are added to the "Industries" list on the page automatically.
 */
export default defineType({
  name: "location",
  title: "Service area",
  type: "document",
  icon: () => "📍",
  groups: [
    { name: "card", title: "Card", default: true },
    { name: "page", title: "Page" },
    { name: "proof", title: "Proof" },
    { name: "links", title: "Industries and nearby" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    /* ---------- Card on /service-areas ---------- */
    defineField({
      name: "name",
      title: "City or town",
      type: "string",
      group: "card",
      description: "Just the name, e.g. 'Tarpon Springs'. The state is added for you.",
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: "state",
      title: "State",
      type: "string",
      group: "card",
      initialValue: "FL",
      validation: (rule) => rule.required().length(2).uppercase(),
    }),
    defineField({
      name: "county",
      title: "County",
      type: "string",
      group: "card",
      description: "e.g. 'Pinellas County'. Groups the cards on /service-areas and links nearby towns.",
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: "mapPin",
      title: "Map pin",
      type: "string",
      group: "card",
      description:
        "Where the dot goes on the map at /service-areas. In Google Maps, right-click the town and click the numbers at the top to copy them, then paste here, e.g. 27.9506, -82.4572. Blank puts the dot in the middle of the state.",
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true;
          const m = value.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
          if (!m) return "Paste it as latitude, longitude, e.g. 27.9506, -82.4572";
          return Math.abs(Number(m[1])) <= 90 && Math.abs(Number(m[2])) <= 180 ? true : "Those numbers aren't on the map";
        }),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "card",
      options: { source: "name", maxLength: 60 },
      description: "The page lives at /service-areas/<slug>, e.g. tarpon-springs.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "line",
      title: "One line",
      type: "text",
      rows: 2,
      group: "card",
      description: "What you do for businesses here. One sentence. Also the page intro if that's blank.",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      group: "card",
      options: { hotspot: true },
      description:
        "A real photo of the town if you have one: downtown, the waterfront, a landmark. Shown 4:3 on the card and beside the headline.",
      fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
    }),
    defineField({
      name: "sortOrder",
      title: "Order",
      type: "number",
      group: "card",
      description: "Lower numbers show first within the county.",
    }),

    /* ---------- The page ---------- */
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
      group: "page",
      description: "Small label over the headline. Blank shows “Web design in <name>, <state>”.",
      validation: (rule) => rule.max(70),
    }),
    defineField({
      name: "headline",
      title: "Headline",
      type: "string",
      group: "page",
      description: "The H1. Put the town in it, e.g. “Websites that bring Tarpon Springs customers to your door”.",
      validation: (rule) => rule.required().max(110),
    }),
    defineField({
      name: "intro",
      title: "Intro",
      type: "text",
      rows: 3,
      group: "page",
      description: "Two or three sentences under the headline. Say something only true of this town.",
      validation: (rule) => rule.max(320),
    }),
    defineField({
      name: "localNotes",
      title: "Working here",
      type: "array",
      group: "page",
      description:
        "What's different about doing business here: who the customers are, which neighborhoods you cover, how you meet. This is what keeps the page from reading like every other city page, so write it from experience. Two to four.",
      of: [
        defineArrayMember({
          type: "object",
          name: "localNote",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "string",
              validation: (rule) => rule.required().max(80),
            }),
            defineField({ name: "body", title: "Detail", type: "text", rows: 3, validation: (rule) => rule.max(320) }),
          ],
          preview: { select: { title: "title", subtitle: "body" } },
        }),
      ],
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "faqs",
      title: "Questions",
      type: "array",
      group: "page",
      description: "Questions owners here ask, e.g. “Do you meet in person in Tarpon Springs?” Also shown to Google.",
      of: [
        defineArrayMember({
          type: "object",
          name: "locationFaq",
          fields: [
            defineField({ name: "question", title: "Question", type: "string", validation: (rule) => rule.required() }),
            defineField({
              name: "answer",
              title: "Answer",
              type: "text",
              rows: 4,
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
    defineField({
      name: "cta",
      title: "Call to action",
      type: "object",
      group: "page",
      description: "The band at the bottom. Blank fields use the site default.",
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({ name: "heading", title: "Heading", type: "string" }),
        defineField({ name: "body", title: "Text", type: "text", rows: 2 }),
      ],
    }),

    /* ---------- Proof ---------- */
    defineField({
      name: "caseStudies",
      title: "Case studies",
      type: "array",
      group: "proof",
      of: [defineArrayMember({ type: "reference", to: [{ type: "caseStudy" }] })],
      description:
        "Client work in this area, shown in this order. Case studies that list this area under “Service areas” show too, after these. Each one links back here from its own page.",
      validation: (rule) => rule.unique(),
    }),

    /* ---------- Industries and nearby ---------- */
    defineField({
      name: "industries",
      title: "Industries",
      type: "array",
      group: "links",
      of: [defineArrayMember({ type: "reference", to: [{ type: "industry" }] })],
      description:
        "Trades you serve here, in this order. Industries of your client work in this area are added after these automatically. Each one also lists this area on its own page.",
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: "nearby",
      title: "Nearby areas",
      type: "array",
      group: "links",
      of: [defineArrayMember({ type: "reference", to: [{ type: "location" }] })],
      description: "Linked at the bottom of the page. Other areas in the same county are added automatically.",
      validation: (rule) => rule.unique(),
    }),

    /* ---------- SEO ---------- */
    defineField({
      name: "seo",
      title: "SEO",
      type: "object",
      group: "seo",
      fields: [
        defineField({
          name: "title",
          title: "Title",
          type: "string",
          description: "Blank shows “Web Design in <name>, <state>”.",
          validation: (rule) => rule.max(60),
        }),
        defineField({
          name: "description",
          title: "Description",
          type: "text",
          rows: 3,
          description: "Blank uses the intro.",
          validation: (rule) => rule.max(160),
        }),
      ],
    }),
  ],
  orderings: [
    {
      title: "County, then order",
      name: "countyOrder",
      by: [
        { field: "county", direction: "asc" },
        { field: "sortOrder", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: { name: "name", state: "state", county: "county", media: "image" },
    prepare({ name, state, county, media }) {
      return { title: state ? `${name}, ${state}` : name, subtitle: county, media };
    },
  },
});
