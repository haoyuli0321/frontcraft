# frontcraft — Liquid glass

> Glass as a material, not a theme: three grades, measured tints, a
> press light that answers a press and nothing else, and hard budgets
> on where glass may appear at all. The normative rule is S24 in
> `rules/anti-slop.md`; this file is the material spec and the
> recipes. The measured values below come from a study of
> [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)
> (MIT, 1,391 stars, studied 2026-12-06 in a separate research
> directory, never merged into this repo) — its WebGL refraction
> engine, its press-light constants, and its per-component "use it
> for / not for" boundaries. What was taken, what was deliberately
> not taken, and why, is recorded in `DECISIONS.md` D16. Nothing in
> this file is copied from the source: the values are restated here
> as frontcraft's own material spec, and the implementation is plain
> CSS (`backdrop-filter`, a white tint, a 1 px rim light) in the
> project's token file — no WebGL, no new dependency.
>
> **The rules every recipe obeys:**
>
> - Glass is a surface with a job, never a page treatment. At most
>   1 glass card and at most 3 glass controls per viewport; 0 glass
>   on a data-dense screen (tables, consoles, settings, admin).
> - The text on glass computes to ≥ 4.5:1 against the lightest and
>   the darkest backdrop the glass can sit over. The tint is a
>   cover, not a background.
> - The press light appears on press only — never on hover, never on
>   rest, never following the pointer.
> - Reduced motion freezes the glass. The frost and tint stay; they
>   are not motion. The plain CSS glass is the no-WebGL look, so no
>   separate fallback is written around it.

---

## §1 — The three grades

One material, three grades. A surface picks exactly one grade, and
the grade is recorded in the component (a class name, a comment, or
both). Mixing grades on one surface — a clear button with a frosted
card's tint — is a failure: the grades differ in tint and blur, and
a surface that cannot say which grade it is has no measured text
contrast.

| Grade | Frost (backdrop blur) | Tint (white cover) | Saturation | Use |
|---|---|---|---|---|
| Clear | `blur(3px)` | 0.60 light / 0.10 dark | 1.5× | Buttons, tabs, small controls over something worth bending |
| Frosted card | `blur(3px)` | 0.85 light / 0.62 dark grey (`#282828`) | 1.5× | One small card of content over colour, imagery, or motion |
| Tinted | `blur(12px)` | The element's own background token | 1.5× | A control over a flat empty panel, where clear glass has nothing to bend |

Notes on the table:

- **Frost is 3 px in both clear grades.** The 3 px is the frost
  over the bent picture, not the control's blur: a button's
  `blur(12px)` is the fallback blur of its whole surface, the
  card's `blur(3px)` is the frost on its face. Do not raise either
  number to make the glass "more visible" — a blur above 12 px on
  a control or above 3 px of frost on a card is a frosted panel,
  not glass, and it fails S24.
- **Tint is a cover, not a colour.** Clear glass at 0.60 white
  over a dark teal panel reads as a light grey pill, not as a
  teal button — the backdrop shows through at 40%. Tinted glass
  takes the element's own background token and the tint is the
  token itself. Never set a tint by eye: compute the text ratio
  against both backdrops (§3) and raise the tint (clear 0.60 →
  0.85) or switch grades when either side fails.
- **The rim is a 1 px light, not a border.** Light glass draws
  no line at its edge; dark glass draws a white line at 45%,
  0.95 px wide, just inside the rim, with a 0.1 px black outline
  at 17% on the very edge (below one device pixel — the CSS
  version drops the outline and keeps the line). The rim also
  pulls the backdrop toward the centre by 6.5% of the viewport,
  fading as `(1 − d / (0.7 × half))^12`, so the bend stays close
  to the edge. In the CSS version the pull is approximated by
  the blur plus the rim light; real refraction needs WebGL and
  is out of scope for frontcraft examples (D16).
- **Corners follow the project token.** Glass does not invent a
  corner: buttons use `rounded-md` (S05 — the pill is a kit
  default, not a glass requirement), cards use `--radius-lg`.
  The kit's 28 px card corner is a kit default, not a material
  requirement.

## §2 — The CSS implementation (one place, in the token file)

Glass lives in the token file (`src/index.css`), as `.glass-*`
classes, so a component file never names a blur radius, a tint
value, or a colour. This is also what makes the glass the
no-WebGL look: there is no engine to fail, so there is no
fallback branch to maintain. The Tidepool example
(`examples/interaction-showcase`) is the reference implementation.

