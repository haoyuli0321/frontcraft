import { bagsByOrigin } from "../data";
import { formatNumber } from "../lib/format";
import { ChartFigure, DataTable } from "./ChartFigure";

/* Bar chart — categorical comparison only (rules/design-tokens.md §9.1).
 * Bags sold by origin, 6 categories. Bar width is exactly 50% of the
 * pitch (55px on a 110px pitch — the single width satisfying both the
 * source's "bar ≥ 50% of pitch" floor and §9.1's "bar ≤ 50% of slot"
 * cap; patterns/diagrams.md §6). Value axis starts at 0 (anti-slop S21);
 * every bar carries its exact value as text. One focal bar (Ethiopia,
 * the largest) in the focal treatment; the rest in muted fill. */

const VIEW_W = 1000;
const VIEW_H = 500;
const LEFT = 80;
const RIGHT = 960;
const TOP = 40;
const BASE = 420;
const DOMAIN_MAX = 1400;
const PITCH = 110;
const BAR_W = 55;
const FIRST_X = 218;

const y = (v: number) => BASE - (v / DOMAIN_MAX) * (BASE - TOP);
const GRID = [0, 350, 700, 1050, 1400];

export function BarChart() {
  return (
    <ChartFigure
      id="bar-chart"
      title="Bags sold by origin — bar chart"
      description="Bags sold per origin, October–November 2026. Bars compare discrete categories; the value axis starts at 0, so bar heights are proportional to the values."
      note="Bars are for categorical comparison only. The same data as a time series would be a line chart, not bars."
      table={
        <DataTable
          headers={["Origin", "Bags"]}
          rows={bagsByOrigin.map((b) => [b.origin, formatNumber(b.bags)])}
        />
      }
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-labelledby="bar-chart-title bar-chart-desc"
      >
        <title id="bar-chart-title">Bags sold by origin, October to November</title>
        <desc id="bar-chart-desc">
          A bar chart of bags sold for six origins. Ethiopia leads with
          1,240 bags; Sumatra is lowest with 512. The axis starts at 0.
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
        {bagsByOrigin.map((b, i) => {
          const bx = FIRST_X + i * PITCH;
          const focal = i === 0;
          return (
            <g key={b.origin}>
              <rect
                x={bx}
                y={y(b.bags)}
                width={BAR_W}
                height={BASE - y(b.bags)}
                className={focal ? "fill-chart-1-soft stroke-chart-1" : "fill-chart-bar stroke-muted-foreground"}
                strokeWidth={1}
              />
              <text
                x={bx + BAR_W / 2}
                y={y(b.bags) - 8}
                textAnchor="middle"
                /* Value labels stay foreground on every bar including the
                   focal one: --chart-1 is 3.59:1, which passes as a line
                   (3:1) but not as 12px text (4.5:1). The focal bar is
                   marked by its stroke and fill, not by dyed text. */
                className="fill-foreground font-mono text-xs"
              >
                {formatNumber(b.bags)}
              </text>
              <text
                x={bx + BAR_W / 2}
                y={440}
                textAnchor="middle"
                className="fill-foreground text-xs font-semibold"
              >
                {b.origin}
              </text>
            </g>
          );
        })}
      </svg>
    </ChartFigure>
  );
}
