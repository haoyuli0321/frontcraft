import { useState } from "react";
import type { DayListeners, Episode } from "../data";
import {
  formatDeltaPct,
  formatNumber,
  formatUsd,
  publishedEpisodes,
  revenueByMonth,
  totalListeners,
  totalPlays,
  totalRevenueCents,
} from "../data";
import { ListenersChart } from "../components/ListenersChart";
import { Sparkline } from "../components/Sparkline";
import { BarList } from "../components/BarList";
import { Button } from "../components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { cn } from "../lib/utils";

type RangeDays = 7 | 30 | 90;

const RANGES: Array<{ days: RangeDays; label: string }> = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

export function OverviewView({
  episodes,
  dailyListeners,
  onViewEpisodes,
}: {
  episodes: Episode[];
  dailyListeners: DayListeners[];
  onViewEpisodes: () => void;
}) {
  const [range, setRange] = useState<RangeDays>(30);
  const published = publishedEpisodes(episodes);
  const top = [...published].sort((a, b) => b.plays - a.plays).slice(0, 5);

  /* The selected range and the equal-length period before it — both
     computed from the 180-day daily series, so every delta below is a
     real comparison, not a hard-coded percentage. */
  const rangeDays = dailyListeners.slice(dailyListeners.length - range);
  const priorDays = dailyListeners.slice(
    dailyListeners.length - range * 2,
    dailyListeners.length - range,
  );
  const rangeListeners = rangeDays.reduce((sum, d) => sum + d.listeners, 0);
  const priorListeners = priorDays.reduce((sum, d) => sum + d.listeners, 0);
  const listenersDeltaPct =
    priorListeners > 0
      ? ((rangeListeners - priorListeners) / priorListeners) * 100
      : 0;
  const averagePerDay = Math.round(rangeListeners / rangeDays.length);
  const averageDelta =
    averagePerDay - Math.round(priorListeners / priorDays.length);

  const months = revenueByMonth(episodes);
  const totalRevenue = totalRevenueCents(episodes);
  const total = totalPlays(episodes);
  const topPlays = top.reduce((sum, e) => sum + e.plays, 0);
  const topShare = total > 0 ? Math.round((topPlays / total) * 100) : 0;
  const bestCompletion = [...published]
    .filter((e) => e.completionPct !== null)
    .sort((a, b) => (b.completionPct ?? 0) - (a.completionPct ?? 0))[0];
  const maxMonthCents = months.length > 0 ? Math.max(...months.map((m) => m.cents)) : 0;
  const monthRows = months.map((row) => ({
    key: row.month,
    label: row.month,
    value: `${formatUsd(row.cents)} · ${totalRevenue > 0 ? Math.round((row.cents / totalRevenue) * 100) : 0}% of total revenue`,
    pct: maxMonthCents > 0 ? (row.cents / maxMonthCents) * 100 : 0,
  }));
  /* Average revenue per 1,000 plays, all published episodes — the
     trend context for the total-revenue KPI. In cents, so formatUsd
     renders it: $8.51, not $8.510000000000001. */
  const totalListenersCount = totalListeners(episodes);
  const revenuePerThousandCents =
    total > 0 ? Math.round((totalRevenue / total) * 1000) : 0;
  const rangeLabel = `last ${range} days`;

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-22 font-semibold text-foreground">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          How The Long Listen is performing. All figures are demo data.
        </p>
        {/* Time range — a real segmented control: switching it re-slices
            the daily series, so the KPIs, the sparkline, and the main
            chart all change with it. */}
        <div
          role="group"
          aria-label="Time range"
          className="mt-4 inline-flex rounded-md border"
        >
          {RANGES.map((option) => {
            const active = range === option.days;
            return (
              <button
                key={option.days}
                type="button"
                aria-pressed={active}
                onClick={() => setRange(option.days)}
                className={cn(
                  "h-9 min-h-11 px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                  option.days === 7 && "rounded-l-md",
                  option.days === 90 && "rounded-r-md",
                  option.days !== 7 && "border-l",
                  active
                    ? "bg-muted font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary — one bordered panel, definition list, all values computed.
          Every KPI carries trend context (§9.3): the two listener KPIs
          carry a delta against the prior equal-length period (sign,
          value, and period) plus a sparkline; the episode KPIs carry one
          computed sentence each. */}
      <section aria-label="Summary" className="min-w-0 rounded-lg border bg-card">
        <dl className="grid grid-cols-2 md:grid-cols-4">
          <div className="border-b p-4 md:border-b-0 md:border-r">
            <dt className="text-xs font-medium text-muted-foreground">
              Listeners, {rangeLabel}
            </dt>
            <dd className="mt-1 text-22 font-semibold tabular-nums text-foreground">
              {formatNumber(rangeListeners)}
            </dd>
            <dd className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Sparkline values={rangeDays.map((d) => d.listeners)} />
              <span>
                {listenersDeltaPct >= 0 ? "↑" : "↓"}{" "}
                {formatDeltaPct(listenersDeltaPct)} vs prior {range} days
              </span>
            </dd>
          </div>
          <div className="border-b p-4 md:border-b-0 md:border-r">
            <dt className="text-xs font-medium text-muted-foreground">Average per day</dt>
            <dd className="mt-1 text-22 font-semibold tabular-nums text-foreground">
              {formatNumber(averagePerDay)}
            </dd>
            <dd className="mt-1 text-xs text-muted-foreground">
              {averageDelta >= 0 ? "↑" : "↓"}{" "}
              {formatNumber(Math.abs(averageDelta))} a day vs prior {range}{" "}
              days
            </dd>
          </div>
          <div className="border-b p-4 md:border-b-0 md:border-r">
            <dt className="text-xs font-medium text-muted-foreground">Total plays</dt>
            <dd className="mt-1 text-22 font-semibold tabular-nums text-foreground">
              {formatNumber(total)}
            </dd>
            <dd className="mt-1 text-xs text-muted-foreground">
              Top 5 episodes account for {topShare}% of all plays
            </dd>
          </div>
          <div className="p-4">
            <dt className="text-xs font-medium text-muted-foreground">Total revenue</dt>
            <dd className="mt-1 text-22 font-semibold tabular-nums text-foreground">
              {formatUsd(totalRevenue)}
            </dd>
            <dd className="mt-1 text-xs text-muted-foreground">
              {formatUsd(revenuePerThousandCents)} per 1,000 plays
              on average, across {formatNumber(totalListenersCount)} listeners
            </dd>
          </div>
        </dl>
      </section>

      {/* Listeners chart — line/area, not bars (§9.1). */}
      <section aria-label={`Listeners, ${rangeLabel}`} className="min-w-0">
        <h2 className="text-sm font-semibold text-foreground">Listeners per day</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {formatNumber(rangeListeners)} listeners in the {rangeLabel} ·{" "}
          {formatNumber(averagePerDay)} a day on average. The axis starts
          at 0, so the line's height is proportional to the values.
        </p>
        <div className="mt-4 rounded-lg border bg-card p-4">
          <ListenersChart days={rangeDays} rangeLabel={rangeLabel} />
        </div>
      </section>

      {/* Top episodes */}
      <section aria-label="Top episodes" className="min-w-0">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-sm font-semibold text-foreground">Top episodes</h2>
          <Button variant="link" size="sm" className="h-auto px-0" onClick={onViewEpisodes}>
            View all episodes
          </Button>
        </div>
        <div className="mt-4 overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableCaption className="sr-only">
              The five most-played published episodes, with plays, completion, and revenue.
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Episode</TableHead>
                <TableHead scope="col" className="text-right">Plays</TableHead>
                <TableHead scope="col" className="text-right">Completion</TableHead>
                <TableHead scope="col" className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {top.map((episode) => (
                <TableRow key={episode.id}>
                  <TableCell className="font-medium">{episode.title}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatNumber(episode.plays)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {episode.completionPct !== null ? `${episode.completionPct}%` : "—"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatUsd(episode.revenueCents)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {top.length > 0 && bestCompletion && (
          <p className="mt-3 text-sm text-muted-foreground">
            The five episodes above account for {topShare}% of all{" "}
            {formatNumber(total)} plays. The most-played episode, “
            {top[0].title}”, has {formatNumber(top[0].plays)} plays; the
            highest completion is {bestCompletion.completionPct}% for “
            {bestCompletion.title}”.
          </p>
        )}
      </section>

      {/* Revenue by month — bar list, not a second table: one row per month,
          bar sized by revenue, value and share of the total in text. */}
      <section aria-label="Revenue by month" className="min-w-0">
        <h2 className="text-sm font-semibold text-foreground">Revenue by month</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Monthly revenue as a share of the {formatUsd(totalRevenue)} total.
        </p>
        <div className="mt-4">
          <BarList rows={monthRows} />
        </div>
      </section>
    </div>
  );
}