```css
/* M9 glass controls: plain-CSS glass (patterns/liquid-glass.md §2).
   No WebGL, no new dependency: backdrop blur + a white tint + a 1 px
   rim light. These classes are the no-WebGL look of the kit's glass,
   so there is no separate fallback to maintain. */

/* Frosted card — one small card over colour, imagery, or motion.
   Frost 3px, tint 0.85 white (light) / 0.62 dark grey (dark),
   saturation 1.5x. The soft shadow is part of the material: it is
   what separates frosted glass from a flat panel (S24 allows exactly
   this shadow, on at most 1 glass card per viewport). */
.glass-card {
  background: rgb(255 255 255 / 0.85);
  -webkit-backdrop-filter: blur(3px) saturate(1.5);
  backdrop-filter: blur(3px) saturate(1.5);
  border: 1px solid rgb(0 0 0 / 0.1);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.5),
    0 16.5px 36px rgb(0 0 0 / 0.08),
    0 26.4px 55.9px rgb(0 0 0 / 0.08);
  color: var(--foreground);
}

.dark .glass-card {
  background: rgb(40 40 40 / 0.62);
  border-color: rgb(255 255 255 / 0.45);
  color: var(--foreground);
}

/* Clear button — tint 0.60 white (light) / 0.10 white (dark),
   blur 12px, rim light on the top edge. Text is the foreground
   token; the ratio is computed against both backdrops (S24). */
.glass-button {
  background: rgb(255 255 255 / 0.6);
  -webkit-backdrop-filter: blur(12px) saturate(1.5);
  backdrop-filter: blur(12px) saturate(1.5);
  border: 1px solid rgb(0 0 0 / 0.1);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.5),
    0 1px 2px rgb(0 0 0 / 0.05);
  color: var(--foreground);
}

.dark .glass-button {
  background: rgb(255 255 255 / 0.1);
  border-color: rgb(255 255 255 / 0.15);
}

/* Tinted button — the element's own background token, blur 12px,
   text from that background's foreground token. */
.glass-tinted {
  background: var(--primary);
  -webkit-backdrop-filter: blur(12px) saturate(1.5);
  backdrop-filter: blur(12px) saturate(1.5);
  border: 1px solid transparent;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.25);
  color: var(--primary-foreground);
}

/* One-word badge — 22 x 64 px, one word of at most 6 letters. */
.glass-badge {
  background: var(--primary);
  -webkit-backdrop-filter: blur(3px);
  backdrop-filter: blur(3px);
  color: var(--primary-foreground);
}

/* Press light — a white radial highlight, strength 0.30 (light) /
   0.16 (dark), radius about 0.9x the longer side. It appears on
   :active only: rise 0.24 s in, fade 0.42 s out. It never appears
   on hover and never follows the pointer. The CSS version centres
   the light; the WebGL version tracks the press point. */
.glass-press {
  background: radial-gradient(
    120px circle at center,
    rgb(255 255 255 / 0.3),
    transparent 70%
  );
  opacity: 0;
  transition: opacity 0.42s ease-out;
}

.glass-button:active .glass-press {
  opacity: 1;
  transition-duration: 0.24s;
}

.dark .glass-press {
  background: radial-gradient(
    120px circle at center,
    rgb(255 255 255 / 0.16),
    transparent 70%
  );
}
```

Rules for the implementation:

- **No `backdrop-blur` utility in a component file.** The grep in
  S24 enforces it. A component that names its own blur radius has
  invented a fourth grade.
- **No colour value in a component file.** The glass classes carry
  every colour; the component carries layout, text, and state.
  (The same rule the M7 spotlight follows in Tidepool's
  `src/index.css`.)
- **The press light is a child span, not a pseudo-element.** It
  needs `aria-hidden="true"` and `pointer-events: none`, and it
  must sit inside the button so `:active` on the button reaches
  it. A `::before`/`::after` highlight is invisible to the
  backdrop rule in §4 — the glass cannot see pseudo-elements
  behind it, and the same applies to its own light.

## §3 — Text on glass: compute both sides

A tint is a cover, not a background. The effective background
behind text on glass is:

```
effective = tint × white + (1 − tint) × backdrop
```

Compute the text ratio against the lightest backdrop the glass
can sit over **and** against the darkest one. Record both numbers
in the page's `CHECKS.md`. The Tidepool M9 demo records:

| Pair | Light | Dark | Required |
|---|---|---|---|
| Card text (foreground) on card over plain card | 19.80:1 | 15.24:1 | ≥ 4.5:1 |
| Card text (foreground) on card over the tide line | 15.48:1 | 6.07:1 | ≥ 4.5:1 |
| Button text (foreground) on the muted strip | 19.13:1 | 10.57:1 | ≥ 4.5:1 |
| Tinted button text on primary | 7.59:1 | 9.36:1 | ≥ 4.5:1 |
| Badge text on primary | 7.59:1 | 9.36:1 | ≥ 4.5:1 |

