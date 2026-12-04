import { maxTideHeightM, type TideStation, type TideTurn } from "../data";

/** Minutes since midnight for a "HH:MM" clock time. */
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Absolute minutes on the demo timeline (tomorrow's turns add 1440). */
function turnMinutes(turn: TideTurn): number {
  return timeToMinutes(turn.time) + (turn.tomorrow ? 1440 : 0);
}

export interface TideNow {
  /** Current tide height in metres, interpolated from the dataset. */
  heightM: number;
  /** Whether the tide is currently rising or falling. */
  direction: "Rising" | "Falling";
  /** The next turn after now. */
  nextTurn: TideTurn;
  /** Minutes until the next turn. */
  minutesToNext: number;
  /** Progress from the previous turn to the next, 0–1. */
  progress: number;
}

/**
 * Current tide height, computed from the station's own turn list.
 * Cosine interpolation between the two turns bracketing "now"; outside
 * the listed range the nearest turn's height is used (no extrapolation
 * beyond the dataset).
 */
export function tideNow(station: TideStation, now: Date): TideNow {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const turns = station.turns;
  let previous = turns[0];
  let next = turns[turns.length - 1];

  for (let i = 0; i < turns.length - 1; i += 1) {
    if (nowMinutes >= turnMinutes(turns[i]) && nowMinutes < turnMinutes(turns[i + 1])) {
      previous = turns[i];
      next = turns[i + 1];
      break;
    }
    if (nowMinutes < turnMinutes(turns[0])) {
      previous = turns[0];
      next = turns[1];
      break;
    }
  }
  if (nowMinutes >= turnMinutes(turns[turns.length - 1])) {
    previous = turns[turns.length - 2];
    next = turns[turns.length - 1];
  }

  const span = turnMinutes(next) - turnMinutes(previous);
  const elapsed = Math.min(Math.max(nowMinutes - turnMinutes(previous), 0), span);
  const progress = span > 0 ? elapsed / span : 0;
  // Cosine easing between turns: the tide moves slowest at the turn itself.
  const eased = (1 - Math.cos(progress * Math.PI)) / 2;
  const heightM = previous.heightM + (next.heightM - previous.heightM) * eased;

  return {
    heightM,
    direction: next.kind === "High" ? "Rising" : "Falling",
    nextTurn: next,
    minutesToNext: turnMinutes(next) - nowMinutes,
    progress,
  };
}

/** Height at a given minute of today, for drawing the tide curve. */
export function heightAtMinute(station: TideStation, minute: number): number {
  const dayTurns = station.turns.filter((turn) => !turn.tomorrow);
  if (minute <= timeToMinutes(dayTurns[0].time)) return dayTurns[0].heightM;
  for (let i = 0; i < dayTurns.length - 1; i += 1) {
    const start = timeToMinutes(dayTurns[i].time);
    const end = timeToMinutes(dayTurns[i + 1].time);
    if (minute >= start && minute <= end) {
      const progress = (minute - start) / (end - start);
      const eased = (1 - Math.cos(progress * Math.PI)) / 2;
      return dayTurns[i].heightM + (dayTurns[i + 1].heightM - dayTurns[i].heightM) * eased;
    }
  }
  return dayTurns[dayTurns.length - 1].heightM;
}

export interface CurvePoint {
  x: number;
  y: number;
}

/**
 * Sampled points for the hero tide curve, in an SVG viewBox of
 * 560 x 200. X is the time of day, Y is the tide height.
 */
export function tideCurvePoints(
  station: TideStation,
  width: number,
  height: number,
  samples = 48,
): CurvePoint[] {
  const points: CurvePoint[] = [];
  for (let i = 0; i <= samples; i += 1) {
    const minute = (i / samples) * 1440;
    const tideHeight = heightAtMinute(station, minute);
    points.push({
      x: (minute / 1440) * width,
      y: height - (tideHeight / maxTideHeightM) * (height - 24),
    });
  }
  return points;
}

export function formatHeight(heightM: number): string {
  return `${heightM.toFixed(1)} m`;
}

export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours <= 0) return `${rest} min`;
  return `${hours} h ${rest} min`;
}
