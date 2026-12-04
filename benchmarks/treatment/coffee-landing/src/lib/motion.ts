import { stagger } from "motion/react";
import type { Transition, Variants } from "motion/react";

// Named spring presets — the only spring values in the project.
// Components import these; no inline stiffness/damping anywhere else.
export const springs = {
  snappy: { type: "spring", stiffness: 400, damping: 30 } as const satisfies Transition,
  bouncy: { type: "spring", stiffness: 300, damping: 12 } as const satisfies Transition,
  smooth: { type: "spring", stiffness: 200, damping: 20 } as const satisfies Transition,
  gentle: { type: "spring", stiffness: 120, damping: 14 } as const satisfies Transition,
} as const;

export type SpringPreset = keyof typeof springs;

// The page's single orchestrated entrance. One parent owns the timing;
// children inherit it. 5 items at 0.06s stagger, first child delayed 0.1s:
// last child starts at 0.34s, inside the 0.5s total budget.
export const listVariants: Variants = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.06, { startDelay: 0.1 }) } },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      y: springs.smooth,
      opacity: { duration: 0.4, ease: "easeOut" },
    },
  },
};
