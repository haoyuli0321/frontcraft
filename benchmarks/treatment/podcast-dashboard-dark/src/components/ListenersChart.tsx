import type { DayListeners } from "../data";
import { formatNumber } from "../data";

/* Listeners per day — a line/area chart (rules/design-tokens.md §9.1:
   a time series shown as the page's main chart is a line or area chart,
   never a thick saturated bar chart). One series, --chart-2 (dark,
   8.00:1 on background as a line, §9.2), 2px stroke, area fill of the same
   hue at 12% opacity, 1px --border gridlines, 12px --muted-foreground
   axis labels. The value axis starts at 0 (0–6,000, gridlines every
   1,000) so the line's height is honest; a line chart needs no
   truncation and gets none. Values are labelled at the first, last,
   and highest points — every point when the range is 10 days or
   fewer — and the chart's aria-label states the axis starts at 0. */
export function ListenersChart({
  days,
  rangeLabel,
}: {
  days: DayListeners[];
  rangeLabel: string;
}) {
  const width = 720;
  const height = 260;
  const baseline = 220;
  const top = 32;
  const left = 48;
  const right = 8;
  const axisMin = 0;
  const axisMax = 6000;
  const scale = (value: number) =>
    ((value - axisMin) / (axisMax - axisMin)) * (baseline - top);
  const y = (value: number) => baseline - scale(value);
  const x = (index: number) =>
    days.length <= 1
      ? left
      : left + (index / (days.length - 1)) * (width - left - right);

  const gridlines = [0, 1000, 2000, 3000, 4000, 5000, 6000];
  const points = days.map((day, index) => ({ day, x: x(index), y: y(day.listeners) }));
  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${baseline} L${points[0].x.toFixed(1)},${baseline} Z`;

  /* Value labels: every point when the range is 10 days or fewer,
     otherwise first / last / highest. The first label is left-anchored
     and the last one right-anchored — a centred label on the first or
     last point collides with the y-axis labels (first point) or is
     clipped by the SVG edge (last point). */
  const labelAnchor = (index: number): "start" | "middle" | "end" =>
    index === 0 ? "start" : index === days.length - 1 ? "end" : "middle";
  const labelX = (p: { x: number }, index: number) =>
    index === 0 ? p.x + 8 : index === days.length - 1 ? p.x - 8 : p.x;
  const maxPoint = points.reduce((a, b) => (b.day.listeners > a.day.listeners ? b : a), points[0]);
  const labelAll = days.length <= 10;
  const labelled = new Set<number>();
  if (labelAll) {
    points.forEach((_, i) => labelled.add(i));
  } else {
    labelled.add(0);
    labelled.add(days.length - 1);
    labelled.add(points.indexOf(maxPoint));
  }
  const dateLabels = [points[0], points[Math.floor((points.length - 1) / 2)], points[points.length - 1]];

  const first = days[0];
  const last = days[days.length - 1];
  const lowest = days.reduce((a, b) => (b.listeners < a.listeners ? b : a), days[0]);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Line chart of listeners per day, ${rangeLabel}. The axis starts at 0 listeners. Highest day ${maxPoint.day.date} with ${formatNumber(maxPoint.day.listeners)} listeners; lowest day ${lowest.date} with ${formatNumber(lowest.listeners)} listeners.`}
      className="h-auto w-full"
    >
      {gridlines.map((value) => (
        <g key={value}>
          <line
            x1={left}
            x2={width - right}
            y1={y(value)}
            y2={y(value)}
            className="stroke-border"
            strokeWidth="1"
          />
          <text
            x={left - 8}
            y={y(value) + 4}
            textAnchor="end"
            className="fill-muted-foreground text-xs"
          >
            {formatNumber(value)}
          </text>
        </g>
      ))}
      <path d={areaPath} className="fill-chart-2" fillOpacity="0.12" />
      <path
        d={linePath}
        fill="none"
        className="stroke-chart-2"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {points.map((p, index) =>
        labelled.has(index) ? (
          <g key={p.day.date}>
            <circle cx={p.x} cy={p.y} r="3" className="fill-chart-2" />
            <text
              x={labelX(p, index)}
              y={p.y - 10}
              textAnchor={labelAnchor(index)}
              className="fill-foreground text-xs"
            >
              {formatNumber(p.day.listeners)}
            </text>
          </g>
        ) : null,
      )}
      {dateLabels.map((p, i) => (
        <text
          key={p.day.date}
          x={i === 0 ? p.x : i === dateLabels.length - 1 ? p.x - 8 : p.x}
          y={baseline + 20}
          textAnchor={i === 0 ? "start" : i === dateLabels.length - 1 ? "end" : "middle"}
          className="fill-muted-foreground text-xs"
        >
          {p.day.date.slice(5)}
        </text>
      ))}
      <text x={left} y={baseline + 38} className="fill-muted-foreground text-xs">
        {first.date} – {last.date}
      </text>
    </svg>
  );
}
