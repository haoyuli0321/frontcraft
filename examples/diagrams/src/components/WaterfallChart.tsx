import { revenueBridge } from "../data";
import { formatNumber, formatUsdWhole } from "../lib/format";
import { ChartFigure, DataTable } from "./ChartFigure";

/* Waterfall chart — a start total bridged to an end total by signed
 * contributions (patterns/diagrams.md §9). November revenue $48,200 walks
 * to December $55,530 through four signed bridges.
 * Totals anchor (drawn from the domain floor); bridges float (spanning
 * exactly the running total before and after). Carry lines transport the
 * running total across each gap at its own level, in the dumbbell's
 * connector weight (ink at 0.55, ≥ 3:1). Sign is encoded by fill weight,
 * not hue: increases take the default tint, decreases are hollow, totals
 * are the heaviest marks. One focal bridge (Subscriptions, the largest
 * contribution). Deltas print with an explicit sign; totals print unsigned.
 * Honesty: the walk reconciles exactly — 48,200 + 6,400 + 3,150 − 1,280 −
 * 940 = 55,530 — and every bar declares data-role, data-value, and
 * data-name; every carry declares its running total. */

const VIEW_W = 1000;
const VIEW_H = 500;
const LEFT = 80;
const RIGHT = 960;
const TOP = 40;
const BASE = 420;
const DOMAIN_MAX = 60000;
const PITCH = 144;
const BAR_W = 72;
const FIRST_X = 112;

const y = (v: number) => BASE - (v / DOMAIN_MAX) * (BASE - TOP);
const GRID = [0, 15000, 30000, 45000, 60000];

function signedDollars(cents: number): string {
  const sign = cents >= 0 ? "+" : "−";
  return `${sign}${formatUsdWhole(Math.abs(cents))}`;
}

