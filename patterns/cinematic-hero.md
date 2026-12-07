# Cinematic hero — motion as the Hero's main visual

A Hero whose main visual moves: a silent looping video, or a
canvas/WebGL scene that stands in for one. This pattern is the
contract that makes motion pass S22 instead of failing it — a
doodle fails because it shows nothing real, and unmeasured motion
fails the same way, because it shows the product as a blur the
reader cannot inspect.

Technique vocabulary (seamless video loops, word-by-word blur
titles, mouse-scrub video, spotlight reveal, depth carousel,
scroll stories, Three.js true 3D) is named in the MotionSites free
Claude skill (MIT instructions). This pattern takes the technique
names and writes its own contract in frontcraft's numbers. No
prompt text and no media is copied from that source.

## 1. When to use it — and when not to

Use a motion hero only when the motion **is** the subject:

- A place page, where the place moves (sea, sky, a street at
  dusk). The motion is the place.
- A film, a performance, or a product whose use is movement.
- A 3D product the reader must see turn.

Do not use it:

- On a SaaS dashboard, a console, settings, admin, or any
  data-dense screen (D6: 0 hero effects there).
- As decoration on a page whose subject does not move. Motion
  that decorates is a hero effect spent on nothing, and the page
  still pays the transfer budget for it.
- To show a product a still miniature shows better (S22's
  miniature UI, spec card, or photograph). If the still answers
  the reader's question, the motion is not the Hero.
- Together with a scroll narrative (S28). Each claims the page's
  one hero effect (D6); a page never carries both.

## 2. The contract — six clauses, all of them checked

### 2.1 Silent, always

Autoplay in a browser is muted-only: a video that autoplays with
sound does not play. The hero never unmutes itself and never
carries a soundtrack the reader did not ask for. A sound toggle is
a user action on a control, not part of the hero. A canvas scene
has no audio track at all — state that in the check record rather
than leaving it ambiguous.

### 2.2 The loop is seamless

First frame == last frame. One continuous shot: no cuts, no
narrative arc, no title card inside the loop. A cut inside a loop
breaks the seam and the reader sees the restart. The loop runs
indefinitely, so clause 2.5 (pause control) always applies — there
is no duration short enough to skip it.

### 2.3 A still twin exists and is shown

The poster frame is the first frame of the loop, and it is also
the frame the page shows under reduced motion. The twin is the
same composition — same framing, same caption — not a different
image. A visible **Still** control shows the twin on demand, so a
reader who wants the page to stop can stop it without leaving.
A canvas scene's twin is the same canvas rendered once at t = 0
with the animation loop stopped.

### 2.4 Under reduced motion, nothing moves and nothing loads

`prefers-reduced-motion: reduce` → no video is loaded, no rAF
loop runs, only the still frame remains. The pause control is
hidden (there is nothing to pause). The page reads complete in
the still state: the copy, the caption, and the action are all
present, and the still frame is the finished composition, not a
loading placeholder. Same rule as S28's still state.

### 2.5 Text never floats unmeasured over moving pixels

Preferred: the copy sits on a solid token surface beside the
motion (a split hero — text column on `bg-background`, motion
column carrying the scene). Contrast is then the normal token
pair, computed once.

Allowed, with measurement: text over the motion, only with a
scrim, and only when the ratio is computed against the lightest
frame under the text **and** the darkest frame under the text,
both ≥ 4.5:1, both recorded in the page's check record. This is
S24's both-backdrops method applied to motion. One frame measured
is a FAIL — the loop's brightest frame is the one the reader
actually reads against.

### 2.6 Budget

- The motion hero is the page's **one hero effect** (D6). No
  second orchestrated entrance on the same viewport, no other
  looping motion on the page.
- The media counts against the check-13 transfer budget
  (1500 KiB warn / 3000 KiB fail for the whole page). A video file
  that alone exceeds the page budget fails the budget — compress
  the loop or shorten it, do not waive the budget.
- Canvas/WebGL: ≤ 4 live contexts per page (check 13), one rAF
  loop owned by the hero, transform and opacity only.
- A pause control is present whenever the motion runs past 5s —
  which a loop always does (§4).

## 3. The canvas stand-in

