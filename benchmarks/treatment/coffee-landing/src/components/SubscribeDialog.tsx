import { useId, useState, type FormEvent } from "react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { formatUsd, plans } from "../data";

/* Subscribe dialog: Radix Dialog primitive (components.md C3) with a
   wired form (components.md C2) — visible label, aria-describedby,
   aria-invalid on error. Submitting stores nothing server-side; the
   success panel states what happens next (first roast Monday, ship
   Tuesday) and the demo-data note. */

const GRINDS = ["Whole bean", "Pour-over", "French press", "Espresso"] as const;

export function SubscribeDialog({
  open,
  onOpenChange,
  planId,
  onPlanChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planId: string;
  onPlanChange: (planId: string) => void;
}) {
  const emailId = useId();
  const planIdAttr = useId();
  const grindId = useId();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [grind, setGrind] = useState<string>(GRINDS[0]);
  const [done, setDone] = useState(false);

  const plan = plans.find((p) => p.id === planId) ?? plans[0];

  function close(nextOpen: boolean) {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setDone(false);
      setEmailError(null);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Enter a valid email address, for example ada@example.com.");
      return;
    }
    setEmailError(null);
    setDone(true);
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        {done ? (
          <>
            <DialogHeader>
              <DialogTitle>You're subscribed to the {plan.name} plan</DialogTitle>
              <DialogDescription>
                Your first bag is roasted on Monday and shipped on Tuesday to {email.trim()}.
                Grind: {grind}. This is a demo page, so no email is sent and no payment is taken.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={() => close(false)}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Start your subscription</DialogTitle>
              <DialogDescription>
                Pick a plan and a grind. Your first bag is roasted on Monday and shipped on
                Tuesday — cancel or pause anytime, with no fee.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={submit} className="grid gap-4">
              <div className="grid gap-1.5">
                <label htmlFor={emailId} className="text-sm font-medium leading-none">
                  Email address
                </label>
                <Input
                  id={emailId}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-describedby={emailError ? `${emailId}-error` : `${emailId}-hint`}
                  aria-invalid={Boolean(emailError)}
                  placeholder="ada@example.com"
                />
                {emailError ? (
                  <p id={`${emailId}-error`} role="alert" className="text-sm font-medium text-destructive">
                    {emailError}
                  </p>
                ) : (
                  <p id={`${emailId}-hint`} className="text-sm text-muted-foreground">
                    We send the roast schedule and shipment tracking here.
                  </p>
                )}
              </div>
              <div className="grid gap-1.5">
                <label htmlFor={planIdAttr} className="text-sm font-medium leading-none">
                  Plan
                </label>
                <Select value={planId} onValueChange={onPlanChange}>
                  <SelectTrigger id={planIdAttr} aria-describedby={`${planIdAttr}-hint`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} — {formatUsd(p.monthlyCents)} per shipment
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p id={`${planIdAttr}-hint`} className="text-sm text-muted-foreground">
                  {plan.blurb}
                </p>
              </div>
              <div className="grid gap-1.5">
                <label htmlFor={grindId} className="text-sm font-medium leading-none">
                  Grind
                </label>
                <Select value={grind} onValueChange={setGrind}>
                  <SelectTrigger id={grindId}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GRINDS.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="submit">Subscribe — {formatUsd(plan.monthlyCents)} per shipment</Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
