import type { Transition } from "motion/react";

// Named spring presets — the only spring values in the project.
// Components import these; no inline stiffness/damping anywhere else.
export const springs = {
  snappy: { type: "spring", stiffness: 400, damping: 30 } as const satisfies Transition,
  bouncy: { type: "spring", stiffness: 300, damping: 12 } as const satisfies Transition,
  smooth: { type: "spring", stiffness: 200, damping: 20 } as const satisfies Transition,
  gentle: { type: "spring", stiffness: 120, damping: 14 } as const satisfies Transition,
} as const;

export type SpringPreset = keyof typeof springs;
