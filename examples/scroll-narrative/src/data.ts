// The narrative's beats. Copy rule (patterns/scroll-narrative.md §6):
// eyebrow 2–4 words, title 3–6 words, body at most one sentence,
// tags 0–3. The last beat is the product plus the call to action.
// All numbers are the fictional product's own specification, not claims
// about the real world.

import type { Camera } from "./lib/scrub";

export type Beat = {
  eyebrow: string;
  title: string;
  body: string;
  tags: string[];
  // Scroll override for this beat, in viewport heights. The hero beat
  // and the closing beat dwell longer; transit beats stay at the
  // default 1.3. (The track height in the component uses the default;
  // the override is recorded here for the video implementation, where
  // a longer scroll value stretches that beat's leg.)
  scrollVh: number;
  // Linger for this beat, 0–1, kept ≤ 0.6.
  linger: number;
  // Camera keyframe at this beat: the glide state the next beat
  // continues from (motion handoff contract).
  camera: Camera;
};

export const BEATS: Beat[] = [
  {
    eyebrow: "Trailhead · Packed",
    title: "Fits the side pocket",
    body: "The Traverse folds to 38 cm and rides in the side pocket until the trail turns uphill.",
    tags: ["38 cm", "210 g"],
    scrollVh: 1.6,
    linger: 0.45,
    camera: { scale: 1, x: 0, y: 0, rotate: 0 },
  },
  {
    eyebrow: "One pull",
    title: "Pull, click, locked",
    body: "Three sections slide out on one pull and lock with a single click — no twisting, no guessing.",
    tags: ["3 sections"],
    scrollVh: 1.3,
    linger: 0.2,
    camera: { scale: 1.12, x: -2, y: 1, rotate: 0 },
  },
  {
    eyebrow: "The lock",
    title: "A click you can hear",
    body: "The locking collar seats with an audible click, so you know it is set before you lean on it.",
    tags: [],
    scrollVh: 1.3,
    linger: 0.3,
    camera: { scale: 1.25, x: 2, y: -1, rotate: -2 },
  },
  {
    eyebrow: "The grip",
    title: "Cork that stays put",
    body: "The cork grip is shaped for a full hand and stays dry when the climb gets steep.",
    tags: ["Cork grip"],
    scrollVh: 1.3,
    linger: 0.3,
    camera: { scale: 1.45, x: -4, y: 2, rotate: 0 },
  },
  {
    eyebrow: "On the trail",
    title: "Plant, push, repeat",
    body: "The carbide tip bites on rock and root, and the shaft takes the load without flexing.",
    tags: ["Carbide tip"],
    scrollVh: 1.3,
    linger: 0.2,
    camera: { scale: 1.2, x: 6, y: -2, rotate: 0 },
  },
  {
    eyebrow: "Traverse · $86",
    title: "Take the Traverse",
    body: "One pole, six moves, and the whole climb — order the Traverse and it ships with the trail case.",
    tags: ["$86", "Trail case"],
    scrollVh: 1.6,
    linger: 0.45,
    camera: { scale: 1, x: 0, y: 0, rotate: 0 },
  },
];
