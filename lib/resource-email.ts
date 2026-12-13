import "server-only";

import { site } from "@/content/home";
import { resourceEmail, type Resource } from "@/content/resources";
import { SITE_URL } from "@/lib/seo";

/*
 * The checklist / download delivery email. Ported from the WTN welcome-resource template:
 * table layout and inline styles on purpose, because Gmail and Outlook ignore most CSS.
 * Words live in content/resources.ts (resourceEmail, and each resource's emailFact).
 */

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** "/downloads/x.pdf" → https://www.webtechninjas.com/downloads/x.pdf. Full URLs pass through. */
export const absolute = (href: string) => (/^https?:\/\//.test(href) ? href : new URL(href, SITE_URL).toString());

const IMG = (name: string) => absolute(`/email/welcome/${name}`);

/**
 * The wordmark, twice: the teal one for light mode, the pale one for dark mode. The dark one starts hidden
 * and is shown by the dark-mode CSS below. Clients that ignore that CSS (Gmail, Outlook desktop) keep the light one.
 */
const logo = (width: number, height: number, extra = "") => {
  const style = `width:${width}px;height:${height}px;${extra}color:#1F5C63;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;`;
  return `<img class="logo-light" src="${IMG("wtn-wordmark.png")}" width="${width}" height="${height}" alt="WebTech Ninjas" style="${style}">\
<!--[if !mso]><!--><img class="logo-dark" src="${IMG("wtn-wordmark-dark.png")}" width="${width}" height="${height}" alt="WebTech Ninjas" style="display:none;${style}"><!--<![endif]-->`;
};

/** Unsubscribing is by email: a reply-to-opt-out address is allowed by CAN-SPAM, and Gmail's button uses it too. */
export const unsubscribeMailto = `mailto:${site.email}?subject=${encodeURIComponent("Unsubscribe")}`;

const F = {
  display: "'Bricolage Grotesque','Avenir Next','Segoe UI',system-ui,-apple-system,Arial,sans-serif",
  body: "'Instrument Sans','Helvetica Neue','Segoe UI',system-ui,-apple-system,Arial,sans-serif",
  mono: "'JetBrains Mono',ui-monospace,'SF Mono',Menlo,Consolas,monospace",
};

const C = {
  page: "#F6F2EA",
  card: "#FBFAF7",
  ink: "#223438",
  muted: "#44585B",
  teal: "#1F5C63",
  tealBright: "#30929D",
  brass: "#9D7B0F",
  gold: "#E2C062",
  mint: "#CFE1D9",
  rule: "#DCD4C6",
  dark: "#142428",
  darkInk: "#E9F0ED",
  darkMuted: "#A7BAB7",
};

/** Dark mode (Apple Mail, iOS Mail, Outlook for Mac, Outlook.com): applied by class, see the <style> block. */
const D = {
  page: "#0E1A1D",
  card: "#16282C",
  ink: "#E9F0ED",
  muted: "#A7BAB7",
  teal: "#8FD3D1",
  fact: "#1E3539",
  rule: "#2B4247",
};

export function buildResourceEmail({
  firstName,
  resource,
  file,
}: {
  firstName: string;
  resource: Resource;
  file: string;
}): { subject: string; html: string; text: string } {
  const e = resourceEmail;
  const type = resource.type === "download" ? "download" : "checklist";
  const link = absolute(file);
  const audit = absolute(e.audit.cta.href);
  const fact = resource.emailFact ?? e.defaultFact;
  const subject = e.subject(resource.title);

  const p = (text: string, style: string, cls = "") => `<p${cls ? ` class="${cls}"` : ""} style="margin:0;font-family:${F.body};${style}">${text}</p>`;
  const rule = (color: string, cls = "") =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td${cls ? ` class="${cls}"` : ""} height="1" style="height:1px;line-height:1px;font-size:0;background:${color};">&nbsp;</td></tr></table>`;
  const eyebrow = (label: string, slash: string, color: string, line?: string) =>
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="font-family:${F.mono};font-size:13px;line-height:16px;font-weight:600;color:${slash};padding-right:8px;">/</td><td class="dm-ink" style="font-family:${F.mono};font-size:12px;line-height:16px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:${color};">${esc(label)}</td>${
      line
        ? `<td valign="middle" style="padding-left:14px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="56" height="2" style="width:56px;height:2px;line-height:2px;font-size:0;background:${line};">&nbsp;</td></tr></table></td>`
        : ""
    }</tr></table>`;

  const auditItems = e.audit.items
    .map((item, i, all) => {
      const pad = i === 0 ? "24px 24px 20px" : i === all.length - 1 ? "20px 24px 24px" : "20px 24px 20px";
      const row = `<tr><td style="padding:${pad};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td class="icon-cell" valign="top" width="64" style="width:64px;"><img src="${IMG(item.icon)}" width="48" height="48" alt="" style="width:48px;height:48px;"></td>
<td valign="top">
<p class="dm-teal" style="margin:2px 0 6px;font-family:${F.body};font-size:18px;line-height:24px;font-weight:600;color:${C.teal};">${esc(item.title)}</p>
<p class="dm-ink" style="margin:0;font-family:${F.body};font-size:15px;line-height:24px;color:${C.ink};">${esc(item.body)}</p>
</td></tr></table></td></tr>`;
      return i < all.length - 1 ? `${row}\n<tr><td style="padding:0 24px;">${rule(C.rule, "dm-rule")}</td></tr>` : row;
    })
    .join("\n");

  const social = e.social
    .map((s) => `<a href="${esc(absolute(s.href))}" target="_blank" class="dm-teal" style="color:${C.teal};font-weight:600;text-decoration:none;">${esc(s.label)}</a>`)
    .join("&nbsp;&middot;&nbsp;\n");

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(subject)}</title>
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<style>td,th,div,p,a,h1,h2,h3{font-family:'Segoe UI',Arial,sans-serif !important;}</style>
<![endif]-->
<!--[if !mso]><!-->
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Instrument+Sans:wght@400;600&family=JetBrains+Mono:wght@600&display=swap" rel="stylesheet">
<!--<![endif]-->
<style>
  :root { color-scheme: light dark; supported-color-schemes: light dark; }
  body { margin:0; padding:0; width:100% !important; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; background:${C.page}; }
  table { border-collapse:collapse; mso-table-lspace:0; mso-table-rspace:0; }
  img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; display:block; }
  a { color:${C.teal}; }
  .btn a:hover { background:${C.gold} !important; color:${C.dark} !important; }
  @media screen and (max-width:620px) {
    .container { width:100% !important; }
    .px { padding-left:22px !important; padding-right:22px !important; }
    .stack { display:block !important; width:100% !important; text-align:left !important; }
    .stack-gap { padding-top:10px !important; }
    .h1 { font-size:30px !important; line-height:36px !important; }
    .h2 { font-size:22px !important; line-height:28px !important; }
    .icon-cell { width:60px !important; }
  }
  @media (prefers-color-scheme: dark) {
    .logo-light { display:none !important; }
    .logo-dark { display:block !important; }
    body, .dm-page { background:${D.page} !important; }
    .dm-card { background:${D.card} !important; }
    .dm-fact { background:${D.fact} !important; }
    .dm-rule { background:${D.rule} !important; }
    .dm-ink { color:${D.ink} !important; }
    .dm-muted { color:${D.muted} !important; }
    .dm-teal, .dm-teal a { color:${D.teal} !important; }
  }
  /* Outlook.com darkens the colors itself; only the logo needs swapping there. */
  [data-ogsc] .logo-light { display:none !important; }
  [data-ogsc] .logo-dark { display:block !important; }
</style>
</head>
<body class="dm-page" style="margin:0;padding:0;background:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${C.page};opacity:0;">
${esc(e.preheader)}
${"&#847;&zwnj;&nbsp;".repeat(12)}
</div>
<table role="presentation" class="dm-page" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
<tr><td align="center" style="padding:28px 12px 40px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">

<!-- HEADER -->
<tr><td class="px" style="padding:4px 32px 22px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td class="stack" valign="middle" style="width:250px;"><a href="${SITE_URL}" target="_blank" style="text-decoration:none;">
${logo(240, 23)}</a></td>
<td class="stack stack-gap dm-muted" valign="middle" align="right" style="font-family:${F.mono};font-size:11px;line-height:16px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${C.muted};">${esc(e.tagline)}</td>
</tr></table></td></tr>

<!-- CARD -->
<tr><td class="dm-card" style="background:${C.card};border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,.05);">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td height="3" style="height:3px;line-height:3px;font-size:0;background:${C.teal};background-image:linear-gradient(90deg,#1F5C63,#5FA7A9,#F6F2EA,#9D7B0F);border-radius:12px 12px 0 0;">&nbsp;</td></tr>
<tr><td class="px" style="padding:36px 32px 0;">${eyebrow(e.eyebrow, C.tealBright, C.ink, C.brass)}</td></tr>
<tr><td class="px" style="padding:16px 32px 24px;"><h1 class="h1 dm-ink" style="margin:0;font-family:${F.display};font-size:38px;line-height:44px;font-weight:700;letter-spacing:-0.02em;color:${C.ink};">${esc(e.headline(resource.title))}</h1></td></tr>
<tr><td class="px" style="padding:4px 32px 0;">
<p class="dm-ink" style="margin:0 0 16px;font-family:${F.body};font-size:18px;line-height:28px;font-weight:600;color:${C.ink};">${esc(e.greeting(firstName))}</p>
<p class="dm-ink" style="margin:0 0 22px;font-family:${F.body};font-size:16px;line-height:26px;font-weight:400;color:${C.ink};">${esc(e.intro)}</p>
<!--[if mso]>
<v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${esc(link)}" style="height:50px;v-text-anchor:middle;width:210px;" arcsize="16%" stroke="f" fillcolor="${C.teal}"><w:anchorlock/><center style="color:#FFFFFF;font-family:'Segoe UI',Arial,sans-serif;font-size:16px;font-weight:bold;">${esc(e.button[type])}</center></v:roundrect>
<![endif]--><!--[if !mso]><!-->
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-radius:8px;background:${C.teal};">
<a href="${esc(link)}" target="_blank" style="display:inline-block;padding:15px 28px;border-radius:8px;background:${C.teal};font-family:${F.body};font-size:16px;line-height:20px;font-weight:600;color:#FFFFFF;text-decoration:none;">${esc(e.button[type])}</a>
</td></tr></table><!--<![endif]-->
<p class="dm-muted" style="margin:18px 0 0;font-family:${F.body};font-size:15px;line-height:25px;font-weight:400;color:${C.muted};">${esc(e.tip[type])}</p>
</td></tr>

<!-- FACT -->
<tr><td class="px" style="padding:32px 32px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="3" style="width:3px;background:${C.brass};font-size:0;line-height:0;">&nbsp;</td><td class="dm-fact" style="background:${C.mint};padding:20px 24px;">
<p class="dm-ink" style="margin:0;font-family:${F.display};font-size:20px;line-height:28px;font-weight:600;letter-spacing:-0.01em;color:${C.ink};">${esc(fact.stat)}</p>
<p class="dm-muted" style="margin:10px 0 0;font-family:${F.mono};font-size:11px;line-height:16px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${C.muted};">Source: ${esc(fact.source)}</p>
</td></tr></table></td></tr>

<!-- AUDIT -->
<tr><td class="px" style="padding:40px 32px 0;"><h2 class="h2 dm-ink" style="margin:0 0 10px;font-family:${F.display};font-size:24px;line-height:30px;font-weight:600;letter-spacing:-0.01em;color:${C.ink};">${esc(e.audit.heading)}</h2></td></tr>
<tr><td class="px" style="padding:0 32px;"><p class="dm-ink" style="margin:0 0 16px;font-family:${F.body};font-size:16px;line-height:26px;font-weight:400;color:${C.ink};">${esc(e.audit.lead)}</p></td></tr>
<tr><td class="px" style="padding:0 32px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="dm-page" style="background:${C.page};border-radius:12px;">
${auditItems}
</table></td></tr>
<tr><td class="px" style="padding:24px 32px 40px;">${p(esc(e.audit.outro), `font-size:16px;line-height:26px;font-weight:400;color:${C.ink};`, "dm-ink")}</td></tr>

<!-- BAND -->
<tr><td class="px" bgcolor="${C.dark}" background="${IMG("band-bg.jpg")}" style="background-color:${C.dark};background-image:url('${IMG("band-bg.jpg")}');background-size:cover;background-position:right center;background-repeat:no-repeat;border-radius:0 0 12px 12px;padding:44px 32px 40px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td>${eyebrow(e.audit.bandEyebrow, "#8FD3D1", C.darkInk)}</td></tr>
<tr><td style="padding:14px 0 0;">
<h2 class="h2" style="margin:0 0 14px;font-family:${F.display};font-size:30px;line-height:36px;font-weight:600;letter-spacing:-0.015em;color:${C.darkInk};">${esc(e.audit.bandHeading)}</h2>
<p style="margin:0 0 12px;font-family:${F.body};font-size:16px;line-height:26px;font-weight:400;color:${C.darkMuted};">${esc(e.audit.bandBody)}</p>
<p style="margin:0 0 12px;font-family:${F.body};font-size:16px;line-height:26px;font-weight:600;color:${C.darkInk};">${esc(e.audit.bandNote)}</p>
</td></tr>
<tr><td style="padding:22px 0 36px;"><!--[if mso]>
<v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${esc(audit)}" style="height:50px;v-text-anchor:middle;width:280px;" arcsize="16%" strokecolor="${C.gold}" strokeweight="2px" fill="false"><w:anchorlock/><center style="color:${C.gold};font-family:'Segoe UI',Arial,sans-serif;font-size:16px;font-weight:bold;">${esc(e.audit.cta.label)} &rarr;</center></v:roundrect>
<![endif]--><!--[if !mso]><!-->
<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn"><tr><td style="border-radius:8px;">
<a href="${esc(audit)}" target="_blank" style="display:inline-block;padding:13px 26px;border:2px solid ${C.gold};border-radius:8px;font-family:${F.body};font-size:16px;line-height:20px;font-weight:600;color:${C.gold};text-decoration:none;">${esc(e.audit.cta.label)} &rarr;</a>
</td></tr></table><!--<![endif]--></td></tr>
<tr><td>${rule("#2B4247")}</td></tr>
<tr><td style="padding:28px 0 0;">
<p style="margin:0 0 4px;font-family:${F.body};font-size:16px;line-height:24px;color:${C.darkMuted};">${esc(e.signoff)}</p>
<p style="margin:0 0 12px;font-family:${F.display};font-size:24px;line-height:30px;font-weight:600;letter-spacing:-0.01em;color:${C.darkInk};">${esc(e.signature)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="72" height="2" style="width:72px;height:2px;line-height:2px;font-size:0;background:${C.gold};">&nbsp;</td></tr></table>
<p style="margin:12px 0 0;font-family:${F.body};font-size:15px;line-height:22px;color:${C.darkMuted};">${esc(e.signatureLine)}</p>
</td></tr>
</table></td></tr>

</table></td></tr>

<!-- FOOTER -->
<tr><td class="px" align="center" style="padding:36px 32px 0;"><a href="${SITE_URL}" target="_blank" style="text-decoration:none;">
${logo(220, 21, "margin:0 auto;")}</a></td></tr>
<tr><td class="px dm-muted" align="center" style="padding:16px 32px 0;font-family:${F.body};font-size:14px;line-height:20px;color:${C.muted};">
${social}</td></tr>
<tr><td class="px dm-muted" align="center" style="padding:22px 40px 0;font-family:${F.body};font-size:13px;line-height:20px;color:${C.muted};">
${esc(e.footer)} <a href="${esc(unsubscribeMailto)}" target="_blank" class="dm-teal" style="color:${C.teal};text-decoration:underline;">${esc(e.unsubscribe)}</a> anytime.<br><br>
WebTech Ninjas &middot; ${esc(e.mailingAddress)}</td></tr>

</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>`;

  const text = [
    e.headline(resource.title),
    "",
    e.greeting(firstName),
    "",
    e.intro,
    "",
    `${e.button[type]}: ${link}`,
    "",
    e.tip[type],
    "",
    `${fact.stat} (Source: ${fact.source})`,
    "",
    e.audit.heading,
    e.audit.lead,
    ...e.audit.items.map((i) => `- ${i.title}: ${i.body}`),
    e.audit.outro,
    "",
    `${e.audit.cta.label}: ${audit}`,
    "",
    e.signoff,
    e.signature,
    e.signatureLine,
    "",
    "---",
    `${e.footer} To unsubscribe, reply with "unsubscribe" or email ${site.email}.`,
    `WebTech Ninjas · ${e.mailingAddress}`,
  ].join("\n");

  return { subject, html, text };
}
