import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Whole-number formatting for counters (locale-grouped, no decimals). */
export function formatWhole(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}
