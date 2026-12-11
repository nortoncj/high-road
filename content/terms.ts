import { site } from "@/content/home";
import type { LegalSection } from "@/content/legal";

/*
  Text and email terms. Edit words here, not in the components.
  Same formatting rules as content/privacy.ts:
    **bold**   [link text](https://url or /path)   `code`
  `review` notes only show in dev.

  Keep these numbers in step with the code:
    - review texts to my clients: lib/admin/reviews.ts (one ask + one reminder 3 days later)
    - texts for client businesses: lib/client-reviews/handle.ts (RESEND_COOLDOWN_DAYS = 30)
*/

const business = {
  legalName: "Webtech Systems LLC, doing business as WebTech Ninjas",
  brand: "WebTech Ninjas",
};

export const termsMeta = {
  title: "Text and Email Terms, WebTech Ninjas",
  description:
    "What texts and emails WebTech Ninjas sends, how often, and how to stop them. Promotions come by email only. Reply STOP to any text to opt out.",
  path: "/terms",
  effectiveDate: "December 11, 2026",
};

const LAWYER = "Check with a lawyer:";

export const terms = {
  eyebrow: "Legal",
  headline: "Text and email terms",
  intro: [
    `These terms cover the text messages and emails sent by ${business.brand} ("I," "me"), and the review texts sent through my review tool for the businesses I work with. ${business.brand} is run by Chris Norton Jr. Legal name: ${business.legalName}.`,
  ],
  shortVersionTitle: "The short version",
  shortVersion: [
    "I only text you if you said it's OK.",
    "Texts are only about your project or a request for a Google review. No promotions or offers by text.",
    "Reply **STOP** to any text to stop them. Reply **HELP** for help.",
    "Message and data rates may apply.",
    "I never sell or share your phone number for marketing.",
    "Emails can include announcements, promotions and exclusive offers. Texts never do.",
    "Every promotional email has an unsubscribe link.",
  ],
  tocLabel: "On this page",

  sections: [
    {
      id: "my-texts",
      title: "Texts from WebTech Ninjas",
      review: [
        "Confirm: the number you send from is registered for this use case with your texting provider (A2P 10DLC or toll-free verification).",
      ],
      blocks: [
        {
          type: "p",
          text: `If you're a client, I may text you about your website project and, once the project is done, ask you for a Google review. I only text you if you told me it's OK.`,
        },
        {
          type: "list",
          lead: "How you opt in:",
          items: [
            "Tick the optional texting box on my [contact form](/book) when you leave your phone number, or",
            "Tell me it's OK in person, on a call, by text or by email. I write down when and how you said it.",
          ],
        },
        {
          type: "list",
          items: [
            "**Program name:** WebTech Ninjas project and review texts",
            "**How often:** a review request is one text, plus one reminder 3 days later if you haven't tapped the link. Project texts vary with the work, usually a few a month while we're building.",
            "**Cost:** message and data rates may apply, depending on your phone plan.",
            "**No promotions by text:** I don't send ads, offers or announcements by text. Those only go out by email.",
          ],
        },
        {
          type: "p",
          text: "Agreeing to texts is never required to hire me or buy anything.",
        },
      ],
    },
    {
      id: "business-texts",
      title: "Review texts from businesses I work with",
      review: [
        `${LAWYER} whether each business using the review tool needs its own text terms, and whether your contract with them should make them responsible for getting consent.`,
      ],
      blocks: [
        {
          type: "p",
          text: `Some local businesses use my tool to text their customers a link to leave a Google review. The text comes from that business, says the business's name, and includes "Reply STOP to opt out."`,
        },
        {
          type: "list",
          items: [
            "**Who can get one:** customers who told the business it's OK to text them. Before the first text, the business has to confirm in my tool that the customer said OK. Without that, the tool won't send it.",
            "**How often:** one text per request, and never more than once in 30 days from the same business.",
            "**Cost:** message and data rates may apply.",
            "**Same review link for everyone:** every customer gets the same request, whether or not the business thinks they were happy.",
          ],
        },
        {
          type: "p",
          text: "The business, not me, decides who gets a text. I keep the opt-out list so a STOP reply is honored.",
        },
      ],
    },
    {
      id: "stop-help",
      title: "How to stop texts or get help",
      review: [
        "Confirm: your texting provider's opt-out settings send a HELP reply with your name and contact info (Twilio: Advanced Opt-Out, HELP keyword).",
      ],
      blocks: [
        {
          type: "list",
          items: [
            "**To stop:** reply **STOP** to any text. You'll get one text confirming you're opted out, and then no more texts from that number. UNSUBSCRIBE, CANCEL, END and QUIT work too.",
            "**To start again:** reply **START**.",
            `**For help:** reply **HELP**, or email ${site.email}.`,
          ],
        },
        {
          type: "p",
          text: "Carriers aren't responsible for texts that arrive late or don't arrive.",
        },
      ],
    },
    {
      id: "emails",
      title: "Emails",
      blocks: [
        {
          type: "p",
          text: "I send two kinds of email:",
        },
        {
          type: "list",
          items: [
            "**Project and account emails.** If we work together: your project, invoices and, once the project is done, a request for a Google review (one email, plus one reminder 3 days later). These continue while we're working together.",
            "**Promotional emails.** Announcements, news, promotions and exclusive offers from WebTech Ninjas. You may get these if you're a client, contacted me, booked a call or downloaded a free resource. I send them a few times a month at most.",
          ],
        },
        {
          type: "p",
          text: `**To stop promotional emails,** click the unsubscribe link at the bottom of any of them, or email ${site.email}. I'll take you off within 10 business days. Unsubscribing doesn't stop project, billing or review emails. To stop review emails, reply to one and say so.`,
        },
        {
          type: "p",
          text: "Promotions and offers only ever come by email, never by text.",
        },
      ],
    },
    {
      id: "privacy",
      title: "Your phone number and privacy",
      blocks: [
        {
          type: "p",
          text: "**I never sell, rent or share your phone number or your OK to be texted with anyone for their marketing.** The only services that see your number are the ones that deliver the texts, and they can only use it to deliver them.",
        },
        {
          type: "p",
          text: "The [privacy policy](/privacy) explains everything else I collect and how to have it deleted.",
        },
      ],
    },
    {
      id: "changes",
      title: "Changes to these terms",
      blocks: [
        {
          type: "p",
          text: "If I change these terms, I'll update the effective date at the top. If a change affects what texts you get or how often, I'll tell you before it starts.",
        },
      ],
    },
    {
      id: "law",
      title: "Which law applies",
      blocks: [
        {
          type: "p",
          text: "These terms are governed by the laws of Florida and the United States.",
        },
      ],
    },
    {
      id: "contact",
      title: "How to contact me",
      blocks: [
        { type: "p", text: "Questions about texts or emails? Reach me, Chris, directly:" },
        { type: "contact" },
      ],
    },
  ] satisfies LegalSection[],

  contact: {
    emailLabel: "Email",
    phoneLabel: "Phone or text",
    mailLabel: "Mail",
    mailingAddress: "WebTech Ninjas, Sarasota, FL 34232, USA (no street address for privacy)",
    spanish: "Se habla español.",
  },
};
