// Scrub engine — the parameter table from patterns/scroll-narrative.md,
// implemented for a DOM / CSS-transform renderer (no video file).
// The numbers are fixed: a page that changes them is a different engine
// and must re-run the seam QA in the pattern file (§12).

// Viewport-heights of scroll consumed by one dive leg (one beat).
export const DIVE_SCROLL_VH = 1.3;

// Viewport-heights of scroll consumed by one aerial connector
// (architecture B only; this example is architecture A and has none).
export const CONN_SCROLL_VH = 0.9;

// Short crossfade laid over every seam. Architecture A uses the narrow
// band (~0.08 vh); the default band (0.12 vh) belongs to architecture B.
export const CROSSFADE_VH_A = 0.08;
export const CROSSFADE_VH_DEFAULT = 0.12;

// rAF smoothing: displayed progress interpolates toward target progress
// by this fraction per animation frame.
export const SMOOTHING = 0.18;

// Minimum progress change that triggers a new seek; smaller changes are
// coalesced. Touch uses the larger step.
export const SEEK_STEP_TOUCH = 0.02;
export const SEEK_STEP_DESKTOP = 0.008;

// Linger is 0–1 and is kept at or below this cap.
export const MAX_LINGER = 0.6;

// Linger easing inside a beat's settle window:
// lingerEase = (1−L)·x + L·(4c³+0.5), c = x−0.5; f(0)=0, f(1)=1.
export function lingerEase(x: number, linger: number): number {
  const c = x - 0.5;
  return (1 - linger) * x + linger * (4 * c * c * c + 0.5);
}

// One smoothing step toward the target (0.18 per frame).
export function smoothToward(current: number, target: number): number {
  return current + (target - current) * SMOOTHING;
}

// Which beat a global progress value (0–1) sits in, and how far through it.
export function beatAt(
  progress: number,
  beatCount: number,
): { index: number; local: number } {
  const clamped = Math.min(1, Math.max(0, progress));
  const scaled = clamped * beatCount;
  const index = Math.min(beatCount - 1, Math.floor(scaled));
  return { index, local: scaled - index };
}

// Opacity of one beat's copy at a global progress value. The copy fades
// in over the first crossfade window of its segment and out over the last
// one (architecture A band, expressed as a fraction of one segment).
// Outside its segment the beat is fully transparent but stays in the DOM,
// so the words remain readable to assistive technology in order.
export function beatOpacity(
  progress: number,
  beatIndex: number,
  beatCount: number,
): number {
  const window = CROSSFADE_VH_A / DIVE_SCROLL_VH;
  const start = beatIndex / beatCount;
  const end = (beatIndex + 1) / beatCount;
  if (progress < start || progress > end) return 0;
  const local = (progress - start) / (end - start);
  const fadeIn = Math.min(1, local / window);
  const fadeOut = Math.min(1, (1 - local) / window);
  return Math.min(fadeIn, fadeOut);
}

// Total scroll height of the pinned track, in vh units:
// beats × diveScroll, converted to vh (6 beats × 1.3 = 780 vh).
export function trackHeightVh(beatCount: number): number {
  return beatCount * DIVE_SCROLL_VH * 100;
}

export type Camera = {
  // Scale of the scene layer at this beat's keyframe.
  scale: number;
  // Horizontal and vertical travel of the scene layer, in percent.
  x: number;
  y: number;
  // In-plane rotation in degrees (kept at 0 on locked-isometric beats).
  rotate: number;
};

// Linear interpolation between two camera keyframes. Linear is correct
// here: the motion handoff contract needs a steady glide across the
// seam, and an easing curve would detach the scene from the thumb.
export function lerpCamera(a: Camera, b: Camera, t: number): Camera {
  return {
    scale: a.scale + (b.scale - a.scale) * t,
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    rotate: a.rotate + (b.rotate - a.rotate) * t,
  };
}

// Camera at a global progress value, interpolated between the beat
// keyframes. Keyframes are the glide states the handoff contract
// requires: each beat ends where the next one begins.
export function cameraAt(
  progress: number,
  keyframes: Camera[],
): Camera {
  const clamped = Math.min(1, Math.max(0, progress));
  const scaled = clamped * (keyframes.length - 1);
  const i = Math.min(keyframes.length - 2, Math.floor(scaled));
  return lerpCamera(keyframes[i], keyframes[i + 1], scaled - i);
}
