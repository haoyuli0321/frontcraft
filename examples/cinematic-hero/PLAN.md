# Dune & Tide — cinematic-hero example plan

## Pass 1 (first draft)

- Subject: a small inn on the north shore, demonstrated as a
  cinematic hero — a looping video of the sea at dawn.
- Audience: travellers choosing a room by the shore, who need the
  rates and the way in before anything else.
- Primary action: "Book a room" → `/book`.
- Hero moment: a full-width video hero with the headline over the
  footage and a sound toggle.
- Palette: default neutral tokens, one blue accent.
- Sections: hero, room cards, testimonials, footer.

## Pass 2 (review against the brief — what changed and why)

- **Video dropped.** Pass 1 needed a looping video file. No
  generated video is available on this account's region, and a stock
  clip would be someone else's footage. Replaced with a procedural
  canvas seascape: the same contract clauses (still twin, pause
  control, reduced-motion still, one hero effect), proven without a
  file. What the canvas does not prove — real video compression and
  a video file's transfer size — is stated in `CHECKS.md`, not
  hidden.
- **Text over footage dropped.** Pass 1 put the headline over the
  video in white, unmeasured. Replaced with a split hero: copy on a
  solid token surface, motion in its own column. Contrast is the
  normal token pair, computed once.
- **Sound toggle dropped.** Pass 1 carried a sound toggle. Autoplay
  is muted-only in the browser, and the canvas has no audio track at
  all — a sound control on a silent hero is a dead control. Deleted;
  the check record states the hero is silent.
- **Room cards dropped.** Pass 1 put the rooms on cards in a grid
  (S03). Replaced with one table: room, sleeps, side, rate per
  night. The numbers are the inn's own list, dated 2026-12-07.
- **Testimonials dropped.** Pass 1 invented guest quotes (S20).
  Deleted. Proof is the inn itself: the rooms, the rates, the way
  in.
- **Pause control resized.** Pass 1 drew the pause control as a
  32 px button. The pattern specifies a 32 px disc, but check 9
  requires a 44 px tap target. The control is now a 44 px button
  with the 32 px disc drawn inside it — the disc stays 32 px, the
  target passes.
- **Palette changed.** Pass 1 used default neutrals with a blue
  accent. Replaced with the paper/ink/forest tokens copied verbatim
  from the scroll-narrative example, so the computed contrast ratios
  transfer unchanged. The sea colours live in the token file as
  `--sea-*` properties and are read by the canvas with
  `getComputedStyle`.

## Pass 3 (checks)

- Build + typecheck green on the first run.
- Zero arbitrary Tailwind values: the wordmark tracking value in
  pass 2 was redundant — the `--text-22` theme utility already
  carries the letter-spacing — so it was removed instead of
  commented.
- Zero hard-coded colours in `.tsx`: the first draft's comment
  mentioned the colour function names the check-7 grep looks for;
  reworded so the comment does not trip its own grep.
- Canvas verified by screenshot at 1440 / 1024 / 390 px and in the
  reduced-motion still; see `CHECKS.md`.
