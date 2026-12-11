/** How someone said texts are OK. Stored as sms_consent_source (see the 20261210000000_sms_consent migration). */
export const CONSENT_SOURCES = ["verbal", "text", "email", "web_form", "owner_confirmed"] as const;
export type ConsentSource = (typeof CONSENT_SOURCES)[number];

export const CONSENT_SOURCE_LABEL: Record<ConsentSource, string> = {
  verbal: "In person or on a call",
  text: "By text",
  email: "By email",
  web_form: "Website form",
  owner_confirmed: "Business owner confirmed",
};

/** The ones you can pick by hand in admin. */
export const MANUAL_CONSENT_SOURCES = ["verbal", "text", "email"] as const satisfies readonly ConsentSource[];
