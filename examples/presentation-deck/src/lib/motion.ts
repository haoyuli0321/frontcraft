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

// The controls overlay is the deck's only orchestrated entrance:
// it fades in once, 0.26 s, when the deck mounts or the pointer moves.
export const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.26, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.2, ease: "easeOut" },
  },
};
// Stagger helper for slide entrances is intentionally absent: slide
// entrances are CSS (.reveal, transition-delay 0.1–0.4 s) driven by the
// .visible class, per patterns/deck-stage.md §4 — not motion variants.