(The numbers above are Tidepool's token pairs, computed with the
`rules/design-tokens.md` §5.2 method from the token file; a project
with different tokens recomputes its own. The method is
`rules/design-tokens.md` §5.2.)

One pair that fails, and the rule it forced: muted text on the glass
card over the tide line computes to 4.29:1 on light and 2.45:1 on
dark — below the 4.5:1 floor. The line moves under the card, so no
placement of muted text on the card is safe. Glass cards use
foreground text only; hierarchy inside the card comes from weight
and size, never from a muted colour.

When either side fails, in order: raise the tint (clear 0.60 →
0.85), move the glass to a lighter or darker backdrop, or switch
to tinted glass with a solid token background. Never fix it by
making the text bolder, larger, or a different colour — the
failure is the tint, not the type.

## §4 — The backdrop: flat colour and plain DOM

Clear glass needs something to bend. The backdrop behind glass
is flat colour and plain DOM only — a line, text, or a flat
colour shape. The kit's own demos use coloured shapes, lines,
and text as backdrops, never gradients or images, because the
glass cannot see them. What glass cannot see, it cannot bend:

- Shadows, `::before` / `::after`, conic gradients, masks,
  rotation, and CSS filters behind the glass are invisible to
  it. A backdrop built from any of those reads as a flat panel
  under the glass — the bend has nothing to show.
- A busy photograph behind glass is the same failure in the
  other direction: the frost blurs it into noise and the text
  on the glass has no measurable backdrop to compute against.
  Glass over a photograph needs the photograph to be a flat,
  known colour field first (a tinted scrim with a token colour),
  or it needs to be tinted glass instead.

**Bad vs Good (backdrop):**

```tsx
// Bad — clear glass over a flat empty panel: nothing to bend,
// so the glass reads as a grey pill
<div className="rounded-md bg-background p-4">
  <button type="button" className="glass-button">Save this walk</button>
</div>

// Good — the same button on a muted strip with a tide line behind
// it, and the card over the chart itself
<div className="relative overflow-hidden rounded-md border border-border bg-card">
  <TideVisual station={station} now={now} />
  <div className="glass-card static md:absolute md:bottom-4 md:left-4">
    <p className="text-sm font-medium text-foreground">{station.name}</p>
  </div>
</div>
<div className="mt-4 flex flex-wrap items-center gap-2 rounded-md bg-muted p-4">
  <button type="button" className="glass-button">Save this walk</button>
</div>
```

## §5 — When to use which grade

| Need | Grade | Notes |
|---|---|---|
| One action: a call to action, a toolbar button, a link that looks like a button | Clear | Over imagery or colour, where the bend shows. Not for an async action whose result belongs on the button, not for choosing between options, not for every button of a dense form — glass is for the action that matters. |
| One async commit whose result belongs on the button (Deploy, Publish, Add to cart) | Clear, with a merged state | The success state stays on the button. One such button per screen — the merged droplet is the page's one gooey effect. |
| Tabs or a segmented control with a sliding lens | Clear | The lens travels on the `slide` spring (ω 14, ζ 0.75 in the source's numbers; in frontcraft, the `smooth` preset). The lens is the selection; the options are plain text. |
| A one-word badge ("New", "Beta") | Clear, badge size | 22 × 64 px, one word, ≤ 6 letters. A status with more to say is a plain element. |
| A deliberate action a stray tap must not trigger (slide to send, slide to unlock) | Clear, slide track | The thumb springs back if released early. The track is a surface, not a button. |
| A small card of content over colour, imagery, or motion (a weather widget, a now-playing card) | Frosted card | Never a layout box, sidebar, or inspector. One per viewport. `live` only when something actually moves behind it. |
| A toolbar: related actions in one body of glass | Clear, one body | One tab stop, arrow keys between items. Never a glass button inside a glass group — the group is the glass. |
| Picking a value on a range (volume, brightness) | Clear, slider | The pill opens into a wide lens while held. |
| An on/off setting that takes effect at once | Clear, switch | The knob is clear glass as it crosses the track. Sizes 22 / 28 / 36 px; centred in its row. |
| A field that searches several kinds of things | Clear, search | 48 px tall, clear glass: give it something to bend. It grows into its own results — never add a results list under it. |
| A task the whole page waits for (a short form, a rename, a question before a delete) | Frosted card, dialog pane | Frosted further than a card. Ask only when it matters; at most 3 answers; Cancel first, the main action last. |
| The one step that changes the whole screen (sign in, pay, open the product) | Page turn, not a component | One per app, not one per screen. |

**When NOT to use glass at all:** a data-dense screen (tables,
consoles, settings, admin) — 0 glass; a layout box, sidebar, or
inspector (plain panels with their own background and border);
every button of a dense form; a badge with more than one word;
a second async action button on the same screen; a control whose
backdrop is a busy photograph with no scrim.

## §6 — Motion: press, travel, and the springs behind them

Glass motion is press feedback and travel, nothing else. The
source's measured springs (angular frequency ω in rad/s, damping
ratio ζ; ζ < 1 overshoots once) are the reference; frontcraft
implementations use the named presets in `lib/motion.ts` and the
numbers below only to choose which preset and which duration.

