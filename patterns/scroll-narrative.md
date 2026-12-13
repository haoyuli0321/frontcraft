# Scroll narrative — one scrubbed story per page

A scroll narrative is a single pinned section whose story advances only
while the reader scrolls through it. The camera moves forward through
5–7 beats; each beat holds one claim and one visual state; the last beat
is the product and the call to action. Everything else on the page stays
still. This pattern converges three sources into one budgeted form:

- a video-scrub engine (dive legs joined by frame-matched seams, with
  a fixed scroll-to-time map and a smoothed seek loop);
- a CSS scroll-choreography set (pinned chapter, scrub headline,
  progress spine, sticky diptych);
- a dealt-moment budget (how many moving moments a page may carry, and
  the static state each one must have).

The video engine is the reference implementation. A page that ships no
video implements the same contract with DOM layers or an image sequence:
the parameter table, the seam rule, and the budgets below do not change
when the medium changes. What changes is only the renderer.

## 1. When to use it, when not to

Use it when the page has one sequence worth walking through: a product
being unpacked, assembled, or used; a place being entered; a process
with steps that read better in order than in a list. The sequence must
be the page's point, not its decoration.

Do not use it:

- on a data-dense screen (dashboard, table, settings, admin): zero
  scrub narratives there, zero scroll reveals there. The D6 effect
  budget, as amended for this pattern (see §2), is zero on dense
  screens, and a scrub narrative counts against it.
- as a second moving section beside another hero effect, another scrub
  narrative, or a big scene. One page carries at most one scrub
  narrative, and that narrative is the page's single Hero effect.
- to move body copy. The moving targets are structure only: the pinned
  stage, one display element, a 2 px spine, figures. Prose never moves
  under the reader while it is being read.
- with a smooth-scroll library (Lenis and equivalents). Native scroll
  only: the scrub maps scroll distance to progress one to one, and a
  library that rewrites scrolling detaches the page from the thumb.

## 2. Budgets (hard numbers)

| Budget | Number |
|---|---|
| Scrub narratives per page | 1, and it is the page's only Hero effect (D6 amendment, proposed: a scrub narrative occupies the single Hero-effect slot) |
| Scrub narratives on a data-dense screen | 0 |
| Beats per narrative | 5–7 |
| Dealt moments per page (in addition to the narrative) | 1 on a short page, 2 on a long page (8 sections or more), never 3; see §8 |
| Big scenes per page (tech pages only) | 0 or 1; a big scene is the page's one effect, so a page never carries both a big scene and a scrub narrative |
| Live WebGL contexts per page | ≤ 4 total, counting the narrative, its moments, and any other canvas |
| Scroll-driven motion outside the narrative and its dealt moments | none |

A scrub narrative plus a dealt moment in the neighbouring section is a
failure: beats (the narrative, the scene, the moments) are never in one
section or in neighbouring sections. A calm section sits between any
two beats, and the back third of the page stays calm before the close.

## 3. Parameter table (fixed values — do not retune by feel)

These numbers are the engine. A page that changes them is a different
engine and must re-run the QA in §5.

| Parameter | Value | Meaning |
|---|---|---|
| `diveScroll` | 1.3 vh per segment | Viewport-heights of scroll consumed by one dive leg (one beat) |
| `connScroll` | 0.9 vh per connector | Scroll consumed by one aerial connector segment (architecture B only) |
| `scroll` (per-beat override) | optional, per beat | A longer dwell for the hero beat and the closing beat; transit beats stay at the default and stay brisk |
| `linger` | 0–1, keep ≤ 0.6 | How much the camera settles mid-beat; hero and closing beats take the higher values |
| `lingerEase` | `(1−L)·x + L·(4c³+0.5)`, `c = x−0.5` | Easing applied inside a beat's linger window; `f(0)=0`, `f(1)=1` |
| `crossfade` (default) | 0.12 vh wide | Short crossfade laid over every seam |
| `crossfade` (architecture A) | ~0.08 vh wide | Narrower band: architecture A has no connector to hide behind |
| rAF smoothing | 0.18 | Displayed progress interpolates toward target progress by 0.18 per animation frame |
| Seek step threshold | 0.02 (touch), 0.008 (desktop) | Minimum progress change that triggers a new seek; smaller changes are coalesced |
| Track length | beats × `diveScroll` (+ connectors × `connScroll` in architecture B) | Total scroll height of the pinned track, in viewport heights |

