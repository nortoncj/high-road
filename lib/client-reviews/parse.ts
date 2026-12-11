/**
 * Turns a business owner's text into a command. Forgiving on purpose: people type
 * "New john smith (727) 555-1234", "ADD Mary 727.555.1234", "Review john", or just "1".
 * Pure, no I/O, so it's easy to test.
 */

export type Command =
  | { kind: "new"; first: string; last: string | null; phone: string; consent: boolean }
  | { kind: "new_bad" }
  | { kind: "review"; query: string }
  | { kind: "pick"; n: number }
  | { kind: "stats" }
  /** "yes" confirms the customer we just asked about. "ok John" confirms John. */
  | { kind: "consent"; query: string | null }
  | { kind: "help" };

/** "new John Smith 7275551234 ok": the owner confirming up front that John said texts are OK. */
const CONSENT_AT_END = /\s+(ok|okay|yes|y)[.!]*$/i;
const PHONE_AT_END = /(\+?1?[\s.\-]*\(?\d{3}\)?[\s.\-]*\d{3}[\s.\-]*\d{4})\s*$/;

/** "john" / "JOHN" → "John". Leaves "McDonald" and "DeSantis" alone. */
function fixCase(word: string) {
  if (word === word.toLowerCase() || word === word.toUpperCase()) {
    return word.toLowerCase().replace(/(^|[-'])\p{L}/gu, (m) => m.toUpperCase());
  }
  return word;
}

export function parseCommand(raw: string): Command {
  const text = raw.trim().replace(/\s+/g, " ");
  const lower = text.toLowerCase();

  if (/^\d{1,2}$/.test(text)) return { kind: "pick", n: Number(text) };
  if (/^(stats?|status|numbers)$/.test(lower)) return { kind: "stats" };

  const add = /^(new|add)\b[\s:,]*(.*)$/i.exec(text);
  if (add) {
    const consent = CONSENT_AT_END.test(add[2]);
    const rest = add[2].replace(CONSENT_AT_END, "");
    const phoneMatch = PHONE_AT_END.exec(rest);
    if (!phoneMatch) return { kind: "new_bad" };
    const phone = phoneMatch[1];
    const name = rest.slice(0, phoneMatch.index).replace(/[,;:]+/g, " ").trim();
    const words = name.split(" ").filter(Boolean).map(fixCase);
    if (!words.length) return { kind: "new_bad" };
    return { kind: "new", first: words[0], last: words.slice(1).join(" ") || null, phone, consent };
  }

  const yes = /^(yes|y|ok|okay|confirm)\b[\s:,.!]*(.*)$/i.exec(text);
  if (yes) return { kind: "consent", query: yes[2].trim() || null };

  const review = /^(review|send|ask)\b[\s:,]*(.*)$/i.exec(text);
  if (review) {
    const arg = review[2].trim();
    if (/^\d{1,2}$/.test(arg)) return { kind: "pick", n: Number(arg) };
    if (arg) return { kind: "review", query: arg };
  }

  return { kind: "help" };
}

export const HELP_TEXT = [
  "Text me one of these:",
  "",
  "new John Smith 7275551234 ok",
  "(saves a customer who said it's OK to text them)",
  "",
  "ok John",
  "(John said it's OK to text them)",
  "",
  "review John",
  "(texts John your review link)",
  "",
  "stats",
  "(your numbers)",
].join("\n");