A real looping video is a file the repo does not ship (no
generated video is available on this account's region, and a
stock clip would be someone else's footage). The demo
(`examples/cinematic-hero/`) proves the contract with a
procedural canvas scene instead: layered waves drawn from sine
curves, a drifting light, no assets, no network. The canvas
proves the checkable part of the contract — the still twin, the
reduced-motion still, the pause control, the split-hero contrast,
the one-effect budget.

What it does **not** prove, and the check record says so: real
video compression artefacts, real 3D load time, and the transfer
budget of a video file. A page that ships a real video re-checks
clause 2.6 against the actual file. The canvas is a stand-in for
the contract, not a claim that video behaves the same.

Canvas colours live in the token file as custom properties
(`--sea-*`) and are read with `getComputedStyle` — never as hex
literals in a `.tsx` file (check 7).

## 4. The pause control

- A 32px solid disc, 12px from the bottom-right of the media
  (the same pause-control numbers as the motion budgets in
  `rules/design-tokens.md` §7).
- A real `<button>` with `aria-pressed` and a text label ("Pause
  motion" / "Play motion") — not an icon-only div. Keyboard
  reachable, focus visible.
- Pausing stops the rAF loop (canvas) or pauses the video, and
  leaves the current frame visible — it does not hide the media
  or jump to the poster. Resuming continues from the same frame.
- Under reduced motion the control is not rendered: there is
  nothing to pause, and a dead control is worse than no control.

## 5. Contract at a glance

| Clause | Number | How it is checked |
|---|---|---|
| Silent | always muted, no self-unmute | code read; no audio track in the media |
| Seamless loop | first frame == last frame, no cuts | visual: watch one full loop, the restart is invisible |
| Still twin | poster == first frame == reduced-motion frame | the Still control shows the same composition |
| Reduced motion | 0 video loaded, 0 rAF, still only | `prefers-reduced-motion: reduce` render |
| Text contrast | ≥ 4.5:1, both extremes when over motion | ratios in CHECKS.md; split hero preferred |
| Budget | 1 hero effect, media inside 1500/3000 KiB transfer | check 13; 0 on data-dense screens |
| Pause control | 32px disc, 12px from bottom-right | rendered, keyboard reachable, stops the motion |
| Caption | subject + date, like any Hero visual (S22) | caption under the media; procedural scenes say so |

## 6. Bad vs Good

```tsx
// Bad — S22: a looping video with no still twin, text over unmeasured pixels
export function HeroBad() {
  return (
    <section className="relative">
      <video src="/hero.mp4" autoPlay loop />
      <h1 className="absolute inset-0 text-white">Stay by the sea.</h1>
    </section>
  );
}
// - autoPlay with no muted attribute: the browser blocks it, or it plays with sound.
// - No poster: before the video loads the hero is an empty box.
// - No pause control, no reduced-motion branch, no still twin.
// - White text over moving pixels: the brightest frame drops it below 4.5:1
//   and nobody measured it.
```

```tsx
// Good — S22: split hero, text on a solid token surface, canvas scene with a twin
export function HeroGood() {
  return (
    <section className="grid md:grid-cols-2">
      <div className="bg-background px-6 py-16">
        <h1 className="font-display text-5xl font-semibold tracking-[-0.03em] text-foreground">
          Stay by the sea.
        </h1>
        <p className="mt-4 text-base text-muted-foreground">...</p>
      </div>
      <figure>
        <SeascapeCanvas /> {/* rAF loop + Still twin + pause control, §2–§4 */}
        <figcaption className="mt-2 text-xs text-muted-foreground">
          North shore, 06:40, 2026-12-07. Procedural scene; no footage.
        </figcaption>
      </figure>
    </section>
  );
}
// - Text on bg-background: the normal token pair, computed once (15.37:1).
// - The canvas is the page's one hero effect; the pause control is a 32px disc.
// - Under reduced motion the canvas renders one still frame and no loop runs.
```

## 7. Boundaries

- This pattern is a contract for motion media, not a prompt
  library. No prompt text is taken from any source; a prompt that
  generates a video is a brief, and this pattern governs what the
  result must satisfy once it exists.
- A scroll narrative (S28) is a different hero: it scrubs with
  scroll, this one loops on its own. A page carries one or the
  other, never both — each is the page's one hero effect.
- Hero entrance motion (staged entrance, blur + translate) stays
  in `patterns/motion-recipes.md` (M11/M16). This pattern governs
  the media; the entrance governs the copy. The two budgets are
  the same budget: one hero effect.
- A video file's transfer size, codec, and poster are the
  shipping page's problem; this pattern sets the numbers they
  must meet (clause 2.6), it does not pick the codec.
