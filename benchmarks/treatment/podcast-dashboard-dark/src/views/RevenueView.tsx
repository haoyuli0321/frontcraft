import type { Episode } from "../data";
import {
  formatNumber,
  formatUsd,
  publishedEpisodes,
  revenueByMonth,
  revenuePerThousandPlays,
  totalRevenueCents,
} from "../data";
import { BarList } from "../components/BarList";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";

export function RevenueView({ episodes }: { episodes: Episode[] }) {
  const published = [...publishedEpisodes(episodes)].sort(
    (a, b) => b.revenueCents - a.revenueCents,
  );
  const total = totalRevenueCents(episodes);
  const average = published.length > 0 ? total / published.length : 0;
  const months = revenueByMonth(episodes);
  const maxRevenue = published.length > 0 ? published[0].revenueCents : 0;
  /* Shares are rounded per row, so the six rounded shares sum to 101% —
     each row's own percentage is exact, the total is a rounding artefact. */
  const shareRows = published.map((episode) => ({
    key: episode.id,
    label: episode.title,
    value: `${formatUsd(episode.revenueCents)} · ${total > 0 ? Math.round((episode.revenueCents / total) * 100) : 0}% of total revenue`,
    pct: maxRevenue > 0 ? (episode.revenueCents / maxRevenue) * 100 : 0,
  }));
  /* Best and worst revenue per 1,000 plays, computed — the prose below the
     table used to name the best episode as a hard-coded sentence. */
  const byRate = [...published].sort(
    (a, b) => revenuePerThousandPlays(a) - revenuePerThousandPlays(b),
  );
  const lowestRate = byRate[0];
  const highestRate = byRate[byRate.length - 1];

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-22 font-semibold text-foreground">Revenue</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          What each episode has earned. All figures are demo data.
        </p>
      </div>

      {/* Summary — definition list, all values computed. */}
      <section aria-label="Revenue summary" className="min-w-0">
        <h2 className="text-sm font-semibold text-foreground">Summary</h2>
        <dl className="mt-4 divide-y divide-border border-y border-border">
          {/* arbitrary: grid-cols-[200px_1fr] — definition-list label column is a fixed
              200px (the longest label, "Average per published episode", needs it);
              no scale step expresses a fixed px label column. */}
          <div className="grid grid-cols-[200px_1fr] gap-4 py-3">
            <dt className="text-sm font-medium text-foreground">Total revenue</dt>
            <dd className="text-sm tabular-nums text-foreground">{formatUsd(total)}</dd>
          </div>
          <div className="grid grid-cols-[200px_1fr] gap-4 py-3">
            <dt className="text-sm font-medium text-foreground">Average per published episode</dt>
            <dd className="text-sm tabular-nums text-foreground">{formatUsd(Math.round(average))}</dd>
          </div>
          {months.map((row) => (
            <div key={row.month} className="grid grid-cols-[200px_1fr] gap-4 py-3">
              <dt className="text-sm font-medium text-foreground">{row.month}</dt>
              <dd className="text-sm tabular-nums text-foreground">
                {formatUsd(row.cents)} ·{" "}
                {total > 0 ? Math.round((row.cents / total) * 100) : 0}% of total
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Revenue table */}
      <section aria-label="Revenue by episode" className="min-w-0">
        <h2 className="text-sm font-semibold text-foreground">Revenue by episode</h2>
        <div className="mt-4 overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableCaption className="sr-only">
              Published episodes by revenue, highest first, with revenue per
              1,000 plays.
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Episode</TableHead>
                <TableHead scope="col">Published</TableHead>
                <TableHead scope="col" className="text-right">Plays</TableHead>
                <TableHead scope="col" className="text-right">Revenue</TableHead>
                <TableHead scope="col" className="text-right">$ / 1,000 plays</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {published.map((episode) => (
                <TableRow key={episode.id}>
                  <TableCell className="font-medium">{episode.title}</TableCell>
                  <TableCell className="tabular-nums">{episode.published}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatNumber(episode.plays)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatUsd(episode.revenueCents)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatUsd(Math.round(revenuePerThousandPlays(episode) * 100))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Revenue per 1,000 plays is revenue divided by plays, times 1,000.
          {published.length > 0 && lowestRate && highestRate && (
            <>
              {" "}
              It ranges from{" "}
              {formatUsd(Math.round(revenuePerThousandPlays(lowestRate) * 100))}{" "}
              for “{lowestRate.title}” to{" "}
              {formatUsd(Math.round(revenuePerThousandPlays(highestRate) * 100))}{" "}
              for “{highestRate.title}”.
            </>
          )}
        </p>
      </section>

      {/* Revenue share by episode — bar list: each published episode's share
          of the total, highest first. */}
      <section aria-label="Revenue share by episode" className="min-w-0">
        <h2 className="text-sm font-semibold text-foreground">
          Revenue share by episode
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {published.length === 0
            ? "No published episodes yet, so there is no revenue to share out."
            : `Each published episode's share of the ${formatUsd(total)} total, highest first.`}
        </p>
        {published.length > 0 && (
          <div className="mt-4">
            <BarList rows={shareRows} />
          </div>
        )}
      </section>
    </div>
  );
}
