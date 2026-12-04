import { createContext, useContext } from "react";
import { stagger, useReducedMotion } from "motion/react";
import type { Transition, Variants } from "motion/react";

/**
 * Named spring presets — the only place spring numbers live.
 * Every animation in the app imports from here; no component re-types
 * a preset inline (DECISIONS.md D5, rules/design-tokens.md §7.1).
 */
export const springs = {
  snappy: { type: "spring", stiffness: 400, damping: 30 } as const satisfies Transition,
  bouncy: { type: "spring", stiffness: 300, damping: 12 } as const satisfies Transition,
  smooth: { type: "spring", stiffness: 200, damping: 20 } as const satisfies Transition,
  gentle: { type: "spring", stiffness: 120, damping: 14 } as const satisfies Transition,
} as const;

export type SpringPreset = keyof typeof springs;

/**
 * Demo override for reduced motion. The page has a visible toggle that
 * forces reduced motion on or off so the behaviour can be seen; it is a
 * demo control, not a gimmick. The MotionConfig root still uses
 * reducedMotion="user" (see main.tsx); this context only adds the
 * page-level override on top of the OS setting.
 */
export const ForceReducedContext = createContext(false);

/** True when the OS asks for reduced motion OR the demo toggle forces it. */
export function useDemoReducedMotion(): boolean {
  const forced = useContext(ForceReducedContext);
  const system = useReducedMotion();
  return forced || system === true;
}

/** M3 list stagger — parent-owned variants. Parent hidden is an empty
 *  object on purpose: the parent does not move, it only orchestrates.
 *  7 items: first starts at 0.10s, last at 0.10 + 6 x 0.06 = 0.46s,
 *  total stagger 0.46s, inside the 0.5s budget. */
export function getListVariants(reduceMotion: boolean): Variants {
  return {
    hidden: {},
    show: {
      transition: reduceMotion
        ? { duration: 0.2 }
        : { delayChildren: stagger(0.06, { startDelay: 0.1 }) },
    },
  };
}

export function getItemVariants(reduceMotion: boolean): Variants {
  if (reduceMotion) {
    return {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { duration: 0.2 } },
    };
  }
  return {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
  };
}
