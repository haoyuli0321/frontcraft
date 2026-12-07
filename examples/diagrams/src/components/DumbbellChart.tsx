import { deliveryDays } from "../data";
import { formatOneDecimal } from "../lib/format";
import { ChartFigure, DataTable } from "./ChartFigure";

/* Dumbbell chart — exactly two values whose distance is the message
 * (patterns/diagrams.md §7). Median delivery days by origin, before vs
 * after the routing change of 2026-11-09. One row per origin, two dots on
 * a single shared horizontal scale joined by a hairline.
 * Domain follows the four-case rule: all values ≥ 0, so floor = 0 and ceil
 * rounds up past the largest value (5.8 → 6). The connector is ink at
 * 0.55 (3.19:1 after compositing — the axis hairline at 0.25 is 1.60:1
 * and does not clear 3:1). Dots separate by fill weight, not hue: hollow
 * before, solid focal after. Both endpoints are labelled; labels sit
 * outside the pair, placed by geometry. Rows are ordered by signed change,
 * largest improvement first. */

const VIEW_W = 1000;
const VIEW_H = 500;
const LEFT = 200;
const RIGHT = 960;
const FLOOR = 0;
const CEIL = 6;
const ROWS: Record<number, number> = {
  4: 96,
  5: 96,
  6: 76,
  7: 72,
  8: 68,
};
const PITCH: Record<number, number> = {
  4: 88,
  5: 64,
  6: 64,
  7: 52,
  8: 48,
};

const x = (v: number) => LEFT + ((v - FLOOR) / (CEIL - FLOOR)) * (RIGHT - LEFT);
const TICKS = [0, 1, 2, 3, 4, 5, 6];

export function DumbbellChart() {
  const rowCount = deliveryDays.length;
  const firstY = ROWS[rowCount];
  const pitch = PITCH[rowCount];
  const y = (i: number) => firstY + i * pitch;

  return (
    <ChartFigure
      id="dumbbell-chart"
      title="Median delivery days, before vs after the routing change — dumbbell chart"
      description="Median delivery days per origin before and after the routing change of 2026-11-09. The gap between the two dots is the improvement; the connector is a gap, not a trajectory — it says nothing about what happened between the two measurements."
      note="Domain 0–6 days on one shared scale. Rows ordered by signed change, largest improvement first. A row missing an endpoint would be disclosed, never imputed — every origin here has both."
      table={
        <DataTable
          headers={["Origin", "Before (days)", "After (days)", "Change (days)"]}
          rows={deliveryDays.map((d) => [
            d.origin,
            formatOneDecimal(d.before),
            formatOneDecimal(d.after),
            formatOneDecimal(d.after - d.before),
          ])}
        />
      }
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-labelledby="dumbbell-chart-title dumbbell-chart-desc"
      >
        <title id="dumbbell-chart-title">
          Median delivery days before and after the routing change
        </title>
        <desc id="dumbbell-chart-desc">
          A dumbbell chart of median delivery days for six origins. Every
          origin improved; Ethiopia improved most, from 5.4 to 3.8 days.
        </desc>
        {TICKS.map((t) => (
          <g key={t}>
            <line
              x1={x(t)}
              y1={56}
              x2={x(t)}
              y2={408}
              className="stroke-chart-grid"
              strokeWidth={0.8}
            />
            <text
              x={x(t)}
              y={440}
              textAnchor="middle"
              className="fill-muted-foreground font-mono text-xs"
            >
              {t}
            </text>
          </g>
        ))}
        <line
          x1={LEFT}
          y1={40}
          x2={LEFT}
          y2={420}
          className="stroke-chart-axis"
          strokeWidth={1}
        />
        {deliveryDays.map((d, i) => {
          const xRef = Math.round(x(d.before));
          const xFocal = Math.round(x(d.after));
          const xLeft = Math.min(xRef, xFocal);
          const xRight = Math.max(xRef, xFocal);
          /* Labels sit outside the pair, placed by geometry: the left
             label carries the value of whichever dot is on the left, the
             right label the value of the dot on the right. Keying the
             offsets to start/end instead would put both labels inside
             the pair on every decreasing row. */
          const leftValue = xFocal <= xRef ? d.after : d.before;
          const rightValue = xFocal <= xRef ? d.before : d.after;
          return (
            <g key={d.origin}>
              <line
                data-origin={d.origin}
                data-before={d.before}
                data-after={d.after}
                x1={xRef}
                y1={y(i)}
                x2={xFocal}
                y2={y(i)}
                className="stroke-chart-connector"
                strokeWidth={1}
              />
              <circle
                cx={xRef}
                cy={y(i)}
                r={6}
                className="fill-card stroke-muted-foreground"
                strokeWidth={1.5}
              />
              <circle
                cx={xFocal}
                cy={y(i)}
                r={6}
                className="fill-chart-1 stroke-foreground"
                strokeWidth={1}
              />
              <text
                x={xLeft - 12}
                y={y(i) + 4}
                textAnchor="end"
                className="fill-muted-foreground font-mono text-xs"
              >
                {formatOneDecimal(leftValue)}
              </text>
              <text
                x={xRight + 12}
                y={y(i) + 4}
                className="fill-muted-foreground font-mono text-xs"
              >
                {formatOneDecimal(rightValue)}
              </text>
              <text
                x={188}
                y={y(i) + 4}
                textAnchor="end"
                className="fill-foreground text-xs font-semibold"
              >
                {d.origin}
              </text>
            </g>
          );
        })}
        <text
          x={580}
          y={464}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-xs"
        >
          MEDIAN DELIVERY DAYS
        </text>
        <circle cx={408} cy={488} r={6} className="fill-card stroke-muted-foreground" strokeWidth={1.5} />
        <text x={420} y={492} className="fill-muted-foreground font-mono text-xs">
          Before routing change
        </text>
        <circle cx={596} cy={488} r={6} className="fill-chart-1 stroke-foreground" strokeWidth={1} />
        <text x={608} y={492} className="fill-muted-foreground font-mono text-xs">
          After routing change
        </text>
      </svg>
    </ChartFigure>
  );
}
