import { useId, useState } from "react";
import type { Episode, ShowSettings } from "../data";
import { formatNumber, formatUsd, totalPlays, totalRevenueCents } from "../data";
import { Button } from "../components/ui/button";
import {
  Dialog,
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

/* Settings (patterns L4): sectioned definition lists, not card grids.
   One Save button per section, disabled until something changes.
   Danger zone last, with a confirmation Dialog before the demo data
   is reset. Every input has a visible label, an id, an aria-describedby
   hint, and aria-invalid when it has an error. */

function Section({
  title,
  description,
  children,
  onSave,
  dirty,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  onSave: () => void;
  dirty: boolean;
}) {
  return (
    <section className="border-b py-6 first:pt-0 last:border-b-0">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <div className="mt-4">{children}</div>
      <div className="mt-4 flex justify-end">
        <Button onClick={onSave} disabled={!dirty}>
          Save changes
        </Button>
      </div>
    </section>
  );
}

export function SettingsView({
  settings,
  episodes,
  onSave,
  onResetDemo,
}: {
  settings: ShowSettings;
  episodes: Episode[];
  onSave: (next: ShowSettings) => void;
  onResetDemo: () => void;
}) {
  const [showDraft, setShowDraft] = useState({ showName: settings.showName, slug: settings.slug });
  const [notifyDraft, setNotifyDraft] = useState({
    emailDigest: settings.emailDigest,
    subscriberAlerts: settings.subscriberAlerts,
  });
  const [payoutDraft, setPayoutDraft] = useState({
    currency: settings.currency,
    payoutSchedule: settings.payoutSchedule,
  });
  const [nameError, setNameError] = useState<string | null>(null);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const nameId = useId();
  const slugId = useId();
  const digestId = useId();
  const alertsId = useId();
  const currencyId = useId();
  const scheduleId = useId();

  const showDirty =
    showDraft.showName !== settings.showName || showDraft.slug !== settings.slug;
  const notifyDirty =
    notifyDraft.emailDigest !== settings.emailDigest ||
    notifyDraft.subscriberAlerts !== settings.subscriberAlerts;
  const payoutDirty =
    payoutDraft.currency !== settings.currency ||
    payoutDraft.payoutSchedule !== settings.payoutSchedule;

  /* Demo-data summary, computed from the episode list: what every figure
     in this console is built from. */
  const publishedCount = episodes.filter((e) => e.status === "published").length;
  const scheduledCount = episodes.filter((e) => e.status === "scheduled").length;
  const draftCount = episodes.filter((e) => e.status === "draft").length;
  const dates = episodes.map((e) => e.published).sort();
  const firstDate = dates[0] ?? "—";
  const lastDate = dates[dates.length - 1] ?? "—";

  function saveShow() {
    let valid = true;
    if (showDraft.showName.trim() === "") {
      setNameError("Enter a show name.");
      valid = false;
    } else {
      setNameError(null);
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(showDraft.slug)) {
      setSlugError("Use lowercase letters, numbers, and hyphens only, for example the-long-listen.");
      valid = false;
    } else {
      setSlugError(null);
    }
    if (!valid) return;
    onSave({ ...settings, showName: showDraft.showName.trim(), slug: showDraft.slug });
  }

  return (
    <div className="max-w-3xl">
      <div>
        <h1 className="text-22 font-semibold text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Show details, notifications, and payouts for The Long Listen.
        </p>
      </div>

      <Section
        title="Show"
        description="How your show appears on its public page."
        dirty={showDirty}
        onSave={saveShow}
      >
        <dl>
          {/* arbitrary: grid-cols-[240px_1fr] — definition-list label column is a fixed
              240px per patterns/layouts.md L4; no scale step expresses a fixed px column. */}
          <div className="grid grid-cols-1 gap-1 border-t py-4 first:border-t-0 first:pt-0 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium text-foreground">
              Show name
              <p className="mt-1 font-normal text-muted-foreground">
                Shown on the public page and in episode lists.
              </p>
            </dt>
            <dd>
              <Input
                id={nameId}
                value={showDraft.showName}
                onChange={(event) => setShowDraft({ ...showDraft, showName: event.target.value })}
                aria-describedby={nameError ? `${nameId}-error` : `${nameId}-hint`}
                aria-invalid={Boolean(nameError)}
              />
              {nameError ? (
                <p id={`${nameId}-error`} role="alert" className="mt-1 text-sm font-medium text-destructive">
                  {nameError}
                </p>
              ) : (
                <p id={`${nameId}-hint`} className="mt-1 text-sm text-muted-foreground">
                  The name listeners see.
                </p>
              )}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 border-t py-4 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium text-foreground">
              Public slug
              <p className="mt-1 font-normal text-muted-foreground">
                The address of the public page: podmetrics.demo/shows/…
              </p>
            </dt>
            <dd>
              <Input
                id={slugId}
                value={showDraft.slug}
                onChange={(event) => setShowDraft({ ...showDraft, slug: event.target.value })}
                aria-describedby={slugError ? `${slugId}-error` : `${slugId}-hint`}
                aria-invalid={Boolean(slugError)}
              />
              {slugError ? (
                <p id={`${slugId}-error`} role="alert" className="mt-1 text-sm font-medium text-destructive">
                  {slugError}
                </p>
              ) : (
                <p id={`${slugId}-hint`} className="mt-1 text-sm text-muted-foreground">
                  Lowercase letters, numbers, and hyphens only.
                </p>
              )}
            </dd>
          </div>
        </dl>
      </Section>

      <Section
        title="Notifications"
        description="What Podmetrics tells you, and how often."
        dirty={notifyDirty}
        onSave={() => onSave({ ...settings, ...notifyDraft })}
      >
        <dl>
          <div className="grid grid-cols-1 gap-1 border-t py-4 first:border-t-0 first:pt-0 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium text-foreground">
              <label htmlFor={digestId}>Weekly email digest</label>
              <p className="mt-1 font-normal text-muted-foreground">
                Plays, listeners, and revenue for the week, every Monday.
              </p>
            </dt>
            <dd className="flex items-center md:justify-end">
              <Switch
                id={digestId}
                checked={notifyDraft.emailDigest}
                onCheckedChange={(checked) =>
                  setNotifyDraft({ ...notifyDraft, emailDigest: checked })
                }
              />
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 border-t py-4 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium text-foreground">
              <label htmlFor={alertsId}>New subscriber alerts</label>
              <p className="mt-1 font-normal text-muted-foreground">
                An email each time the show gains a subscriber.
              </p>
            </dt>
            <dd className="flex items-center md:justify-end">
              <Switch
                id={alertsId}
                checked={notifyDraft.subscriberAlerts}
                onCheckedChange={(checked) =>
                  setNotifyDraft({ ...notifyDraft, subscriberAlerts: checked })
                }
              />
            </dd>
          </div>
        </dl>
      </Section>

      <Section
        title="Payouts"
        description="How revenue is paid out."
        dirty={payoutDirty}
        onSave={() => onSave({ ...settings, ...payoutDraft })}
      >
        <dl>
          <div className="grid grid-cols-1 gap-1 border-t py-4 first:border-t-0 first:pt-0 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium text-foreground">
              <label htmlFor={currencyId}>Payout currency</label>
            </dt>
            <dd>
              <Select
                value={payoutDraft.currency}
                onValueChange={(value) =>
                  setPayoutDraft({ ...payoutDraft, currency: value as ShowSettings["currency"] })
                }
              >
                <SelectTrigger id={currencyId}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD — US dollar</SelectItem>
                  <SelectItem value="EUR">EUR — Euro</SelectItem>
                  <SelectItem value="GBP">GBP — British pound</SelectItem>
                </SelectContent>
              </Select>
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 border-t py-4 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium text-foreground">
              <label htmlFor={scheduleId}>Payout schedule</label>
            </dt>
            <dd>
              <Select
                value={payoutDraft.payoutSchedule}
                onValueChange={(value) =>
                  setPayoutDraft({
                    ...payoutDraft,
                    payoutSchedule: value as ShowSettings["payoutSchedule"],
                  })
                }
              >
                <SelectTrigger id={scheduleId}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </dd>
          </div>
        </dl>
      </Section>

      {/* Demo data — what the figures in this console are computed from. */}
      <section className="border-b py-6">
        <h2 className="text-sm font-semibold text-foreground">Demo data</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every figure in this console is computed from the demo episode list
          below. No live service is involved.
        </p>
        <dl className="mt-4">
          <div className="grid grid-cols-1 gap-1 border-t py-4 first:border-t-0 first:pt-0 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium text-foreground">
              Episodes in the demo data
            </dt>
            <dd className="text-sm text-foreground">
              {episodes.length} episodes: {publishedCount} published,{" "}
              {scheduledCount} scheduled, {draftCount} draft
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 border-t py-4 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium text-foreground">Publish dates</dt>
            <dd className="text-sm tabular-nums text-foreground">
              {firstDate} to {lastDate}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 border-t py-4 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium text-foreground">Total plays</dt>
            <dd className="text-sm tabular-nums text-foreground">
              {formatNumber(totalPlays(episodes))}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 border-t py-4 md:grid-cols-[240px_1fr] md:gap-4">
            <dt className="text-sm font-medium text-foreground">Total revenue</dt>
            <dd className="text-sm tabular-nums text-foreground">
              {formatUsd(totalRevenueCents(episodes))}
            </dd>
          </div>
        </dl>
      </section>

      {/* Danger zone — last section, red border, confirmation dialog. */}
      <section className="mt-6 rounded-lg border border-destructive/30 p-4">
        <h2 className="text-sm font-semibold text-destructive">Danger zone</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Resetting the demo data restores the original 8 episodes and settings.
          Episodes you added or deleted come back; changes you saved are lost.
        </p>
        <div className="mt-4 flex justify-end">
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
              The original 8 episodes and settings are restored. Episodes you
              added are removed, episodes you deleted come back, and saved
              settings return to their defaults.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setResetOpen(false);
                onResetDemo();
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
