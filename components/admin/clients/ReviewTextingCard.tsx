"use client";

import { useActionState, useState } from "react";
import { TbLoader2, TbMessageStar } from "react-icons/tb";
import type { FormState } from "@/lib/admin/client-actions";
import type { ReviewBusinessView } from "@/lib/admin/review-business";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/admin/ui/card";
import { Input } from "@/components/admin/ui/input";
import { useResultToast } from "@/components/admin/clients/ActionButtons";

/**
 * Review texting for this client's business. The owner never logs in: they text commands
 * ("new John Smith 7275551234", "review John", "stats") to the number shown here.
 */
export function ReviewTextingCard({
  business,
  textNumber,
  defaults,
  action,
}: {
  business: ReviewBusinessView | null;
  textNumber: string | null;
  defaults: { displayName: string; ownerPhone: string | null };
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
}) {
  const [editing, setEditing] = useState(!business);
  const [state, run, pending] = useActionState<FormState, FormData>(action, {});
  useResultToast(state);
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state.ok) setEditing(false);
  }
  const v = (k: string, fallback: string) => state.values?.[k] ?? fallback;
  const err = (k: string) => (state.fields?.[k] ? <p className="text-negative text-xs">{state.fields[k]}</p> : null);

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="font-display flex items-center gap-2 text-lg">
          <TbMessageStar aria-hidden="true" className="text-primary size-5" />
          Review texting
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        {business && !editing ? (
          <>
            <dl className="grid grid-cols-3 gap-2 text-center">
              {[
                ["Customers", business.customers],
                ["Asked", business.sent],
                ["Tapped", business.tapped],
              ].map(([label, n]) => (
                <div key={label} className="bg-muted rounded-lg px-2 py-2">
                  <dd className="font-display text-xl font-semibold tabular-nums">{n}</dd>
                  <dt className="text-muted-foreground text-xs">{label}</dt>
                </div>
              ))}
            </dl>
            <p className={business.active ? "text-muted-foreground" : "text-warning font-medium"}>
              {business.active ? (
                <>
                  Owner texts <span className="text-foreground font-medium">{textNumber ?? "your review number"}</span> as {business.displayName}.
                </>
              ) : (
                "Paused. Their texts get ignored."
              )}
            </p>
            <Button type="button" variant="outline" onClick={() => setEditing(true)}>
              Edit setup
            </Button>
          </>
        ) : (
          <form action={run} className="flex flex-col gap-3">
            {!business ? (
              <p className="text-muted-foreground">Let the owner text you their customers and send Google review requests. No app, no login.</p>
            ) : null}
            <label className="flex flex-col gap-1">
              <span className="font-medium">Business name customers see</span>
              <Input name="display_name" defaultValue={v("display_name", business?.displayName ?? defaults.displayName)} className="bg-card h-10" />
              {err("display_name")}
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-medium">Their Google review link</span>
              <Input name="review_url" type="url" inputMode="url" placeholder="https://g.page/r/.../review" defaultValue={v("review_url", business?.reviewUrl ?? "")} className="bg-card h-10" />
              {err("review_url")}
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-medium">Owner cell(s)</span>
              <Input name="owner_phones" inputMode="tel" placeholder="7275551234, 7275559876" defaultValue={v("owner_phones", business?.ownerPhones.join(", ") ?? defaults.ownerPhone ?? "")} className="bg-card h-10" />
              {err("owner_phones")}
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-medium">Their own Twilio number <span className="text-muted-foreground font-normal">(optional)</span></span>
              <Input name="sms_number" inputMode="tel" placeholder="Blank = shared number" defaultValue={v("sms_number", business?.smsNumber ?? "")} className="bg-card h-10" />
              {err("sms_number")}
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="active" className="size-4" defaultChecked={state.values ? state.values.active === "on" : (business?.active ?? true)} />
              <span>On</span>
            </label>
            {state.error && !state.fields ? <p className="text-negative text-xs">{state.error}</p> : null}
            <div className="flex gap-2">
              <Button type="submit" disabled={pending}>
                {pending ? <TbLoader2 aria-hidden="true" className="animate-spin" /> : null}
                Save
              </Button>
              {business ? (
                <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
