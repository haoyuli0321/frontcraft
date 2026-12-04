import { useMemo } from "react";
import { motion } from "motion/react";
import type { TideStation } from "../data";
import { maxTideHeightM } from "../data";
import {
  formatHeight,
  tideCurvePoints,
  tideNow,
} from "../lib/tide";
import { useDemoReducedMotion } from "../lib/motion";

const VIEW_WIDTH = 560;
const VIEW_HEIGHT = 200;

/**
 * The page's one hero effect (D6): a calm SVG tide curve for the
 * selected station, with a "now" marker placed from a value computed
 * from the demo dataset — never a fabricated position. The marker
 * re-computes once a minute as time passes; it is data, not a loop.
 * Under reduced motion the marker still appears (opacity fade only),
 * at the same computed position.
 */
export function TideVisual({
  station,
  now,
}: {
  station: TideStation;
  now: Date;
}) {
  const reduceMotion = useDemoReducedMotion();
  const current = useMemo(() => tideNow(station, now), [station, now]);
  const points = useMemo(
    () => tideCurvePoints(station, VIEW_WIDTH, VIEW_HEIGHT),
    [station],
  );
  const path = useMemo(
    () => points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "),
    [points],
  );
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const markerX = (nowMinutes / 1440) * VIEW_WIDTH;
  const markerY =
    VIEW_HEIGHT - (current.heightM / maxTideHeightM) * (VIEW_HEIGHT - 24);

  return (
    <figure aria-label={`Tide curve for ${station.name} today`}>
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Tide height at ${station.name} today, now ${formatHeight(current.heightM)}, ${current.direction.toLowerCase()}`}
      >
        <line
          x1={0}
          y1={VIEW_HEIGHT - 24}
          x2={VIEW_WIDTH}
          y2={VIEW_HEIGHT - 24}
          stroke="var(--border)"
          strokeWidth={1}
        />
        <path
          d={path}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <line
          x1={markerX}
          y1={24}
          x2={markerX}
          y2={VIEW_HEIGHT - 24}
          stroke="var(--muted-foreground)"
          strokeWidth={1}
          strokeDasharray="3 4"
        />
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduceMotion ? 0.2 : 0.3, ease: "easeOut" }}
        >
          <circle cx={markerX} cy={markerY} r={6} fill="var(--primary)" />
          <circle
            cx={markerX}
            cy={markerY}
            r={6}
            fill="none"
            stroke="var(--background)"
            strokeWidth={2}
          />
        </motion.g>
      </svg>
      <figcaption className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span>
          Now:{" "}
          <span className="font-medium text-foreground">
            {formatHeight(current.heightM)}
          </span>{" "}
          and {current.direction.toLowerCase()}
        </span>
        <span>
          Next {current.nextTurn.kind.toLowerCase()}: {current.nextTurn.time} (
          {formatHeight(current.nextTurn.heightM)})
        </span>
        <span className="font-mono text-xs">
          00:00–24:00 · heights from the demo tide table
        </span>
      </figcaption>
    </figure>
  );
}
