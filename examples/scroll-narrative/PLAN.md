# Northline Traverse — scroll-narrative example plan

## Pass 1 (first draft)

- Subject: a folding trekking pole, demonstrated as a scroll story.
- Audience: trail walkers who buy one pole for steep ground.
- Primary action: "Order the Traverse" → `/order`.
- Hero moment: a video scrub narrative — six video legs with aerial
  connectors, generated clips, a smooth-scroll library driving the
  seek, and a centre-cropped phone cut.
- Palette: default neutral tokens, one blue accent.
- Sections: hero, scrub, spec card grid, testimonials, footer.

## Pass 2 (review against the brief — what changed and why)

- **Video dropped.** The pass-1 plan needed generated video clips, a
  paid generation chain, and a centre-cropped phone cut. The pattern
  rules all three out: the paid generation chain is not shipped
  (frontcraft is a zero-cost system and generated video is not
  available on this account's region), architecture B connectors are
  restricted to diorama / miniature-model subjects, and a centre crop
  is a labelled no-budget fallback, never a default. Replaced with
  architecture A rendered in DOM layers: the same parameter table
  (diveScroll 1.3, crossfade 0.08, smoothing 0.18, linger ≤ 0.6),
  the same seam rule (boundary states come from one continuous scene,
  judged by composition), no video file at all.
- **Smooth-scroll library dropped.** Pass 1 drove the seek with a
  smooth-scroll library. The pattern bans it: native scroll only, one
  passive listener that records the target, a rAF loop that owns every
  write. The scrub maps scroll to progress one to one.
- **Phone composition changed.** Pass 1 centre-cropped the desktop
  stage for phones. Replaced with the 9:16 composition the pattern
  requires: full-height scene centred, copy stacked below it, no
  overflow hidden hiding a broken layout.
- **Proof changed.** Pass 1 invented testimonials and a stats row
  (anti-slop S07, S20). Deleted. Proof is the product itself: the six
  beats and the spec list. All numbers are the fictional product's own
  specification, not claims about the real world.
- **Layout changed.** Pass 1 had a spec card grid (S03). Replaced with
  a definition list, and the close is one line plus one action. The
  page's sections each use a different signature: hero (left-aligned
  copy) → scrub (pinned stage) → spec (definition list) → close
  (single action) → footer (sitemap).

## The one Hero effect

The scrub narrative is the page's single Hero effect under the D6
budget: one pinned section, six beats, architecture A, camera
keyframes that hand off glide to glide. The hero load entrance covers
the intro copy only; nothing else on the page animates on load.

## The recipe demonstrated

The pinned chapter (pattern §8.1): a tall track (6 beats × 1.3 vh =
7.8 vh of scroll), a sticky pane, steps consuming slices of the track.
Generalised from three steps to six beats, and driven by the scrub
engine instead of `animation-timeline` so the page has one scroll
driver, not two. The progress spine recipe is not used here — one
recipe per demonstration.

## Layout sketch (one line per section)

- Header: wordmark left, anchor nav, one small Order button.
- Hero: left-aligned copy, 48/60px display, one primary button + text
  link.
- Scrub: pinned track 7.8 vh; sticky stage with scene right (7/12)
  and copy left (5/12) on desktop; full-height scene with copy below
  on a phone; beat navigation (6 numbered buttons) at the foot.
- Spec: definition list on a muted surface.
- Close: one line + primary CTA ($86) + nothing else.
- Footer: brand + Product nav + about note.

## Tokens (named values, not invented hex)

Copied verbatim from the editorial-landing example (same paper / ink /
forest tokens), so the computed contrast ratios transfer — see
`CHECKS.md` check 4.

- Paper `--background` oklch(0.975 0.008 95), ink `--foreground`
  oklch(0.24 0.015 95), card oklch(0.99 0.005 95), muted
  oklch(0.94 0.01 95), muted text oklch(0.44 0.01 95).
- Primary forest oklch(0.32 0.07 155), on-primary oklch(0.985 0 0).
- Border oklch(0.65 0.01 95) — darkened until it computes to 3.02:1
  against the paper background.
- Type: Fraunces (display ≥ 28px), system-ui (body 12–18px),
  IBM Plex Mono (data/labels). Ramp 12/14/16/18/22/28/36/48/60/72.
- Radius: one family from `--radius: 0.5rem`. Elevation: none resting,
  `shadow-lg` overlays only (none on this page).
- Motion: one hero entrance, opacity 0→1, y 16→0, 0.4s, stagger 0.06s,
  total ≤ 0.5s, smooth preset; `<MotionConfig reducedMotion="user">`;
  button press feedback only (snappy preset, scale 0.97). Scrub motion
  is transform/opacity only, driven by the rAF loop at 0.18 smoothing.
