import { useState, type ReactNode } from "react";
import type { RetrySettings } from "../data";
import { seedPayments } from "../data";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { cn } from "../lib/utils";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b pb-6 last:border-b-0 last:pb-0">
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/* arbitrary: grid-cols-[240px_1fr] — the definition-list label column is a fixed
   240px per the settings pattern (patterns/layouts.md L4); no scale step expresses it. */
function SettingRow({
  term,
  hint,
  control,
}: {
  term: string;
  hint?: string;
  control: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-1 border-t py-4 first:border-t-0 first:pt-0 md:grid-cols-[240px_1fr] md:gap-4">
      <dt className="text-sm font-medium">
        {term}
        {hint && <p className="mt-1 font-normal text-muted-foreground">{hint}</p>}
      </dt>
      <dd className="flex items-center justify-start md:justify-end">{control}</dd>
    </div>
  );
}

export function SettingsView({
  settings,
  onSave,
  onResetDemo,
}: {
  settings: RetrySettings;
  onSave: (settings: RetrySettings) => void;
  onResetDemo: () => void;
}) {
  const [notifications, setNotifications] = useState({
    email: settings.emailNotifications,
    slack: settings.slackNotifications,
  });
  const [policy, setPolicy] = useState({
    maxAttempts: String(settings.maxAttempts),
    backoff: settings.backoff,
  });
  const [policyTouched, setPolicyTouched] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const notificationsDirty =
    notifications.email !== settings.emailNotifications ||
    notifications.slack !== settings.slackNotifications;

  const maxAttemptsValue = Number.parseInt(policy.maxAttempts, 10);
  const maxAttemptsError =
    policy.maxAttempts.trim() === "" ||
    !Number.isInteger(maxAttemptsValue) ||
    maxAttemptsValue < 1 ||
    maxAttemptsValue > 5
      ? "Enter a whole number from 1 to 5."
      : undefined;
  const policyDirty =
    policy.maxAttempts !== String(settings.maxAttempts) || policy.backoff !== settings.backoff;
  const policyError = policyTouched ? maxAttemptsError : undefined;

  return (
    <div className="grid max-w-3xl gap-6">
      <div>
        <h1 className="text-xl font-semibold leading-7">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Notification and retry-policy settings for the payments team. Changes are
          saved per section.
        </p>
      </div>

      <Section
        title="Notifications"
        description="Who hears about failed payments and recovered retries. Toggles take effect when you save this section."
      >
        <dl>
          <SettingRow
            term="Email notifications"
            hint="Send a summary of new failures to the ops inbox each morning."
            control={
              <Switch
                checked={notifications.email}
                onCheckedChange={(checked) => setNotifications((n) => ({ ...n, email: checked }))}
                aria-label="Email notifications"
              />
            }
          />
          <SettingRow
            term="Slack notifications"
            hint="Post each recovered retry to the #payments-ops channel."
            control={
              <Switch
                checked={notifications.slack}
                onCheckedChange={(checked) => setNotifications((n) => ({ ...n, slack: checked }))}
                aria-label="Slack notifications"
              />
            }
          />
        </dl>
        <div className="mt-4 flex justify-end">
          <Button
            disabled={!notificationsDirty}
            onClick={() => {
              onSave({ ...settings, emailNotifications: notifications.email, slackNotifications: notifications.slack });
            }}
          >
            Save notifications
          </Button>
        </div>
      </Section>

      <Section
        title="Retry policy"
        description="How many times a failed payment is retried, and how the wait between attempts grows."
      >
        <dl>
          <div className="grid grid-cols-1 gap-1 border-t py-4 first:border-t-0 first:pt-0 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium">
              <label htmlFor="max-attempts-input">Max attempts</label>
              <p id="max-attempts-hint" className="mt-1 font-normal text-muted-foreground">
                After this many attempts a payment needs a manual decision.
              </p>
            </dt>
            <dd>
              <Input
                id="max-attempts-input"
                type="number"
                inputMode="numeric"
                min={1}
                max={5}
                value={policy.maxAttempts}
                aria-describedby={`max-attempts-hint${policyError ? " max-attempts-error" : ""}`}
                aria-invalid={Boolean(policyError)}
                onChange={(event) => {
                  setPolicy((p) => ({ ...p, maxAttempts: event.target.value }));
                  setPolicyTouched(true);
                }}
                className="w-32"
              />
              {policyError && (
                <p id="max-attempts-error" role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                  {policyError}
                </p>
              )}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 border-t py-4 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium">
              <label htmlFor="backoff-select">Backoff</label>
              <p className="mt-1 font-normal text-muted-foreground">
                How the wait between attempts grows after each failure.
              </p>
            </dt>
            <dd>
              <Select
                value={policy.backoff}
                onValueChange={(value) =>
                  setPolicy((p) => ({ ...p, backoff: value as RetrySettings["backoff"] }))
                }
              >
                <SelectTrigger id="backoff-select" className="w-56">
                  <SelectValue placeholder="Select backoff" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fixed">Fixed interval</SelectItem>
                  <SelectItem value="exponential">Exponential backoff</SelectItem>
                </SelectContent>
              </Select>
            </dd>
          </div>
        </dl>
        <div className="mt-4 flex justify-end">
          <Button
            disabled={!policyDirty || Boolean(maxAttemptsError)}
            onClick={() => {
              if (maxAttemptsError) {
                setPolicyTouched(true);
                return;
              }
              onSave({ ...settings, maxAttempts: maxAttemptsValue, backoff: policy.backoff });
            }}
          >
            Save retry policy
          </Button>
        </div>
      </Section>

      <section
        className={cn("rounded-lg border border-destructive p-4")}
        aria-labelledby="danger-zone-title"
      >
        <h2 id="danger-zone-title" className="text-sm font-semibold text-destructive">
          Danger zone
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Resetting throws away every retry, write-off and status change made in
          this demo session and restores the original {seedPayments().length} payments.
        </p>
        <div className="mt-4">
          <Button
            variant="ghost"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setResetOpen(true)}
          >
            Reset demo data
          </Button>
        </div>
      </section>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset demo data?</DialogTitle>
            <DialogDescription>
              All 25 payments return to their original state and the retry queue is
              rebuilt. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                onResetDemo();
                setResetOpen(false);
              }}
            >
              Reset demo data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
