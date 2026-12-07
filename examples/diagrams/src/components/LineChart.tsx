import { weeklyOrders } from "../data";
import { formatNumber } from "../lib/format";
import { ChartFigure, DataTable } from "./ChartFigure";

/* Line chart — the page's main trend chart (rules/design-tokens.md §9.1).
 * Weekly orders, 12 points, one series. Stroke 2px --chart-2 (3.66:1 on
 * white — passes as a line); area fill the same hue at 12% opacity.
 * Gridlines 0, 75, 150, 225, 300. Dots and value labels only at the three
 * annotated points (first, lowest, last) — points only where a value is
 * labelled. The value axis includes zero; the line is a polyline, never
 * smoothed, because the data is sampled weekly. */

const VIEW_W = 1000;
const VIEW_H = 500;
const LEFT = 80;
const RIGHT = 960;
const TOP = 40;
const BASE = 420;
const DOMAIN_MAX = 300;

const y = (v: number) => BASE - (v / DOMAIN_MAX) * (BASE - TOP);
const x = (i: number) => LEFT + (i * (RIGHT - LEFT)) / (weeklyOrders.length - 1);

const GRID = [0, 75, 150, 225, 300];
const ANNOTATED = new Set([0, 2, 11]); // first, lowest (W3), last

export function LineChart() {
  const points = weeklyOrders.map((w, i) => `${x(i)},${y(w.orders)}`).join(" ");
  const area = `M${x(0)},${BASE} ` + weeklyOrders.map((w, i) => `L${x(i)},${y(w.orders)}`).join(" ") + ` L${x(weeklyOrders.length - 1)},${BASE} Z`;

  return (
    <ChartFigure
      id="line-chart"
      title="Orders per week — line chart"
      description="Weekly orders rose from 182 to 289 over twelve weeks, with one dip in week 3. The line is the page's main trend chart; bars are not used for a time series."
      table={
        <DataTable
          headers={["Week", "Orders"]}
          rows={weeklyOrders.map((w) => [w.label, formatNumber(w.orders)])}
        />
      }
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-labelledby="line-chart-title line-chart-desc"
      >
        <title id="line-chart-title">Orders per week, Sep 14 to Nov 30</title>
        <desc id="line-chart-desc">
          A line chart of weekly orders for twelve weeks. Orders rise from
          182 in week 1 to 289 in week 12, dipping to 171 in week 3.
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
              {g}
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
        <polygon points={area} className="fill-chart-2-soft" />
        <polyline
          points={points}
          fill="none"
          className="stroke-chart-2"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {weeklyOrders.map((w, i) =>
          ANNOTATED.has(i) ? (
            <g key={w.week}>
              <circle cx={x(i)} cy={y(w.orders)} r={4} className="fill-chart-2" />
              <text
                x={x(i)}
                y={y(w.orders) - 10}
                textAnchor="middle"
                className="fill-muted-foreground font-mono text-xs"
              >
                {formatNumber(w.orders)}
              </text>
            </g>
          ) : null,
        )}
        {weeklyOrders.map((w, i) => (
          <text
            key={w.week}
            x={x(i)}
            y={440}
            textAnchor="middle"
            className="fill-muted-foreground font-mono text-xs"
          >
            {w.label}
          </text>
        ))}
        <text
          x={580}
          y={468}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-xs"
        >
          WEEK STARTING
        </text>
      </svg>
    </ChartFigure>
  );
}
