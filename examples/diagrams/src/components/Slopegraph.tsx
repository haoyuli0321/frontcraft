import { channelOrders } from "../data";
import { formatNumber } from "../lib/format";
import { ChartFigure, DataTable } from "./ChartFigure";

/* Slopegraph — change between exactly two states (patterns/diagrams.md §8).
 * Monthly orders by channel, October vs November 2026. Two vertical axis
 * rules at x=320 and x=680; the 360px run against a 380px height keeps the
 * steepest slope at 35° and the flattest at 4°. Both axes share one scale,
 * one unit, and one origin (domain 200–1,500, stated in the note); a
 * slopegraph's parent include-zero rule does not bind here because moving
 * the origin leaves every slope unchanged when both axes move together.
 * Colour: one focal series (Pop-up, the channel that fell by more than a
 * quarter) at 2.4px in --chart-1; the rest an ink opacity ramp 0.80 → 0.62
 * ordered by the October value, floor 0.53 (3.03:1). Focus is carried by
 * stroke weight, not tone. Labels stay ink (names) and muted (values) on
 * every series including the focal one. Every visible string is bound to a
 * data attribute stating the same thing; no transform on any bound element. */

const VIEW_W = 1000;
const VIEW_H = 500;
const AXIS_FROM = 320;
const AXIS_TO = 680;
const TOP = 40;
const BASE = 420;
const DOMAIN_LO = 200;
const DOMAIN_HI = 1500;

const y = (v: number) =>
  BASE - ((v - DOMAIN_LO) / (DOMAIN_HI - DOMAIN_LO)) * (BASE - TOP);

/* Ink ramp, ordered by the October value (descending). */
const RAMP = [0.8, 0.74, 0.7, 0.66, 0.64, 0.62];

export function Slopegraph() {
  const focal = "Pop-up";
  return (
    <ChartFigure
      id="slopegraph"
      title="Orders by channel, October vs November — slopegraph"
      description="Monthly orders per channel before and after the November site relaunch. Read direction (up or down), steepness (how fast), and crossings (who overtook whom). The straight line is a connector, not a trajectory: it says nothing about the path between the two months."
      note="Domain 200–1,500 orders on both axes. Rows ordered by October value. Focal: Pop-up, the only channel that fell by more than a quarter (296 → 214, −27.7%)."
      table={
        <DataTable
          headers={["Channel", "October", "November", "Change"]}
          rows={channelOrders.map((c) => [
            c.channel,
            formatNumber(c.before),
            formatNumber(c.after),
            `${c.after >= c.before ? "+" : ""}${formatNumber(c.after - c.before)}`,
          ])}
        />
      }
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-labelledby="slopegraph-title slopegraph-desc"
      >
        <title id="slopegraph-title">
          Orders by channel, October versus November
        </title>
        <desc id="slopegraph-desc">
          A slopegraph of monthly orders for six channels. Five channels
          rise from October to November; Pop-up falls from 296 to 214.
        </desc>
        <line
          x1={AXIS_FROM}
          y1={TOP}
          x2={AXIS_FROM}
          y2={BASE}
          className="stroke-chart-axis"
          strokeWidth={1}
        />
        <line
          x1={AXIS_TO}
          y1={TOP}
          x2={AXIS_TO}
          y2={BASE}
          className="stroke-chart-axis"
          strokeWidth={1}
        />
        <text
          data-axis="from"
          data-state="OCTOBER"
          x={AXIS_FROM}
          y={440}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-xs"
        >
          OCTOBER
        </text>
        <text
          data-axis="to"
          data-state="NOVEMBER"
          x={AXIS_TO}
          y={440}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-xs"
        >
          NOVEMBER
        </text>
        {channelOrders.map((c, i) => {
          const isFocal = c.channel === focal;
          const yFrom = y(c.before);
          const yTo = y(c.after);
          return (
            <g key={c.channel}>
              <line
                data-series={c.channel}
                data-from={c.before}
                data-to={c.after}
                x1={AXIS_FROM}
                y1={yFrom}
                x2={AXIS_TO}
                y2={yTo}
                className={isFocal ? "stroke-chart-1" : "stroke-foreground"}
                strokeOpacity={isFocal ? 1 : RAMP[i]}
                strokeWidth={isFocal ? 2.4 : 1.2}
              />
              <circle
                cx={AXIS_FROM}
                cy={yFrom}
                r={isFocal ? 4 : 3}
                className={isFocal ? "fill-chart-1" : "fill-foreground"}
                fillOpacity={isFocal ? 1 : RAMP[i]}
              />
              <circle
                cx={AXIS_TO}
                cy={yTo}
                r={isFocal ? 4 : 3}
                className={isFocal ? "fill-chart-1" : "fill-foreground"}
                fillOpacity={isFocal ? 1 : RAMP[i]}
              />
              <text
                data-series={c.channel}
                data-end="from"
                data-role="name"
                x={260}
                y={yFrom + 4}
                textAnchor="end"
                className="fill-foreground text-xs font-semibold"
              >
                {c.channel}
              </text>
              <text
                data-series={c.channel}
                data-end="from"
                x={304}
                y={yFrom + 4}
                textAnchor="end"
                className="fill-muted-foreground font-mono text-xs"
              >
                {formatNumber(c.before)}
              </text>
              <text
                data-series={c.channel}
                data-end="to"
                x={696}
                y={yTo + 4}
                className="fill-muted-foreground font-mono text-xs"
              >
                {formatNumber(c.after)}
              </text>
              <text
                data-series={c.channel}
                data-end="to"
                data-role="name"
                x={740}
                y={yTo + 4}
                className="fill-foreground text-xs font-semibold"
              >
                {c.channel}
              </text>
            </g>
          );
        })}
      </svg>
    </ChartFigure>
  );
}
