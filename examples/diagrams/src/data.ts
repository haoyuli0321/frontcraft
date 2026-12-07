/* Data model — Harbor Roast demo dataset.
 *
 * Harbor Roast is a fictional coffee roaster written for this example.
 * No real people, no real transactions, no claims about the real world.
 * All figures are sample data: they are internally consistent (totals sum,
 * dates sequence, the waterfall reconciles exactly) and are labelled as a
 * sample wherever they appear, so no visitor can take a figure as a claim.
 *
 * Source stamp, printed under every figure:
 *   "Source: Harbor Roast demo dataset (sample data), weeks ending 2026-12-06."
 *
 * Entities and fields:
 *   weeklyOrders   { week: "W1".."W12", label: "Sep 14"…, orders: number }
 *   bagsByOrigin   { origin, bags } — bags sold, October–November 2026
 *   channelOrders  { channel, before, after } — monthly orders, Oct vs Nov 2026
 *   deliveryDays   { origin, before, after } — median delivery days, before/after
 *                    the routing change of 2026-11-09
 *   revenueBridge  { name, cents, role } — November → December 2026 revenue walk
 *                    (amounts in integer cents; role "total" | "delta")
 */

export const DATA_SOURCE =
  "Source: Harbor Roast demo dataset (sample data), weeks ending 2026-12-06.";

export interface WeeklyOrders {
  week: string;
  label: string;
  orders: number;
}

export const weeklyOrders: WeeklyOrders[] = [
  { week: "W1", label: "Sep 14", orders: 182 },
  { week: "W2", label: "Sep 21", orders: 196 },
  { week: "W3", label: "Sep 28", orders: 171 },
  { week: "W4", label: "Oct 5", orders: 205 },
  { week: "W5", label: "Oct 12", orders: 218 },
  { week: "W6", label: "Oct 19", orders: 231 },
  { week: "W7", label: "Oct 26", orders: 214 },
  { week: "W8", label: "Nov 2", orders: 246 },
  { week: "W9", label: "Nov 9", orders: 258 },
  { week: "W10", label: "Nov 16", orders: 271 },
  { week: "W11", label: "Nov 23", orders: 263 },
  { week: "W12", label: "Nov 30", orders: 289 },
];

export const priorTwelveWeeksOrders = 2318;

export interface BagsByOrigin {
  origin: string;
  bags: number;
}

export const bagsByOrigin: BagsByOrigin[] = [
  { origin: "Ethiopia", bags: 1240 },
  { origin: "Colombia", bags: 1085 },
  { origin: "Kenya", bags: 862 },
  { origin: "Brazil", bags: 743 },
  { origin: "Guatemala", bags: 618 },
  { origin: "Sumatra", bags: 512 },
];

export interface ChannelOrders {
  channel: string;
  before: number;
  after: number;
}

export const channelOrders: ChannelOrders[] = [
  { channel: "Online store", before: 1180, after: 1420 },
  { channel: "Market", before: 640, after: 740 },
  { channel: "Wholesale", before: 520, after: 640 },
  { channel: "Subscription", before: 430, after: 536 },
  { channel: "Café counter", before: 360, after: 342 },
  { channel: "Pop-up", before: 296, after: 214 },
];

export interface DeliveryDays {
  origin: string;
  before: number;
  after: number;
}

export const deliveryDays: DeliveryDays[] = [
  { origin: "Ethiopia", before: 5.4, after: 3.8 },
  { origin: "Sumatra", before: 5.8, after: 4.4 },
  { origin: "Colombia", before: 4.8, after: 3.6 },
  { origin: "Kenya", before: 5.1, after: 4.0 },
  { origin: "Brazil", before: 4.2, after: 3.4 },
  { origin: "Guatemala", before: 4.6, after: 3.9 },
];

export interface RevenueBridge {
  name: string;
  cents: number;
  role: "total" | "delta";
  focal?: boolean;
}

/* November revenue $48,200 + $6,400 + $3,150 − $1,280 − $940 = $55,530.
 * The walk reconciles exactly; the chart declares the same numbers. */
export const revenueBridge: RevenueBridge[] = [
  { name: "November", cents: 4820000, role: "total" },
  { name: "Subscriptions", cents: 640000, role: "delta", focal: true },
  { name: "Wholesale", cents: 315000, role: "delta" },
  { name: "Refunds", cents: -128000, role: "delta" },
  { name: "Discounts", cents: -94000, role: "delta" },
  { name: "December", cents: 5553000, role: "total" },
];

/* Derived values — computed here, formatted at the render site. */

export function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

export const totalOrders12w = sum(weeklyOrders.map((w) => w.orders));

export const ordersDeltaPercent =
  ((totalOrders12w - priorTwelveWeeksOrders) / priorTwelveWeeksOrders) * 100;

export const novemberRevenueCents = 4820000;
export const decemberRevenueCents = 5553000;
export const revenueDeltaCents =
  decemberRevenueCents - novemberRevenueCents;
export const revenueDeltaPercent =
  (revenueDeltaCents / novemberRevenueCents) * 100;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length / 2;
  const raw =
    sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[Math.floor(mid)];
  /* Round to 2 decimals: (4.8 + 5.1) / 2 is 4.949999999999999 in binary
     floating point and would format as 4.9; the true median is 4.95. */
  return Math.round(raw * 100) / 100;
}

export const medianDeliveryBefore = median(deliveryDays.map((d) => d.before));
export const medianDeliveryAfter = median(deliveryDays.map((d) => d.after));
export const medianDeliveryDelta = medianDeliveryAfter - medianDeliveryBefore;