Worked example: 6 beats, architecture A, no overrides — the track is
6 × 1.3 = 7.8 vh of scroll, plus the hero and closing beats each taking
a higher `scroll` override and some `linger` (≤ 0.6). The closing beat
is the product plus the call to action, never a beat that introduces a
new claim.

## 4. Seam method

A seam is the joint between two legs. A visible seam is the failure
this pattern exists to prevent.

- **Frame-matched endpoints.** A connector's start frame must be the
  actual rendered last frame of dive `i`, and its end frame the actual
  rendered first frame of dive `i+1`. Never a still from a different
  render, never a frame the engine was asked for but did not render.
  In a no-video implementation the same rule holds in its own terms:
  the boundary frame is one frame of the same image sequence, or two
  adjacent frames of the same 3D scene — never two renders that were
  produced independently and then lined up by eye.
- **A crossfade is a cover, not a fix.** Every seam still gets the
  short crossfade from §3 (0.12 vh, 0.08 vh in architecture A), but a
  crossfade never substitutes for frame matching: a large content jump
  cannot be hidden by a crossfade.
- **Architecture A (default).** One continuous forward long take:
  legs are generated in order, joined directly, no connectors. Use it
  for realistic subjects and walkthroughs. This is the default; a page
  that wants architecture B must justify it.
- **Architecture B (restricted).** Dive legs joined by aerial
  connectors. Allowed only for a diorama / miniature-model perspective
  (a visible model world seen from above). On a realistic scene it
  reads as a rewind or a stall, and the per-seam reversal that B needs
  is fatal there: a reversal is only ever acceptable at a seam, never
  inside a leg.

## 5. Camera grammar

### 5.1 Motion handoff contract

Every leg returns, in its last second, to a slow, steady forward glide;
the next leg begins with the same glide and continues it. The handoff
is the contract: speed and direction must match across the seam, or the
seam reads as a cut. Inside a leg the camera is free; only the handoff
is constrained.

### 5.2 The five mid-section moves

Each move is a named camera move with a subject it fits. Pick the move
that fits the beat's subject; do not rotate through all five for
variety.

| Move | Subject | Shape |
|---|---|---|
| Half-orbit | Product / luxury: a slow half-circle around the subject, then continue past it | Orbit, then through |
| Crane-up reveal | Scale: atrium, campus, hall — rise to show how large the space is | Rise, then hold the wide view |
| Low lateral track | Production line / counter: camera low, moving sideways, foreground parallax | Straight lateral move, foreground passes faster than background |
| Push-in + ease back | Craft / detail: push in until the detail nearly fills the frame, then ease back out | In, hold, back out — never a hard stop at full frame |
| Rise-and-swoop | Travel / outdoors: climb first, then dive down over the subject | Up, then down in one continuous move |

### 5.3 Locked-isometric clause

When a beat is declared locked-isometric, the camera keeps exactly the
same high isometric angle for the whole beat: no rotation, no orbit, no
tilt — only a straight horizontal travel, with the world sliding past
below at the same angle. A locked-isometric beat that rotates, even a
little, breaks its own premise and must be re-declared as a different
move.

## 6. Copy and rhythm

- 5–7 beats. Fewer than 5 is a reveal, not a narrative; more than 7 is
  a page that will not be finished.
