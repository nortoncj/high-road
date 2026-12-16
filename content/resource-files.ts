import "server-only";

/**
 * What gets emailed for each checklist and download, keyed by the resource's `id` in resources.ts.
 * Server-only, so these links never ship to the browser and the email gate can't be skipped.
 *
 * Either a file in /public (e.g. put the PDF at public/downloads/gbp-checklist.pdf and write
 * "/downloads/gbp-checklist.pdf"), or a full link such as a Google Doc or Sheet "make a copy" URL.
 * Then flip that resource to `status: "live"` in resources.ts.
 */
export const resourceFiles: Record<string, string> = {
  "gbp-checklist": "/downloads/Google-Business-Profile-Checklist.pdf",
  "website-health-check": "/downloads/15-minute-checklist.pdf",
  "lead-tracker": "/downloads/lead-tracker.xlsx",
  "launch-checklist": "/downloads/new-website-launch-checklist.pdf",
  "review-templates": "/downloads/review-templates.pdf",
  // "service-page-template": "/downloads/service-page-outline.pdf",
};