export function WaterfallChart() {
  /* Running totals, computed from the declared data. A total bar declares
     its own value; a delta bar adds to the previous total. The end total
     is drawn at its declared value, so a walk that did not reconcile
     would show visibly: the last carry would miss the top of the end bar.
     Here it reconciles exactly (see the note under the figure). */
  const running: number[] = [];
  let total = 0;
  for (const bar of revenueBridge) {
    total = bar.role === "total" ? bar.cents : total + bar.cents;
    running.push(total);
  }
  /* running[i] is the total after bar i. For a delta bar, the bar spans
     running[i-1] → running[i]; for a total bar, 0 → running[i]. */

  return (
    <ChartFigure
      id="waterfall-chart"
      title="November to December revenue — waterfall chart"
      description="How November revenue of $48,200 became December revenue of $55,530. Each bridge spans exactly the running total before and after its contribution; the carry lines transport the running total across the gaps."
      note="The walk reconciles exactly: $48,200 + $6,400 + $3,150 − $1,280 − $940 = $55,530. Zero bridges are dropped, never drawn — there are none here."
      table={
        <DataTable
          headers={["Step", "Amount", "Running total"]}
          rows={revenueBridge.map((b, i) => [
            b.name,
            b.role === "total"
              ? formatUsdWhole(b.cents)
              : signedDollars(b.cents),
            formatUsdWhole(running[i]),
          ])}
        />
      }
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-labelledby="waterfall-chart-title waterfall-chart-desc"
      >
        <title id="waterfall-chart-title">
          Revenue walk from November to December
        </title>
        <desc id="waterfall-chart-desc">
          A waterfall chart of revenue. November $48,200, plus Subscriptions
          $6,400, plus Wholesale $3,150, minus Refunds $1,280, minus
          Discounts $940, equals December $55,530.
        </desc>
        {GRID.map((g) => (
          <g key={g}>
            <line
              x1={LEFT}
              y1={y(g)}
              x2={RIGHT}
              y2={y(g)}
              className="stroke-chart-grid"
              strokeWidth={0.8}
            />
            <text
              x={72}
              y={y(g) + 4}
              textAnchor="end"
              className="fill-muted-foreground font-mono text-xs"
            >
              {formatNumber(g)}
            </text>
          </g>
        ))}
        <line
          x1={LEFT}
          y1={BASE}
          x2={RIGHT}
          y2={BASE}
          className="stroke-chart-axis"
          strokeWidth={1}
        />
        <line
          x1={LEFT}
          y1={TOP}
          x2={LEFT}
          y2={BASE}
          className="stroke-chart-axis"
          strokeWidth={1}
        />
        <text
          transform="rotate(-90 20 230)"
          x={20}
          y={230}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-xs"
        >
          REVENUE, USD
        </text>
        {revenueBridge.map((b, i) => {
          const bx = FIRST_X + i * PITCH;
          const prev = i === 0 ? 0 : running[i - 1];
          const top = b.role === "total" ? running[i] : Math.max(prev, running[i]);
          const bottom = b.role === "total" ? 0 : Math.min(prev, running[i]);
          /* y() takes dollars; revenueBridge stores cents — divide by 100
             before scaling, or every bar lands ~100x off the plot. */
          const yTop = Math.round(y(top / 100));
          const yBottom = Math.round(y(bottom / 100));
          const isDecrease = b.role === "delta" && b.cents < 0;
          const fill = b.role === "total"
            ? "fill-chart-total stroke-foreground"
            : b.focal
              ? "fill-chart-1-soft stroke-chart-1"
              : isDecrease
                ? "fill-card stroke-muted-foreground"
                : "fill-chart-bar stroke-muted-foreground";
          return (
            <g key={b.name}>
              <rect
                data-role={b.role}
                data-value={
                  b.role === "total"
                    ? String(b.cents / 100)
                    : `${b.cents >= 0 ? "+" : "-"}${Math.abs(b.cents) / 100}`
                }
                data-name={b.name}
                x={bx}
                y={yTop}
                width={BAR_W}
                height={Math.max(yBottom - yTop, 1)}
                className={fill}
                strokeWidth={1}
              />
              <text
                x={bx + BAR_W / 2}
                y={isDecrease ? yBottom + 16 : yTop - 8}
                textAnchor="middle"
                className="fill-foreground font-mono text-xs"
              >
                {b.role === "total"
                  ? formatUsdWhole(b.cents)
                  : signedDollars(b.cents)}
              </text>
              <text
                x={bx + BAR_W / 2}
                y={440}
                textAnchor="middle"
                className="fill-foreground text-xs font-semibold"
              >
                {b.name}
              </text>
              {i < revenueBridge.length - 1 ? (
                <line
                  data-carry={running[i] / 100}
                  x1={bx + BAR_W}
                  y1={Math.round(y(running[i] / 100))}
                  x2={bx + PITCH}
                  y2={Math.round(y(running[i] / 100))}
                  className="stroke-chart-connector"
                  strokeWidth={1}
                />
              ) : null}
            </g>
          );
        })}
        <g>
          <rect x={80} y={484} width={16} height={8} className="fill-chart-total stroke-foreground" strokeWidth={1} />
          <text x={102} y={492} className="fill-muted-foreground font-mono text-xs">Total</text>
          <rect x={200} y={484} width={16} height={8} className="fill-chart-bar stroke-muted-foreground" strokeWidth={1} />
          <text x={222} y={492} className="fill-muted-foreground font-mono text-xs">Increase</text>
          <rect x={340} y={484} width={16} height={8} className="fill-card stroke-muted-foreground" strokeWidth={1} />
          <text x={362} y={492} className="fill-muted-foreground font-mono text-xs">Decrease</text>
          <rect x={480} y={484} width={16} height={8} className="fill-chart-1-soft stroke-chart-1" strokeWidth={1} />
          <text x={502} y={492} className="fill-muted-foreground font-mono text-xs">Focal bridge</text>
        </g>
      </svg>
    </ChartFigure>
  );
}
