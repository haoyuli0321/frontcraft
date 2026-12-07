/* Shared number formatters — rules/design-tokens.md §9.4.
 * Every rendered number goes through these; amounts are stored as raw
 * values (integer cents for money) and formatted at the render site.
 * A formatted string in the data file is a failure. */

const intFormat = new Intl.NumberFormat("en-US");
const usdFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const oneDecimal = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatNumber(n: number): string {
  return intFormat.format(n);
}

export function formatUsd(cents: number): string {
  return usdFormat.format(cents / 100);
}

export function formatUsdWhole(cents: number): string {
  return usdFormat.format(cents / 100).replace(/\.00$/, "");
}

export function formatOneDecimal(n: number): string {
  return oneDecimal.format(n);
}

export function formatPercent(n: number): string {
  return `${oneDecimal.format(n)}%`;
}