| Motion | Source spring (ω / ζ) | frontcraft equivalent |
|---|---|---|
| Press (button compresses, then settles) | 16 / 0.60 | `snappy` (400 / 30), scale 0.97 |
| Hover width/height wobble (the glass breathing under the pointer) | 17 / 0.42 (x), 12 / 0.34 (y) | Not taken: S13 allows no hover swell. Hover is a background/opacity tween only. |
| Droplet separating / melting back | 5 / 0.72 out, 13 / 0.70 in | `gentle` (120 / 14) out, `snappy` (400 / 30) in — only on the one async action button per screen |
| Lens sliding to the newly selected option | 14 / 0.75 | `smooth` (200 / 20) |
| Dragged lens following the finger | 40 / 0.999 | `snappy` (400 / 30); the drag follows the pointer, it does not lead it |
| Button pulled after the pointer (gel stretch) | Release 0.5 s, overshoot 0.42 | Not taken: frontcraft has no pull gesture. A button that follows the pointer is a failed check. |

Other measured timings from the source, restated as frontcraft
budgets:

- **Label change inside a glass button** (Save → Saved): the new
  label comes in out of a blur, letter by letter for plain text,
  over 0.25 s (`quick`) to 0.40 s (default) — inside the 0.2–0.5 s
  feedback budget. A label change with no blur-fade is a failed
  check; a label change over 0.5 s is a failed check.
- **Press light timing:** rise 0.24 s, fade 0.42 s (§2). The light
  holds at least 0.2 s (`hold`), so a fast tap still reads.
- **One height per row:** a row of glass controls is 40 px or
  48 px tall and everything in it takes the size that gives that
  height. Never scale a control or override its height. Switch
  (22 / 28 / 36 px) and checkbox (18 / 22 / 28 px) sit centred in
  the row.
- **Gap:** 8 px between the controls of a row, 12 px between
  rows, 16 px of padding in a panel, 12 px between panels, and at
  least twice the inner gap between two groups. Two separate glass
  buttons closer than 6 px read as one body, so separate buttons
  stay 8 px or more apart; actions that belong together go in one
  button group.

## §7 — Accessibility and performance checklist

- [ ] Text on every glass surface computes to ≥ 4.5:1 against the
  lightest and the darkest backdrop it can sit over (§3); both
  numbers are recorded in the page's `CHECKS.md`.
- [ ] The glass badge holds one word (≤ 6 letters); a glass
  button's label names its action; a glass switch has
  `role="switch"` and `aria-checked`, and works from the keyboard
  (Space / Enter — it is a real `<button>`).
- [ ] The press light appears on press only. Hover the glass: no
  light. Rest the pointer on it: no light. Tab to it and press
  Space: the light appears at its centre.
- [ ] Reduced motion: the glass is static (no swell, no press
  scale, no travelling lens, no pull). The frost and tint stay.
  The page's "Reduce motion" toggle, where one exists, freezes
  the glass too.
- [ ] Focus is visible on every glass control: a 2 px ring, 2 px
  offset (`focus-visible:ring-2`), on the control itself — never
  hidden by the frost.
- [ ] At most 1 glass card and at most 3 glass controls per
  viewport; 0 glass on data-dense screens; `live` glass at most
  1 per page and never with a canvas/WebGL hero on the same page.
- [ ] `backdrop-filter` cost: glass is a composited layer per
  surface. A page with more than 3 glass surfaces stutters on a
  slowed-down phone profile — that is the budget, not a tuning
  knob. If the page needs more glass, the page needs fewer glass
  surfaces, not a faster blur.
- [ ] No `backdrop-blur` utility and no colour value in any
  `.tsx` file; the glass lives in the token file's `.glass-*`
  classes (S24 grep).
- [ ] No glass surface is the page's only way to do something:
  the action behind the glass button also exists as a plain
  control or link somewhere the glass does not cover. (Glass is
  a material for controls, not a gate in front of them.)