- Per beat: chapter marker 2–4 words (sentence case or a mono numeral,
  never the S04 ALL-CAPS stamp style — beat markers sequence one pinned
  story and are exempt from S04's one-label cap), title 3–6 words, body
  at most one sentence, tags 0–3.
- The last beat is the hero product plus the call to action. It takes
  a higher `scroll` override and some `linger`; transit beats stay
  brisk.
- Copy is in the markup, in reading order, in its finished place. A
  beat's words are readable with the motion off: the narrative never
  hides a headline on load, and no beat's text depends on the scrub
  having run.

## 7. Scrub hardening checklist

Applies to the video engine and, where marked, to the DOM / image
sequence implementation.

- **Blob loading.** Video is loaded as a Blob and played through an
  object URL, so the whole file is seekable. A progressively served
  file can report `seekable` as `[0,0]` and then every seek clamps to
  frame 0. (DOM implementation: the equivalent is that every frame
  source is local and fully loaded before the scrub starts; no frame
  is fetched on demand mid-scrub.)
- **Seek coalescing.** Never queue a new seek while the decoder is
  still seeking. Fast scrolling must not pile up seeks.
- **iOS priming.** On first touch, play muted and then pause, so the
  first seeked frame actually paints. A still poster stays visible
  until the video has really drawn its first frame — never hide the
  poster on load, hide it on first paint.
- **Resize.** Ignore resizes that change height only (a mobile browser
  chrome appearing or disappearing must not re-jump the scrub).
- **Viewport.** Safe-area insets, `dvh` units, `viewport-fit=cover`.
- **Phone detection.** Coarse pointer, or viewport width ≤ 860 px.
  The phone build is a parallel chain rendered natively in 9:16 (see
  §10), not a crop of the desktop chain.
- **Reduced motion.** Under `prefers-reduced-motion` the video is
  never loaded: only the still frame remains, with no particles and
  no scrub. The still state is the finished composition, not an empty
  stage.
- **Smoothing.** The rAF loop interpolates displayed progress toward
  target progress at 0.18 per frame. The scrub maps scroll to progress
  one to one; no easing curve on the scroll-to-progress map itself
  (an easing curve detaches the page from the thumb).
- **Static end state.** Base CSS shows the finished layout. Any
  scroll-linked enhancement lives inside `@supports
  (animation-timeline: view())` plus `prefers-reduced-motion:
  no-preference` plus `min-width: 40rem`, so reduced motion, small
  screens, and browsers without support get the complete page.

## 8. Hallmark choreography recipes

Four CSS-only recipes, each used at most once per page, each moving
structure only, never body text. All four share the guards in §7: the
whole choreography sits inside `@supports (animation-timeline: view())`
plus `prefers-reduced-motion: no-preference` plus `min-width: 40rem`,
and the base CSS already shows the finished layout. The `animation`
shorthand resets `animation-timeline` and `animation-range`, so declare
those after it. `linear` is correct for scrubbed motion: scroll distance
maps to progress one to one.

### 8.1 Pinned chapter

Three steps reveal while the section is pinned. Track `min-height:
280vh`; the pinned pane is sticky below the banner; each step consumes
a slice of the track's named view-timeline:
`contain 5%–30%`, `contain 30%–55%`, `contain 55%–80%`. Steps fade
from `opacity: 0.2` with `translateY(8px)` to full opacity, no
transform. Elements inside a stuck pane cannot drive their own `view()`
timeline — they are not moving — so the track owns the timeline and the
steps consume it. A scrub narrative's pinned stage is this recipe
generalised: the same pinned track, with one slice per beat instead of
three.

### 8.2 Scrub headline

One display element, never the hero `h1` (whose entrance belongs to the
page load). A clip wipe: `clip-path: inset(0 100% 0 0)` plus
`translateX(-0.25em)` at entry, fully drawn at the end, over
`animation-range: entry 20% cover 45%`. One element per page.

### 8.3 Progress spine

Reading progress as a 2 px hairline fixed to the left edge, scaling
from `scaleY(0)` to `scaleY(1)` on `animation-timeline: scroll(root)`.
Hidden below 40rem — on a phone it eats the gutter. It is a functional
indicator, not chrome; `linear` is canonical.

### 8.4 Sticky diptych

A two-pane pin: grid `5fr / 7fr`, the pinned side sticky below the
banner, the scrolling side a stack of figures at 16:10 and at least
440 px tall. Below 60rem it collapses to one column and the pin is
released (`position: static`). The scrolling figures fade in on their
own `view()` timelines (`entry 0%–60%`, from `opacity: 0.3` and
`translateY(12px)`); the pinned side holds from one diptych to the
next.

### 8.5 JavaScript fallback

When script is present and `animation-timeline` is not supported, the
only fallback is a reveal-once driven by `IntersectionObserver` (fire
once, `rootMargin: 0px 0px -20%`, then unobserve). Never a scroll
listener, never a scrub polyfill. Without script and without support,
the static layout is already the finished page.

## 9. Moments budget and the still rule

The narrative is one beat; the page may still carry dealt moments
around it, under the dealt-moment rules:

- **Count.** 1 dealt moment on a short page, 2 on a long page (8
  sections or more), never 3. The count is by kind: the page's kind
  decides which moments are in the pool. A moment is dealt, never
  chosen by taste: the deal is recorded in the plan (id, section,
  purpose), and history prevents the same moment repeating back to
  back.
- **Kinds.** The thirteen dealt moments are: word-highlight,
  giant-type-pass, letters-assemble, pinned-chapters, marquee-row,
  line-carries-colour, iris-opens, picture-develops, photo-chapters,
  counter-rolls, cursor-spotlight, liquid-type, liquid-hover. Five
  are retired and never dealt: headline-arrives, closing-lift,
  lines-rise, window-parallax, word-rotate. `photo-chapters` and
  `pinned-chapters` are mutually exclusive on one page.
- **Budget.** WebGL budget ≤ 4 live contexts per page (only
  liquid-hover carries one, among the moments). At most 1 of each
  kind per page; at most 1 pointer effect per page (hover and liquid
  count as one). A moment counts as a beat (see §2): never two beats
  in one section or in neighbouring sections.
- **Numbers.** picture-develops runs 1.6–1.8 s; photo-chapters takes
  about 2/3 of a screen of scroll per chapter (3 chapters = 3 screens
  live); letters-assemble is 2–5 words; a counter runs once per page
  and only once; reveal ease is `cubic-bezier(.22,1,.36,1)`; reveals
  run 600–1000 ms.
- **Still rule (no exception).** Every moment has a static variant
  for a phone, for reduced motion, and for no script / a failed
  module — and the still state shows the finished composition. The
  three moments light enough to run on a phone are word-highlight,
  picture-develops (film look), and photo-chapters; the rest rest on
  a phone. Nothing on a card ever moves on scroll: a moment sits on a
  hero, a statement, one section, a transition, or the close — never
  in a card, a plan, a result, or a bento cell.
- **Scroll reveals vs moments.** A page takes either the M4 scroll
  reveal or a dealt moment in a given section, never both in the same
  section. The M4 reveal is retained as the default; a dealt moment
  replaces it where the deal puts one. (Proposed note for the M4
  rule; the M4 reveal itself is unchanged.)

Big scenes (tech pages only, 11 in the source set, at most 1 per page,
live for hold + 1 screens, still on a phone and under reduced motion)
are the page's one effect: a page with a big scene takes no scrub
narrative, and a page with a scrub narrative takes no big scene. A big
scene's section is never adjacent to a moment's section.

## 10. Mobile: native 9:16 chain, never a silent crop

- The phone build is a parallel chain rendered natively in 9:16.
  Centre-cropping the desktop chain is an explicitly labelled
  no-budget fallback only — it is never shipped by default, and never
  shipped silently. A shipped crop must say so in the page's check
  record, with the reason.
- Phone encodes (video engine): 720 px wide, `-g 4`, crf 23; if seeks
  still stall, `-g 2`, down to all-I-frame. The phone file must be
  verified as the file actually served: check `videoWidth <
  videoHeight` on the phone build.
- The DOM / sequence implementation has no second encode to verify,
  but the same check applies in its own terms: at phone width the
  stage is laid out from the 9:16 composition (taller stage, stacked
  copy), not by cropping the desktop composition with overflow
  hidden.

## 11. Encoding parameters (video engine)

For a real video implementation. A DOM / sequence implementation does
not encode anything and skips this section — but it must not claim
these numbers as its own; its check record says which renderer it
uses.

- Native resolution, no downsampling; crf ~20; small GOP `-g 8`
  (`-keyint_min 8`, `-sc_threshold 0`); light sharpening
  `unsharp=5:5:0.8:5:5:0.0`; audio stripped (`-an`); `+faststart`.
- Mobile file: 720 px wide, `-g 4`, crf 23 (see §10 for the fallback
  ladder).
- Never shrink quality to buy smooth seeks: a soft video is still a
  soft video. Fix seeks with the GOP size and the blob loading in §7,
  not with resolution.

## 12. QA — how a seam is judged

- **Seam screenshots.** Capture the frame just before and just after
  every seam. The two frames must be near-identical in composition:
  same subject position, same camera angle, same framing.
- **Judge by composition, not by raw PSNR.** A correctly locked seam
  can still read only ~18–25 dB PSNR at 720p / 1080p — the number is
  not the verdict. If the composition matches and the PSNR sits in
  that band, the seam passes. If the composition does not match, the
  seam fails whatever the number says.
- **Phone stress.** CPU throttled 4–6×, fast scroll through the whole
  track: the page must not freeze. Verify the phone file actually
  served is the mobile encode (`videoWidth < videoHeight`).
- **iOS Safari.** Check specifically for a black screen on first
  paint (the priming fix in §7) and for the layout re-assembling
  correctly after rotation.
- **No-video QA.** The same checks, translated: capture the boundary
  state at each beat join (the DOM stand-in for the seam frames) and
  judge by composition; run the 4–6× CPU throttle fast-scroll test
  against the rAF loop; confirm the still state under reduced motion
  and at phone width.

## 13. What is deliberately not taken

- **The paid video-generation pipeline.** The source engine's
  generation chain (paid clip generation, its cost model, its model
  list) is not part of this pattern. frontcraft is a zero-cost design
  system, and generated video is not available on this account's
  region in any case — a pipeline that cannot run here is not shipped
  as a pattern.
- **Per-seam reversal as a default.** Architecture B's reversal at
  every seam is allowed only under the diorama / miniature-model
  condition in §4. It is never the default.
- **Matte extraction as a shipped step.** Background-removal tooling
  from the source is not copied; a page that needs a cut-out uses its
  own asset pipeline and records it.
- **Centre-crop as a silent mobile default.** See §10: a crop ships
  only as a labelled no-budget fallback, never by default.

## 14. Self-check hooks

- `grep -rn "animation-timeline" src/` — every match sits inside
  `@supports (animation-timeline: view())` plus the reduced-motion
  and `min-width: 40rem` guards in §7/§8. A scroll-linked animation
  outside those guards is a failure.
- `grep -rn "Lenis\|lenis\|smooth-scroll" src/` — 0 matches. A
  smooth-scroll library on a scrub page is a failure.
- `grep -rn "scroll" src/ --include="*.tsx" --include="*.ts"` — every
  scroll listener on the page is the scrub engine's single passive
  target recorder (or an `IntersectionObserver` fallback per §8.5).
  A second scroll listener is a failure.
- Count the beats in the narrative's data file: 5–7. Count the
  scrub narratives on the page: 1. Count the dealt moments: 1–2.
- Reduced-motion check: with `prefers-reduced-motion: reduce`, the
  page shows the finished composition with no video loaded, no scrub
  running, and no particles. At 390 px the stage uses the 9:16
  composition and no horizontal overflow appears.

## Sources

Adapted, in frontcraft's own system (tokens, anti-slop rules,
self-check gate), from three MIT sources studied in separate research
directories, never merged into this repo: Scroll World (MIT, 11,638
stars) for the scrub engine, seam method, camera grammar, hardening
checklist, encoding parameters, and QA method; Hallmark
scroll-choreography (MIT, 67,640 stars) for the four CSS recipes in §8;
Taste Skill moments, scenes, and effects-usage (MIT, 126,281 stars) for
the dealt-moment budget, the still rule, and the big-scene relation in
§9. The source material is method and numbers, not code: no source
files were copied, and the paid generation pipeline from the first
source was not taken (see §13). Licences recorded per DECISIONS.md D11.
