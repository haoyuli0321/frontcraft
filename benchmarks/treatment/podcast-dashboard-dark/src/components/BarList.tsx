/* A data bar list: one labelled row per item, each with a proportional bar
   and the value stated in text. The bar is a second rendering of numbers
   that are already in the row text (aria-hidden), never the only copy of
   the data. The bar width is data — the item's share of the largest value
   in the list — so it is set with an inline style on purpose: no Tailwind
   arbitrary value can express a computed percentage, and the width is not
   a layout size. Bars use --chart-2, the same data colour as the main
   chart's line, so the near-white --primary stays reserved for links and primary
   actions; no shadow, no gradient, no card around the list. */
export interface BarRow {
  key: string;
  label: string;
  value: string;
  pct: number; // 0–100, share of the largest value in the list
}

export function BarList({ rows }: { rows: BarRow[] }) {
  return (
    <dl className="divide-y divide-border border-y border-border">
      {rows.map((row) => (
        <div key={row.key} className="py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <dt className="text-sm font-medium text-foreground">{row.label}</dt>
            <dd className="text-sm tabular-nums text-foreground">{row.value}</dd>
          </div>
          <div aria-hidden="true" className="mt-2 h-2 w-full rounded-sm bg-muted">
            <div
              className="h-2 rounded-sm bg-chart-2"
              style={{ width: `${Math.max(0, Math.min(100, row.pct))}%` }}
            />
          </div>
        </div>
      ))}
    </dl>
  );
}
