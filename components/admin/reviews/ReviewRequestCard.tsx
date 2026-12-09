"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { TbStar } from "react-icons/tb";
import { sendProjectReviewRequest } from "@/lib/admin/review-actions";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/admin/ui/card";

type Existing = {
  status: "sent" | "clicked" | "failed";
  smsStatus: string | null;
  emailStatus: string | null;
  sentAt: string | null;
  clickedAt: string | null;
  reminderSentAt: string | null;
};

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "");

const smsNote: Record<string, string> = {
  sent: "Texted",
  no_phone: "No text (no phone on file)",
  no_consent: "No text (no OK for texts)",
  opted_out: "No text (they replied STOP)",
  failed: "Text failed",
  off: "Texting not set up",
};

export function ReviewRequestCard({
  projectId,
  clientName,
  hasPhone,
  hasConsent,
  existing,
}: {
  projectId: string;
  clientName: string;
  hasPhone: boolean;
  hasConsent: boolean;
  existing: Existing | null;
}) {
  const [consent, setConsent] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="font-display flex items-center gap-2 text-lg">
          <TbStar aria-hidden="true" className="size-5" />
          Google review
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        {existing ? (
          <ul className="flex flex-col gap-1">
            <li>Asked {fmt(existing.sentAt)}</li>
            <li className="text-muted-foreground">
              {smsNote[existing.smsStatus ?? "off"] ?? existing.smsStatus}
              {existing.emailStatus === "sent" ? " · Emailed" : ""}
            </li>
            {existing.clickedAt ? (
              <li className="text-positive font-medium">Tapped the link {fmt(existing.clickedAt)} 🎉</li>
            ) : existing.reminderSentAt ? (
              <li className="text-muted-foreground">Reminder sent {fmt(existing.reminderSentAt)}. That’s the last one.</li>
            ) : (
              <li className="text-muted-foreground">One reminder goes out in 3 days if they don’t tap it.</li>
            )}
          </ul>
        ) : (
          <>
            <p className="text-muted-foreground">
              Sends {clientName} one text and one email with a single button to your Google review page.
            </p>
            {hasPhone && !hasConsent ? (
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-0.5 size-4" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>They said it’s OK to text them</span>
              </label>
            ) : null}
            <Button
              className="h-10"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const res = await sendProjectReviewRequest(projectId, consent);
                  if (res.ok) toast.success(res.message);
                  else toast.error("Couldn't send", { description: res.error });
                })
              }
            >
              {pending ? "Sending..." : "Ask for a review"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
