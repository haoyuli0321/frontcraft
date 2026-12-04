/**
 * Tidepool demo dataset — the fictional product's own coherent data.
 *
 * Plan: three named tide stations on one fictional stretch of coast.
 * Each station records the next seven tide turns (high/low, height in
 * metres, clock time) and how many walkers the station counted today.
 * Every number on the page — the hero tide height, the count-ups, the
 * ticker, the station cards — comes from this file. Nothing on the page
 * is a real-world statistic: Tidepool is a fictional product, the
 * stations are invented names, and the times are a self-consistent
 * demo tide table for one day, not measured data from any real place.
 */
export interface TideTurn {
  /** Clock time, HH:MM, 24-hour. */
  time: string;
  /** True when this turn falls on the following calendar day. */
  tomorrow?: boolean;
  kind: "High" | "Low";
  /** Height in metres above chart datum. */
  heightM: number;
}

export interface TideStation {
  id: string;
  name: string;
  area: string;
  /** Walkers counted at this station today, from the demo dataset. */
  walkersToday: number;
  /** The next seven tide turns, in chronological order. */
  turns: TideTurn[];
}

export const stations: TideStation[] = [
  {
    id: "harbourmouth",
    name: "Harbourmouth Pier",
    area: "North steps",
    walkersToday: 214,
    turns: [
      { time: "02:14", kind: "Low", heightM: 0.6 },
      { time: "08:37", kind: "High", heightM: 4.2 },
      { time: "14:52", kind: "Low", heightM: 0.8 },
      { time: "21:05", kind: "High", heightM: 4.0 },
      { time: "03:28", tomorrow: true, kind: "Low", heightM: 0.7 },
      { time: "09:41", tomorrow: true, kind: "High", heightM: 4.1 },
      { time: "15:56", tomorrow: true, kind: "Low", heightM: 0.9 },
    ],
  },
  {
    id: "pebble-cove",
    name: "Pebble Cove",
    area: "East beach",
    walkersToday: 96,
    turns: [
      { time: "02:41", kind: "Low", heightM: 0.5 },
      { time: "09:02", kind: "High", heightM: 3.9 },
      { time: "15:17", kind: "Low", heightM: 0.7 },
      { time: "21:30", kind: "High", heightM: 3.8 },
      { time: "03:55", tomorrow: true, kind: "Low", heightM: 0.6 },
      { time: "10:06", tomorrow: true, kind: "High", heightM: 3.9 },
      { time: "16:21", tomorrow: true, kind: "Low", heightM: 0.8 },
    ],
  },
  {
    id: "gull-rock",
    name: "Gull Rock Steps",
    area: "South point",
    walkersToday: 57,
    turns: [
      { time: "01:58", kind: "Low", heightM: 0.7 },
      { time: "08:19", kind: "High", heightM: 4.4 },
      { time: "14:33", kind: "Low", heightM: 0.9 },
      { time: "20:47", kind: "High", heightM: 4.2 },
      { time: "03:11", tomorrow: true, kind: "Low", heightM: 0.8 },
      { time: "09:24", tomorrow: true, kind: "High", heightM: 4.3 },
      { time: "15:38", tomorrow: true, kind: "Low", heightM: 1.0 },
    ],
  },
];

/** Total walkers counted across the three stations today. */
export const walkersTodayTotal = stations.reduce(
  (sum, station) => sum + station.walkersToday,
  0,
);

/** Maximum tide height in the dataset, used to scale the tide curve. */
export const maxTideHeightM = 5;
