# Anti-slop rules

Normative. Every rule in this file is a ban with a greppable or visual test and a
replacement that names exact tokens, values, or classes. A page that matches any
pattern below fails the frontcraft self-check (`skills/self-check/SKILL.md`) and
must be fixed before handover, regardless of how it looks in a single screenshot.

Conventions used in this file:

- **Pattern ID:** `S01`–`S31`. Cite the ID in review comments (for example,
  `S01: gradient wash`).
- **Detect:** a command that can be run, or a visual test with a numeric
  threshold. If the test passes, the pattern is present.
- **Why:** one concrete mechanism. No taste claims.
- **Replacement:** exact tokens, values, or classes. If the replacement names a
  token, that token must exist in the project's token file
  (`rules/design-tokens.md`).
- **Bad vs Good:** real TSX/Tailwind that compiles in a React 19 + TypeScript +
  Tailwind CSS v4 project. `Bad` is the banned form. `Good` is the replacement.
  Both snippets use only classes and tokens defined in
  `rules/design-tokens.md`; neither snippet invents a hex value, a size off the
  type ramp, or a spacing value off the spacing scale.
- **Counts:** a page fails if it matches any single pattern. There is no
  allowance for "one small instance". Fix the instance or record the exception
  with a named reason in the page's review note; an unrecorded instance is a
  failure.
- **Coverage:** how the rule is enforced. `auto` — an executor decides
  (`scripts/check.mjs` on source, `scripts/qa.mjs` on the rendered
  page). `semi-auto` — an executor flags candidates (WARN) and a human
  confirms. `manual` — human judgement; the Detect text says what to
  look at. Coverage describes enforcement, not importance: a manual
  rule fails the gate exactly like an auto one.

## How to use this file

1. Run `node scripts/check.mjs <project-dir>` over the page source and
   `node scripts/qa.mjs <dist-dir>` over the built page before the
   visual review. The Detect greps below are what the executors encode;
   run them by hand only where coverage says manual.
2. Open the page at 1440 px and at 390 px. For each section, ask: does this
   section repeat the structure, spacing, radius, shadow, or copy shape of the
   previous section? If yes, name the pattern ID.
3. Fix by applying the `Replacement`, not by changing the banned value to a
   different banned value (for example, swapping a purple gradient for a blue
   gradient does not fix S01; swapping an emoji for a different emoji does not
   fix S02).

---

## S01 — Purple/blue gradient wash background

**Coverage:** auto — check.mjs gradient-wash classes.

**Detect:** grep for `bg-gradient-to-` combined with `purple`, `violet`,
`indigo`, `blue`, or `from-` + `to-` on a `<section>`, `<main>`, `<body>`, or
hero wrapper. Visual test: take a screenshot, sample the background at 5
points across the viewport width; if hue moves monotonically through
240–280 (purple) or 210–240 (blue) over more than 50% of the viewport height,
the pattern is present.

```bash
grep -rnE 'bg-gradient-to-(b|br|tr|r)[[:space:]]+[^"]*(from-(purple|violet|indigo|blue|fuchsia)|via-(purple|violet|indigo|blue))' src/
grep -rnE 'from-(purple|violet|indigo|blue)-[0-9]{3}' src/
```

**Why:** a full-viewport linear gradient from one saturated hue to another
produces the same 2-stop signature on every generated page: identical
`from-*-500 to-*-600` classes, identical diagonal direction, identical
saturated backdrop behind identical white text. The page is identified by its
background class string before any content is read.

**Replacement:** one solid surface token per section. Page background:
`bg-background`. Alternate section background: `bg-muted` (Radix step 2 /
shadcn `--muted`). Accent appears only on a single element per viewport:
one `bg-primary` button, one `text-primary` link, or one 4px `border-l-4
border-primary` rule. Gradient is allowed only inside a single 1-element
hero effect (see D6: at most 1 hero effect per page) and only when the
gradient is defined as a token in `tokens.css`, never as an inline
`from-`/`to-` class.

**Bad vs Good:**

```tsx
// Bad — S01
export function Hero() {
  return (
    <section className="bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 px-6 py-24 text-center text-white">
      <h1 className="text-5xl font-bold">Ship faster</h1>
      <p className="mt-4 text-lg text-white/80">The platform for modern teams.</p>
    </section>
  );
}
```

```tsx
// Good — S01: solid surface, one accent element, hierarchy from type
export function Hero() {
  return (
    <section className="border-b border-border bg-background px-6 py-16 md:py-24">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-foreground md:text-6xl">
          Ship faster
        </h1>
        <p className="mt-4 text-lg leading-7 text-muted-foreground">
          The platform for modern teams.
        </p>
        <a
          href="/signup"
          className="mt-8 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Start free trial
        </a>
      </div>
    </section>
  );
}
```

---

## S02 — Emoji as icons or bullets

**Coverage:** auto — check.mjs emoji scan.

**Detect:** grep for any emoji code point in `src/` (range `U+1F300–U+1FAFF`,
`U+2600–U+27BF`, `U+2190–U+21FF` used as bullets). Visual test: any list
item, button, heading, or card whose leading visual is an emoji character.

```bash
grep -rnP '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]' src/
# Count: any match is a failure. Zero matches required.
```

**Why:** an emoji renders at a different size, weight, and colour on every
operating system and browser, so the same page has 3 different icon sets
across macOS, Windows, and Android. The emoji also carries no `aria-label`,
no `data-state`, and no token, so it cannot be themed, recoloured for dark
mode, or checked for contrast. A row of emoji bullets is the same
`🚀 ✨ ✅` sequence on every generated page.

**Replacement:** one inline SVG icon per item, 16px (`h-4 w-4`) or 20px
(`h-5 w-5`), `stroke="currentColor"`, `strokeWidth={2}`, `aria-hidden="true"`,
coloured by `text-foreground` or `text-primary`. Icon libraries are allowed
only when every icon comes from the same set and the same size. Bullets use
`list-disc` or a 6px (`h-1.5 w-1.5`) `rounded-full bg-border` dot, never a
character.

**Bad vs Good:**

```tsx
// Bad — S02
export function Checklist() {
  return (
    <ul className="space-y-2 text-base">
      <li>🚀 Fast deploys</li>
      <li>✅ Zero config</li>
      <li>✨ Built-in analytics</li>
    </ul>
  );
}
```

```tsx
// Good — S02: 16px SVG, currentColor, aria-hidden
function CheckIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function Checklist() {
  return (
    <ul className="space-y-2 text-base text-foreground">
      <li className="flex items-center gap-2"><CheckIcon /> Fast deploys</li>
      <li className="flex items-center gap-2"><CheckIcon /> Zero config</li>
      <li className="flex items-center gap-2"><CheckIcon /> Built-in analytics</li>
    </ul>
  );
}
```

---

## S03 — Card-grid-everything pages

**Coverage:** semi-auto — check.mjs flags card-grid sections; sameness is judged visually.

**Detect:** count `<section>` elements whose only child layout is
`grid grid-cols-` with 2–4 columns of identical cards. Visual test: if more
than 50% of the page's vertical height is occupied by grids of cards with
the same padding (`p-6`), radius (`rounded-xl`), and shadow, the pattern is
present.

```bash
grep -rnE 'grid (grid-cols-[234]|md:grid-cols-[234])' src/ | wc -l
# Candidate finder. Fail if more than 1 section is a card grid, or if
# every section on the page is a card grid (the Replacement cap).
```

**Why:** identical `rounded-xl border bg-card p-6 shadow-sm` cards repeated
in a 3-column grid make every section interchangeable: features, pricing,
testimonials, and blog posts all render as the same 3-class signature. The
reader cannot tell which section matters, because the layout assigns the
same visual weight to all of them.

**Replacement:** at most 1 card grid per page. Other sections use a different
layout from `patterns/layouts.md`: a 2-column split (`grid md:grid-cols-2
gap-12` with text on one side and a figure/table on the other), a definition
list (`<dl>` with `border-t` rows), a table (`<table>` with `border-b`
rows), or a numbered list (`<ol>` with `text-2xl` numerals). Each section
must differ from the previous section in at least 2 of: column count,
alignment (left vs centred), background token (`bg-background` vs
`bg-muted`), or content type (table vs prose vs figure).

**Bad vs Good:**

```tsx
// Bad — S03: every section is the same 3-column card grid
export function Page() {
  return (
    <main>
      <section className="grid grid-cols-3 gap-6 px-6 py-24">
        {["Fast", "Secure", "Simple"].map((t) => (
          <div key={t} className="rounded-xl border bg-card p-6 shadow-sm"><h3 className="text-lg font-semibold">{t}</h3><p className="mt-2 text-sm text-muted-foreground">Lorem ipsum dolor sit amet.</p></div>
        ))}
      </section>
      <section className="grid grid-cols-3 gap-6 px-6 py-24">
        {["Starter", "Pro", "Team"].map((t) => (
          <div key={t} className="rounded-xl border bg-card p-6 shadow-sm"><h3 className="text-lg font-semibold">{t}</h3><p className="mt-2 text-sm text-muted-foreground">$9/mo.</p></div>
        ))}
      </section>
    </main>
  );
}
```

```tsx
// Good — S03: one card grid, then a definition list with a different structure
export function Page() {
  return (
    <main>
      <section className="px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Features</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {["Fast", "Secure", "Simple"].map((t) => (
              <div key={t} className="rounded-lg border border-border bg-card p-6">
                <h3 className="text-base font-semibold text-foreground">{t}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">Deploys finish in under 60 seconds on the standard plan.</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="border-t border-border bg-muted px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Pricing</h2>
          <dl className="mt-8 divide-y divide-border border-y border-border">
            {[{ k: "Starter", v: "$9 per seat per month, 5 projects" }, { k: "Pro", v: "$29 per seat per month, unlimited projects" }].map((r) => (
              <div key={r.k} className="grid gap-1 py-4 md:grid-cols-[160px_1fr]">
                <dt className="text-sm font-medium text-foreground">{r.k}</dt>
                <dd className="text-sm text-muted-foreground">{r.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
```

---

## S04 — ALL-CAPS micro-label above every heading

**Coverage:** semi-auto — check.mjs counts ALL-CAPS labels (cap 1); hero-only placement is manual.

**Detect:** grep for `uppercase tracking-` (any `tracking-widest` /
`tracking-[0.2em]`) combined with `text-xs` immediately above an `h1`/`h2`/
`h3`. Visual test: count headings preceded by an all-caps label; fail if
the count is ≥ 2 on one page or if every section heading has one.

```bash
grep -rnE 'uppercase.*tracking-(widest|\[0\.2em\])|tracking-(widest|\[0\.2em\]).*uppercase' src/ | wc -l
# Fail if >= 2 on one page. Allowed maximum: 1 per page, and only on the hero.
```

**Why:** the same `text-xs font-semibold uppercase tracking-widest
text-primary` label above every heading produces identical pre-heading
stamps on every section, so the label stops signalling anything and the
headings lose their own hierarchy. The mechanism is repetition of a
fixed 4-class string, not the caps themselves.

**Replacement:** maximum 1 all-caps label per page, on the hero only, and
only when it names the product or the page subject in ≤ 3 words
(`text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground`).
Section headings use size and weight only: `text-2xl font-semibold
tracking-tight` (`text-[28px] leading-[36px] tracking-[-0.02em]`), no label,
no rule, no icon above them. If a section needs a kicker, use a sentence
in `text-sm text-muted-foreground` below the heading, not a label above it.

A section still needs an opening; it just cannot be the label. Twelve
ways in, each riding on a fact, a destination, or an identifier already
present — never on a name for what comes next:

1. **Nothing:** air above, the heading flush.
2. **The heading announces itself:** the subject in its first two words.
   Usually the best move.
3. **A lead-in inside the paragraph** in a heavier weight, never on its
   own line.
4. **A drop cap,** one a page, first paragraph only.
5. **A rule that does more than rule:** hairline, fleuron, double rule,
   colour edge, or pure gap; one divider language, varied in weight and
   placement from seam to seam.
6. **A numeral at graphic scale,** one a page at most and never in the
   hero by habit: only when the number is real and is the point.
7. **A real ordered list** with a counter when the sequence is genuine.
8. **A caption below** the content instead of a label above it.
9. **Marginalia** in the outer margin beside the body.
10. **A change of paper:** the band's edge is the break.
11. **A running head or folio:** continuous chrome at the page edge,
    legal because it persists rather than announces.
12. **Persistence:** the heading stays in view while its content scrolls
    beneath.

Two moves may share a section; three is noise. Rotate the opening
against the page's other sections. Legal labels that are not openings
(and do not count against this rule): a figure caption, a table header,
a form label, a legend, a nav or tab label, a byline or time element,
a unit after its figure, a code block's real filename, a live status
chip, one linked announcement that goes somewhere real, a plan name
(which usually wants to be the heading). Beat markers inside a scroll
narrative (S28) are chapter markers in one pinned sequence, not section
openings; they do not count against the cap, but they must not use the
stamp style above — sentence case or a mono numeral, never
`uppercase tracking-widest text-primary`.

**Bad vs Good:**

```tsx
// Bad — S04
export function Section() {
  return (
    <section className="px-6 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">Features</p>
      <h2 className="mt-2 text-3xl font-bold">Everything you need</h2>
    </section>
  );
}
```

```tsx
// Good — S04: heading carries hierarchy by size and tracking alone
export function Section() {
  return (
    <section className="px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-[28px] md:leading-[36px]">
          Everything you need
        </h2>
        <p className="mt-2 text-base leading-7 text-muted-foreground">
          Three tools, one bill, no extra setup.
        </p>
      </div>
    </section>
  );
}
```

---

## S05 — Pill buttons and pill badges by default

**Coverage:** semi-auto — check.mjs rounded-full buttons; qa.mjs tap targets; badge-is-a-label is manual.

**Detect:** grep for `rounded-full` on `<button>`, `<a>` with button
classes, or `<span>` badges. Visual test: every button on the page is a
capsule.

```bash
grep -rnE 'rounded-full' src/ | grep -E 'button|<a |badge|Badge'
# Fail if any button uses rounded-full. Badges: fail if any badge uses rounded-full and is not a label.
```

**Why:** `rounded-full` on every button and badge removes the radius
distinction between a button, a tag, and a status label, so all three read
as the same capsule. The radius scale derived from `--radius`
(`rules/design-tokens.md` §6.1) exists to give buttons and cards
`rounded-md` and labels `rounded-full`; using the pill radius for both
collapses two roles into one shape.

**Replacement:** buttons, inputs, and cards use `rounded-md`
(`--radius-md`). Modals and larger panels use `rounded-lg`
(`--radius-lg`). Badges, tags, and inline code use `rounded-sm`
(`--radius-sm`). Values derive from the one `--radius` token — at the
10px default that is 6 / 8 / 10px; never write the pixel value at the
call site. `rounded-full` is allowed only for: (a) status labels and
tags (`h-6 px-2 text-xs`), (b) avatars and icon-only circular buttons
(`h-10 w-10 rounded-full`), (c) toggle thumbs. A badge that is not a label
uses `rounded-md`. Every interactive control's hit area is at least
44×44 CSS px on touch (40×40 on desktop where density permits); a
visually smaller control (for example a 40px button) pads its hit area
to 44px (`min-h-11` on the hit area, not on the visual). The WCAG 2.2 AA
baseline is 24×24 CSS px; 44px is the touch target, not the visual
size.

**Bad vs Good:**

```tsx
// Bad — S05
export function Actions() {
  return (
    <div className="flex gap-3">
      <button className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">Get started</button>
      <span className="rounded-full bg-muted px-3 py-1 text-xs">New</span>
    </div>
  );
}
```

```tsx
// Good — S05: button rounded-md, label rounded-full (label-only use)
export function Actions() {
  return (
    <div className="flex items-center gap-3">
      <button className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Get started</button>
      <span className="inline-flex h-6 items-center rounded-full bg-muted px-2 text-xs font-medium text-muted-foreground">New</span>
    </div>
  );
}
```

---

## S06 — Nested cards

**Coverage:** semi-auto — check.mjs nested-card candidates.

**Detect:** grep for a `rounded-` + `border` + `bg-card` element that contains
another `rounded-` + `border` + `bg-card` element. Visual test: a card
inside a card, with 2 visible borders and 2 background fills stacked.

```bash
grep -rnE 'bg-card' src/ | wc -l
# Manual check required: open the page; any card whose child is also a bordered card is a failure.
```

**Why:** two nested bordered surfaces create two competing frames: the
outer border and the inner border are both 1px, both the same colour, and
both the same radius family, so the eye cannot tell which frame owns the
content. The nesting also doubles padding (`p-6` inside `p-6` = 48px of
inset before content starts).

**Replacement:** one bordered surface per visual group. Inside a card, use
`border-t border-border` rows, `divide-y divide-border` lists, or a
`bg-muted` inset (`rounded-md bg-muted p-4`, no border) for a sub-block.
A sub-block that needs its own border must be moved out of the card into a
sibling section or a separate column.

**Bad vs Good:**

```tsx
// Bad — S06
export function Nested() {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="text-lg font-semibold">Billing</h3>
      <div className="mt-4 rounded-xl border border-border bg-card p-6">
        <p className="text-sm">Current plan: Pro</p>
      </div>
    </div>
  );
}
```

```tsx
// Good — S06: one card, inner block is a border-t row
export function Nested() {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <h3 className="text-base font-semibold text-foreground">Billing</h3>
      <div className="mt-4 border-t border-border pt-4">
        <p className="text-sm text-muted-foreground">Current plan: Pro</p>
      </div>
    </div>
  );
}
```

---

## S07 — Fabricated numbers in counters and stats

**Coverage:** semi-auto — check.mjs round-stat candidates; sourcing is manual.

**Detect:** grep for `useInView`, `animate(`, `count-up`, `CountUp`, or a
number that increments on scroll, then check whether the number comes from
a named data source. Visual test: any stat (`10,000+ users`, `99.9%
uptime`, `4.9★`) with no source named on the page.

```bash
grep -rnE 'CountUp|count-up|useInView|animate\(.*[0-9]' src/
# Every match must cite a data source in the same file (a named dataset, API response, or dated report). No source = failure.
```

**Why:** a counter that animates to a round number (`10,000`, `99.9%`,
`4.9`) with no source is a fabricated claim rendered as measured data.
The animation (`useInView` + `animate()`) makes the fabrication look
computed, and the round number makes it look sampled, while neither is
true. One invented stat invalidates every real stat on the same page.

**Replacement:** every displayed number must name its source and its date
in the same section: `text-xs text-muted-foreground` caption, for example
"Source: billing records, Jan–Dec 2025" or "n = 1,204 surveyed accounts,
2025-11". Round numbers are allowed only when they are the true value.
Counters animate only a value that exists in props or fetched data; the
animation is `opacity` + `y: 8px` over 0.2–0.5 s, never a count-up on a
hard-coded literal. If no source exists, delete the stat and write the
qualitative claim in prose. When no source exists for a number, do not
invent one: render a marked slot instead — the one missing-fact
mechanism, shared with `rules/copy.md` C12.3: a muted span in a dashed
outline carrying `data-fill`, at most 2 slots per page, each named in
the handoff (for example `Uptime <span class="fill"
data-fill="metric">to be measured</span>`). A slot is a visible gap,
not a claim; a fabricated round number is a claim. The single exception
is a place page's assumed hours and prices under C13.5, which carry
`data-assumed` and are listed in the review note; product and service
prices are never assumed. The same ban covers invented metric sections ("BY THE NUMBERS"
cards filled with unsourced figures) and invented copy words ("LABEL //
YEAR" formatting, and the clichés Elevate / Seamless / Unleash /
Next-Gen — none of these appear in shipped copy).

**Bad vs Good:**

```tsx
// Bad — S07: hard-coded, unsourced, animated count-up
export function Stats() {
  return (
    <div className="grid grid-cols-3 gap-6 text-center">
      <div><p className="text-4xl font-bold">10,000+</p><p className="text-sm text-muted-foreground">Happy users</p></div>
      <div><p className="text-4xl font-bold">99.9%</p><p className="text-sm text-muted-foreground">Uptime</p></div>
      <div><p className="text-4xl font-bold">4.9</p><p className="text-sm text-muted-foreground">Average rating</p></div>
    </div>
  );
}
```

```tsx
// Good — S07: value from props, source and date in the caption
type StatsProps = { activeAccounts: number; uptimePercent: number };

export function Stats({ activeAccounts, uptimePercent }: StatsProps) {
  return (
    <div>
      <dl className="grid gap-6 md:grid-cols-2">
        <div>
          <dt className="text-sm text-muted-foreground">Active accounts</dt>
          <dd className="mt-1 text-3xl font-semibold text-foreground">{activeAccounts.toLocaleString()}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Uptime, last 90 days</dt>
          <dd className="mt-1 text-3xl font-semibold text-foreground">{uptimePercent.toFixed(2)}%</dd>
        </div>
      </dl>
      <p className="mt-4 text-xs text-muted-foreground">Source: production status logs, 2025-09-01 to 2025-11-30.</p>
    </div>
  );
}
```

---

## S08 — Generic hero (centred huge heading + subtext + two buttons + screenshot below)

**Coverage:** manual — hero structure judgement.

**Detect:** visual test at 1440 px. The hero matches all 4: (1) heading
centred, `text-5xl` or larger; (2) one subtext paragraph centred below it;
(3) exactly two buttons centred below the subtext; (4) a product screenshot
or dashboard image centred below the buttons. Grep support: a hero file
with `text-center` + `text-5xl`/`text-6xl` + two adjacent `<a>`/`<button>`
elements + an `<img>` in the same section.

```bash
grep -rnE 'text-center' src/components/Hero* src/app/page.tsx 2>/dev/null
# Visual check required: all 4 traits together = failure, even if each trait alone is allowed.
```

**Why:** the 4-part stack is the same template on every generated landing
page, so the hero is recognised as a template before the heading is read.
The centred layout also wastes the left column: at 1440 px the text block
is at most 768px wide in a 1440px viewport, and the screenshot below it is
a scaled-down image of a UI the reader cannot read.

**Replacement:** pick exactly one hero structure from `patterns/layouts.md`
and use it once: (a) left-aligned text + right-aligned figure
(`grid md:grid-cols-2 gap-12 items-center`, text `max-w-xl`, figure at
full column width, readable at 1440 px); (b) editorial hero (one
`text-6xl` display line, one 18px lead, one primary button, one captioned
figure below with a 1-sentence caption); or (c) console hero (14px product
type, a table or form as the first visual, no screenshot). Two buttons are
allowed only when the second is a text link (`text-sm font-medium
text-primary underline-offset-4 hover:underline`), not a second filled or
outlined button. A full-height hero uses `min-h-[100dvh]`, never
`h-screen` (on mobile browsers `100vh` jumps as the chrome shows and
hides). A hero sized in `vh` is a failure of this rule.

**Bad vs Good:**

```tsx
// Bad — S08
export function Hero() {
  return (
    <section className="px-6 py-24 text-center">
      <h1 className="mx-auto max-w-3xl text-5xl font-bold md:text-6xl">Ship faster</h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">The platform for modern teams.</p>
      <div className="mt-8 flex justify-center gap-3">
        <a href="/signup" className="rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">Get started</a>
        <a href="/demo" className="rounded-md border border-border px-6 py-3 text-sm font-medium">Watch demo</a>
      </div>
      <img src="/dashboard.png" alt="Dashboard" className="mx-auto mt-12 w-full max-w-4xl rounded-xl border shadow-lg" />
    </section>
  );
}
```

```tsx
// Good — S08: left-aligned, one primary button + text link, figure at readable width
export function Hero() {
  return (
    <section className="border-b border-border px-6 py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
        <div>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-foreground md:text-6xl">Ship faster</h1>
          <p className="mt-4 max-w-xl text-lg leading-7 text-muted-foreground">The platform for modern teams.</p>
          <div className="mt-8 flex items-center gap-4">
            <a href="/signup" className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Start free trial</a>
            <a href="/demo" className="text-sm font-medium text-primary underline-offset-4 hover:underline">Watch demo</a>
          </div>
        </div>
        <figure>
          <img src="/dashboard.png" alt="Deploy list showing three environments and their status" className="w-full rounded-lg border border-border" />
          <figcaption className="mt-2 text-xs text-muted-foreground">Deploy list, production environment, 2025-11-30.</figcaption>
        </figure>
      </div>
    </section>
  );
}
```

---

## S09 — Inter/Roboto default font stack with no typographic decision

**Coverage:** semi-auto — font tokens recorded (check.mjs S30); whether a decision was made is manual.

**Detect:** grep for `font-sans` with no `--font-sans` token in `tokens.css`,
or for `Inter`, `Roboto`, `Arial`, `system-ui` as the only font choice with
no named role. Visual test: body and headings use the same family, same
weight (400), and no tracking change at display sizes.

```bash
grep -rnE 'Inter|Roboto' src/ tokens.css 2>/dev/null
grep -rnE '\-\-font-(sans|display|mono)' tokens.css 2>/dev/null
# Fail if Inter/Roboto appears with no --font-sans token recording it as a
# deliberate body choice, or if no --font-display token exists and headings
# use the body family with no weight/tracking decision. Inter recorded as
# the body family beside a display family passes (see Replacement).
```

**Why:** Inter and Roboto are the framework defaults, so a page that ships
them with no token, no display family, and no weight/tracking decision is
visually identical to every other default page: same 16px/24px body, same
400-weight headings, same 0 tracking at 48px. The absence of a decision is
the tell, not the family itself.

**Replacement:** record at most 2 families + 1 mono in `tokens.css` (see
`rules/design-tokens.md` §2): one display family for headings at 28px and
above, one body family for 12–18px text, one mono family for code and data.
A single-family preset records the same family in both the display and
body tokens; the decision is still written down.
Display headings at 28–64px use `tracking-[-0.02em]` (28–40px) or
`tracking-[-0.03em]` (48–64px) and weight 600 (700 only for the single hero
heading). Body uses weight 400, headings 600. The choice must be written
in the token file with its role; a family with no recorded role is not a
decision. Body copy line length is 45–75 characters per line, 65ch target
(`max-w-prose` on body copy, `max-w-3xl` on a text column) — the same
number design-tokens §2 states; a body paragraph wider than 75ch fails.
Inter is not banned as a family, but a page that ships it with no token,
no display family, and no weight/tracking decision still fails S09;
pure black `#000000` is never a text or surface colour — use the token's
off-black.

**Bad vs Good:**

```tsx
// Bad — S09: default stack, no token, no display family
// tokens.css contains no --font-sans / --font-display token; the page relies on Tailwind's default.
export function Page() {
  return (
    <main className="font-sans">
      <h1 className="text-5xl font-bold">Ship faster</h1>
      <p className="mt-4 text-base">The platform for modern teams.</p>
    </main>
  );
}
```

```tsx
// Good — S09: families are tokens with roles; display tracking is set
// tokens.css:
//   --font-display: "Fraunces", Georgia, serif;   /* headings >= 28px */
//   --font-sans: "Inter", system-ui, sans-serif;  /* body 12-18px, only after a named decision */
//   --font-mono: "IBM Plex Mono", ui-monospace, monospace; /* code / data */
export function Page() {
  return (
    <main className="font-sans">
      <h1 className="font-display text-5xl font-semibold leading-none tracking-[-0.03em] text-foreground">Ship faster</h1>
      <p className="mt-4 text-base leading-6 text-muted-foreground">The platform for modern teams.</p>
    </main>
  );
}
```

---

## S10 — Grey-on-grey secondary text below 4.5:1

**Coverage:** semi-auto — qa.mjs contrast sampling; gradient/image backgrounds are manual.

**Detect:** compute the contrast ratio for every text/background pair
(see `rules/design-tokens.md` §5 for the formula). Grep for the usual
offenders: `text-gray-400`, `text-gray-500`, `text-slate-400`,
`text-zinc-400`, `text-muted-foreground` on a `bg-muted` surface, or any
`text-*-400`/`text-*-500` on a light background.

```bash
grep -rnE 'text-(gray|slate|zinc|neutral|stone)-(400|500)' src/
# Every match must have a computed ratio >= 4.5:1 for normal text, >= 3:1 for large text. A match with no computed ratio on file is a failure.
```

**Why:** `text-gray-400` on white is 2.8:1, and `text-gray-500` on white
is 4.8:1 only at 16px and above in some scales — below 4.5:1 the text is
unreadable for a large share of readers and fails WCAG 2.2 criterion 1.4.3
(AA). Grey-on-grey is also the mechanism that makes secondary text look
washed out on every generated page: the same two grey classes are pasted
for captions, metadata, and footnotes alike.

**Replacement:** secondary text uses `text-muted-foreground` only when the
token's computed ratio against its background is ≥ 4.5:1 (light: token
`oklch(0.556 0 0)` on `oklch(1 0 0)` = 4.73:1; dark: token `oklch(0.708 0 0)`
on `oklch(0.145 0 0)` = 7.63:1 — verify per project, do not assume). If the
ratio is below 4.5:1, darken the token by one step (Radix step 11 → step
12) or raise the text size to large-text size (≥ 24px, or ≥ 18.66px at
weight 700) where 3:1 applies. Never fix contrast by lowering the
background lightness alone without recomputing.

**Bad vs Good:**

```tsx
// Bad — S10: text-gray-400 on white = 2.8:1, fails AA
export function Meta() {
  return <p className="text-sm text-gray-400">Updated 2 days ago by the team</p>;
}
```

```tsx
// Good — S10: muted-foreground token, computed 4.73:1 on bg-background
export function Meta() {
  return <p className="text-sm text-muted-foreground">Updated 2 days ago by the team</p>;
}
```


---

## S11 — Every section with the same vertical rhythm (py-24 + centred text)

**Coverage:** manual — section rhythm judgement.

**Detect:** grep for `py-24` (or `py-20`/`py-32`) on every `<section>`.
Visual test: measure the top padding of 3 consecutive sections at 1440 px;
fail if all 3 are equal (96px) and all 3 are centred.

```bash
grep -rnE '<section[^>]*py-(20|24|32)' src/ | wc -l
grep -rnE '<section' src/ | wc -l
# Fail if the py-24 count equals the section count, or if >= 3 sections share the same py value and the same text-center alignment.
```

**Why:** identical 96px top and bottom padding on every section makes the
page a metronome: the reader's eye travels the same distance between
sections regardless of content weight, so a 2-line section and a 12-row
table occupy the same rhythm. Centring every section compounds it — the
left edge never changes, so no section has a distinct entry point.

**Replacement:** assign vertical rhythm by content weight, from the spacing
scale only: hero `py-16 md:py-24` (64/96px); standard section `py-12
md:py-16` (48/64px); dense section (table, form, settings) `py-8 md:py-12`
(32/48px); footer `py-8` (32px). Alignment alternates by section purpose:
hero left-aligned or 2-column; feature section left-aligned; only one
section per page may be centred, and it must be the shortest section on
the page (≤ 3 lines of text). Record the per-section values in the page
file; two adjacent sections must differ in at least one of padding or
alignment. Section vertical spacing may be fluid —
`clamp(3rem, 8vw, 6rem)` between sections — as an alternative to the fixed
`py-12 md:py-16` steps, but the rhythm rule still holds: two adjacent
sections must differ in padding or alignment, and at most one section per
page is centred.

**Bad vs Good:**

```tsx
// Bad — S11
export function Page() {
  return (
    <main>
      <section className="px-6 py-24 text-center"><h2 className="text-3xl font-bold">Features</h2></section>
      <section className="px-6 py-24 text-center"><h2 className="text-3xl font-bold">Pricing</h2></section>
      <section className="px-6 py-24 text-center"><h2 className="text-3xl font-bold">FAQ</h2></section>
    </main>
  );
}
```

```tsx
// Good — S11: rhythm by weight, alignment varies, adjacent sections differ
export function Page() {
  return (
    <main>
      <section className="px-6 py-16 md:py-24"><h2 className="text-3xl font-semibold tracking-tight text-foreground">Features</h2></section>
      <section className="border-t border-border bg-muted px-6 py-12 md:py-16"><h2 className="text-2xl font-semibold tracking-tight text-foreground">Pricing</h2></section>
      <section className="px-6 py-8 md:py-12"><h2 className="text-xl font-semibold text-foreground">FAQ</h2></section>
    </main>
  );
}
```

---

## S12 — Drop shadow on every card at rest

**Coverage:** semi-auto — check.mjs shadow-on-card candidates.

**Detect:** grep for `shadow` (any of `shadow-sm`, `shadow`, `shadow-md`,
`shadow-lg`) on a card that is not a popover, dialog, or toast. Visual
test: at rest (no hover, no focus), count cards with a visible shadow;
fail if the count is ≥ 2 on one viewport.

```bash
grep -rnE 'shadow(-sm|-md|-lg|-xl|-2xl)?' src/components/ src/app/ 2>/dev/null | grep -vE 'Popover|Dialog|Toast|MenuContent|SelectContent'
# Fail if any resting card (bg-card / border) carries a shadow class.
```

**Why:** a shadow on every resting card makes every card float, so
floating stops meaning "overlay" and becomes the page's default depth.
The mechanism is Primer's rule in reverse: on dense product UI, 1px
borders are the skeleton and shadows are for overlays only. A page with
12 shadowed cards has 12 competing depth cues and no overlay can stand
out from them.

**Replacement:** resting cards use `border border-border bg-card` and no
shadow class at all. The one exception is the frosted glass card (S24),
whose material spec carries its own two-layer resting shadow; that
shadow belongs to the glass grade, is defined in the token file, and
does not license shadows on ordinary cards. Elevation is assigned by
role only: resting `none`;
raised on hover `shadow-md` (`0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px
-2px rgb(0 0 0 / 0.1)`), applied with `hover:shadow-md` and only when the
card is a link — and then it is the card's only hover signal (no
background change on top of it, S13); floating overlays (popover, dialog, menu, toast)
`shadow-lg` (`0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px
rgb(0 0 0 / 0.1)`). Maximum 3 elevation levels per page. See
`rules/design-tokens.md` §6.

**Bad vs Good:**

```tsx
// Bad — S12
export function CardList() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {["A", "B", "C"].map((t) => (
        <div key={t} className="rounded-xl border bg-card p-6 shadow-md"><h3 className="text-lg font-semibold">{t}</h3></div>
      ))}
    </div>
  );
}
```

```tsx
// Good — S12: resting card has a border and no shadow; only the overlay floats
export function CardList() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {["A", "B", "C"].map((t) => (
        <article key={t} className="rounded-lg border border-border bg-card p-6">
          <h3 className="text-base font-semibold text-foreground">{t}</h3>
        </article>
      ))}
    </div>
  );
}
```

---

## S13 — Hover scale on everything

**Coverage:** semi-auto — check.mjs hover-scale candidates.

**Detect:** grep for `hover:scale-` or `whileHover={{ scale:` on cards,
list rows, images, headings, or navigation items. Visual test: hover over
5 elements; fail if ≥ 3 of them grow.

```bash
grep -rnE 'hover:scale-|whileHover.*scale|group-hover:scale-' src/
# Fail if any match is on a card, row, image, or heading. Allowed only on a single icon-only button, scale 1.05, duration 0.2s.
```

**Why:** scaling an element on hover paints it over its neighbours and
changes its visual box, so a grid of cards shudders as the pointer moves
across it. The mechanism is the same on every generated page:
`hover:scale-105 transition-transform` pasted on every interactive
element, so the page's only feedback is growth, and growth is applied to
elements (rows, headings) that are not buttons.

**Replacement:** hover feedback is one signal per element, over 0.2 s:
buttons `hover:bg-primary/90`; rows `hover:bg-muted`; links
`hover:underline`. The one alternative is a link card raising its
shadow (`hover:shadow-md`, S12) instead of changing background — never
both, and never with scale. Scale is allowed only on one
icon-only button per page, `scale: 1.05`, spring `snappy` (`stiffness: 400,
damping: 30`), duration ≤ 0.2 s, and never on a card, row, image, or
heading. No element scales on hover and also changes shadow at the same
time.

**Bad vs Good:**

```tsx
// Bad — S13
export function Cards() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {["A", "B", "C"].map((t) => (
        <div key={t} className="rounded-lg border bg-card p-6 transition-transform hover:scale-105 hover:shadow-lg">
          <h3 className="text-base font-semibold">{t}</h3>
        </div>
      ))}
    </div>
  );
}
```

```tsx
// Good — S13: hover changes background only, 0.2s, no scale, no shadow change
export function Cards() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {["A", "B", "C"].map((t) => (
        <a key={t} href={`/docs/${t.toLowerCase()}`} className="rounded-lg border border-border bg-card p-6 transition-colors duration-200 hover:bg-muted">
          <h3 className="text-base font-semibold text-foreground">{t}</h3>
        </a>
      ))}
    </div>
  );
}
```

---

## S14 — "Lorem ipsum" or placeholder copy shipped as finished

**Coverage:** auto — check.mjs filler copy and markers.

**Detect:** grep for `lorem`, `Lorem`, `placeholder`, `TODO`, `XXX`, `TBD`,
or `coming soon` (case-insensitive) in `src/`.

```bash
grep -rniE 'lorem|placeholder text|coming soon|tbd|xxx' src/
# Any match in shipped source is a failure. Zero matches required.
```

**Why:** placeholder text is a string that was never replaced, so the
shipped page contains a sentence no human wrote for this product. The
mechanism is a build with no copy gate: the generator emitted a Latin
paragraph, the build passed (it is valid text), and no check compared the
page copy against the brief. A single `Lorem ipsum` line proves no copy
review happened.

**Replacement:** every text node must be a sentence written for this
product, naming its subject, audience, or action. Headings name the
section's content (`"Pricing"`, `"Deploy history"`), not a generic noun
(`"Features"`, `"Solutions"` — allowed only once per page and only when
the section's items are named below it). Body copy states a verifiable
fact or a concrete action. If copy is not yet written, the page is not
shipped; the file stays out of the build, or the section is deleted.
There is no placeholder state in shipped code. A marked missing-fact
slot (`data-fill`, S07 / copy C12.3) is not placeholder copy: it names
the missing fact, is capped at 2 per page, and is listed in the
handoff. Unmarked filler text is what this rule bans.

**Bad vs Good:**

```tsx
// Bad — S14
export function About() {
  return (
    <section className="px-6 py-16">
      <h2 className="text-2xl font-semibold">About us</h2>
      <p className="mt-2 text-base text-muted-foreground">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.</p>
    </section>
  );
}
```

```tsx
// Good — S14: copy names the subject, the action, and a verifiable fact
export function About() {
  return (
    <section className="px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">About the deploy log</h2>
        <p className="mt-2 text-base leading-7 text-muted-foreground">
          The deploy log lists every deploy to production since 2025-09-01, with the commit, the author, and the result. Failed deploys stay listed until a later deploy passes.
        </p>
      </div>
    </section>
  );
}
```

---

## S15 — Identical 3-column feature rows with icon + title + sentence

**Coverage:** semi-auto — check.mjs identical-triple candidates; feature count follows the brief.

**Detect:** count feature items that share the same structure
(`icon + h3 + one sentence`) and the same column count. Visual test: 3
columns, each with a 20px icon, a 16–18px title, and one sentence of
12–16 words; fail if ≥ 2 rows on the page share that structure, or if the
only feature section on the page uses it with 3 identical items.

```bash
grep -rnE 'grid.*grid-cols-3' src/ | wc -l
# Visual check required: if the feature section is 3 columns x (icon, title, one sentence) with no other structure on the page, it fails S15 even when S03 passes.
```

**Why:** the icon-title-sentence triple is a fixed template: the icon is
decorative (it repeats the title), the title is a single generic noun
(`"Fast"`, `"Secure"`, `"Simple"`), and the sentence is a claim with no
number, no example, and no comparison. Three identical triples in a row
produce the same reading rhythm three times, so the reader skims all
three and retains none.

**Replacement:** the feature count follows the brief — four real
features are four items, two are two (`rules/copy.md` C10 §10.4);
padding to three and cutting to three are both template moves. What
fails is identical form: each item must
differ in at least 2 of: (a) content type (one item has a number with a
source, one has a code sample, one has a screenshot or table); (b) length
(one item is 1 sentence, one is 2–3 sentences with an example); (c) layout
(one item spans 2 columns, one is a full-width row with a figure on the
right). Titles name a concrete capability (`"Deploys finish in under 60
seconds"`), not a generic adjective. Icons are 16px (`h-4 w-4`) and
`aria-hidden="true"`; an item with no meaningful icon omits the icon
rather than adding a decorative one.

**Bad vs Good:**

```tsx
// Bad — S15
export function Features() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {[
        { icon: "⚡", title: "Fast", text: "Blazing fast performance for all your needs." },
        { icon: "🔒", title: "Secure", text: "Enterprise-grade security built in by default." },
        { icon: "✨", title: "Simple", text: "Simple and easy to use for everyone on the team." },
      ].map((f) => (
        <div key={f.title} className="rounded-lg border bg-card p-6">
          <span className="text-2xl">{f.icon}</span>
          <h3 className="mt-2 text-lg font-semibold">{f.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
        </div>
      ))}
    </div>
  );
}
```

```tsx
// Good — S15: items differ in content type and length; titles name a capability
export function Features() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="rounded-lg border border-border bg-card p-6">
        <h3 className="text-base font-semibold text-foreground">Deploys finish in under 60 seconds</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Median deploy time on the standard plan, measured across 1,204 deploys in November 2025. Source: deploy log.</p>
      </div>
      <div className="rounded-lg border border-border bg-card p-6 md:col-span-2">
        <h3 className="text-base font-semibold text-foreground">One command, one result</h3>
        <pre className="mt-2 overflow-x-auto rounded-md bg-muted p-4 font-mono text-sm text-foreground"><code>frontcraft deploy --env production</code></pre>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">The command exits 0 only after the health check passes; on failure it prints the failing check and the log line.</p>
      </div>
    </div>
  );
}
```

---

## S16 — Trust-logo strip of greyed fake logos

**Coverage:** manual — logo source truth.

**Detect:** grep for `logo`, `trusted by`, `as featured in`, or a row of
`<img>` elements with `grayscale opacity-` classes. Visual test: a row of
4–8 wordmarks in grey, with no link, no caption, and no verifiable
relationship to the product.

```bash
grep -rniE 'trusted by|as featured in|our customers|logo-cloud|logo.*strip' src/
grep -rnE 'grayscale.*opacity-|opacity-.*grayscale' src/
# Any match with no linked customer page and no named relationship is a failure.
```

**Why:** a strip of greyed wordmarks implies endorsements that do not
exist: the logos are greyed so the reader cannot verify them, they link
nowhere, and the companies named have no stated relationship to the
product. The mechanism is a row of 5 identical `h-8 grayscale opacity-50`
images — the same class string, the same grey, the same unverifiable claim.

**Replacement:** delete the strip. If a customer relationship exists, show
it as one named case: the customer's name in `text-sm font-medium
text-foreground`, one sentence stating what they use the product for, and
a link to their site or to a case page. One case per page maximum, with a
verifiable link. If no customer has agreed to be named, the section does
not exist.

**Bad vs Good:**

```tsx
// Bad — S16
export function Logos() {
  return (
    <section className="px-6 py-12 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Trusted by</p>
      <div className="mt-6 flex justify-center gap-8">
        {["acme", "globex", "initech", "umbrella"].map((n) => (
          <img key={n} src={`/logos/${n}.svg`} alt={n} className="h-8 grayscale opacity-50" />
        ))}
      </div>
    </section>
  );
}
```

```tsx
// Good — S16: one named customer, one sentence, one verifiable link
export function Customer() {
  return (
    <section className="border-t border-border px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-muted-foreground">
          Acme Corp runs its production deploys on this platform since March 2025.{" "}
          <a href="https://acme.example/case-study" className="font-medium text-primary underline-offset-4 hover:underline">Read the case study</a>
        </p>
      </div>
    </section>
  );
}
```

---

## S17 — Gradient text on headings as the only hierarchy device

**Coverage:** semi-auto — check.mjs gradient-text candidates.

**Detect:** grep for `bg-clip-text text-transparent` on an `h1`/`h2`/`h3`.
Visual test: the heading's colour is a gradient, and no other hierarchy
device (size step, weight step, spacing, rule, or position) distinguishes
it from body text.

```bash
grep -rnE 'bg-clip-text.*text-transparent|text-transparent.*bg-clip-text' src/
# Any match on a heading is a failure unless the same heading also differs from body text by at least 2 size steps and 1 weight step.
```

**Why:** gradient text replaces hierarchy with decoration: the heading is
distinguished only by its fill, so at 390 px (where the gradient compresses
to a few pixels of hue change) or in forced-colours mode (where the
gradient is removed) the heading collapses to body text. The mechanism is
a single class pair (`bg-gradient-to-r bg-clip-text text-transparent`)
pasted on every heading, with no size or weight step behind it.

**Replacement:** headings use a solid token (`text-foreground`), a size
step from the type ramp, and a weight step: hero `text-4xl md:text-6xl
font-semibold tracking-[-0.03em]`; section `text-2xl font-semibold
tracking-tight`; subsection `text-base font-semibold`. Gradient text is
allowed only on a single word inside a heading (never the whole heading),
only when the heading already differs from body text by ≥ 2 size steps
and 1 weight step, and only when the gradient is a token in `tokens.css`
with a computed contrast ≥ 4.5:1 for its lightest stop.

**Bad vs Good:**

```tsx
// Bad — S17
export function Heading() {
  return <h1 className="bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-5xl font-bold text-transparent">Ship faster</h1>;
}
```

```tsx
// Good — S17: solid token, size + weight + tracking carry hierarchy
export function Heading() {
  return <h1 className="text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground md:text-6xl">Ship faster</h1>;
}
```

---

## S18 — Blurred gradient blobs / glow orbs behind content

**Coverage:** manual — blob/glow judgement.

**Detect:** grep for `blur-3xl`, `blur-2xl`, `rounded-full` + `bg-*-500/`
with `absolute`, or `radial-gradient` in CSS. Visual test: a large,
soft-edged coloured circle sits behind text, with no border and no label.

```bash
grep -rnE 'blur-(2xl|3xl)|bg-(purple|blue|indigo|pink|fuchsia)-[0-9]{3}/[0-9]{2}' src/
# Any absolutely-positioned blurred colour blob behind body text is a failure.
```

**Why:** a blurred blob is a gradient wash with a different shape: it adds
a saturated colour field behind text that lowers the text's contrast
(the blob's lightest area can drop a 4.5:1 pair below 3:1), it has no
semantic role, and it is the same `absolute -top-32 h-96 w-96 rounded-full
bg-purple-500/30 blur-3xl` block on every generated page. It also forces
`overflow-hidden` on the section, which clips focus rings and tooltips.

**Replacement:** delete the blob. If a section needs separation, use a
`border-t border-border` rule, a `bg-muted` surface, or a 1px
`border-border` frame around a figure. If a hero needs a visual, use one
figure (screenshot, table, or diagram) at a readable size with a caption,
not a decorative colour field. No absolutely-positioned decorative element
may sit behind text.

**Bad vs Good:**

```tsx
// Bad — S18
export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 py-24">
      <div aria-hidden="true" className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-500/30 blur-3xl" />
      <h1 className="relative text-5xl font-bold">Ship faster</h1>
    </section>
  );
}
```

```tsx
// Good — S18: separation by a border, no decorative field behind text
export function Hero() {
  return (
    <section className="border-b border-border px-6 py-16 md:py-24">
      <h1 className="text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground md:text-6xl">Ship faster</h1>
    </section>
  );
}
```

---

## S19 — The same call to action repeated verbatim in every section

**Coverage:** semi-auto — check.mjs repeated-label candidates; slot legality is manual.

**Detect:** grep for the button label text (`Get started`, `Try it free`,
`Learn more`, `Sign up`) and count occurrences per page. Visual test:
the same label appears in ≥ 3 sections.

```bash
grep -rnoE 'Get started|Try it free|Learn more|Sign up' src/ | wc -l
# The main action may repeat verbatim only in its four slots — nav, hero,
# close, phone bar (rules/copy.md C05) — at most twice on one screen.
# Fail if the same label ends 2 or more content sections, or appears
# anywhere outside those slots.
```

**Why:** repeating one CTA label in every section makes the label
meaningless: the reader cannot tell which button does what, because all
of them say the same words. The mechanism is a single button component
with a hard-coded label pasted at the end of each section, so the page's
only action is repeated instead of specified per section.

**Replacement:** one main action, one wording. The main action reads
the same in the nav, the hero, the close, and the phone bar — and
nowhere else (`rules/copy.md` C05); one screen shows it at most twice.
Content sections do not end with the main action repeated: a section
ending that needs an action names that section's own next step
(`"View pricing"` in the pricing section, `"Read the deploy guide"` in
the docs section), and a section that needs no action ends with a text
link or with nothing — a section must not end with a button unless the
button's action is the section's subject. Secondary actions are text links
(`text-sm font-medium text-primary underline-offset-4 hover:underline`),
not buttons.

**Bad vs Good:**

```tsx
// Bad — S19
export function Page() {
  return (
    <main>
      <section className="px-6 py-16"><h2 className="text-2xl font-semibold">Features</h2><a href="/signup" className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Get started</a></section>
      <section className="px-6 py-16"><h2 className="text-2xl font-semibold">Pricing</h2><a href="/signup" className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Get started</a></section>
      <section className="px-6 py-16"><h2 className="text-2xl font-semibold">FAQ</h2><a href="/signup" className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Get started</a></section>
    </main>
  );
}
```

```tsx
// Good — S19: one primary action, section-specific links elsewhere
export function Page() {
  return (
    <main>
      <section className="px-6 py-16">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Features</h2>
        <a href="/docs" className="mt-4 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">Read the deploy guide</a>
      </section>
      <section className="border-t border-border px-6 py-16">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Pricing</h2>
        <a href="/signup" className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Start free trial</a>
      </section>
      <section className="border-t border-border px-6 py-12">
        <h2 className="text-xl font-semibold text-foreground">FAQ</h2>
      </section>
    </main>
  );
}
```

---

## S20 — Fabricated testimonials with invented names and generic praise

**Coverage:** manual — testimonial source truth.

**Detect:** grep for `testimonial`, `review`, or a quote block
(`<blockquote>`) and check each quote for (a) a full name, (b) a role and
company, (c) a verifiable link or source, and (d) a specific fact (a
number with a source, a named feature, a date). Visual test: a quote that
could be attached to any product (`"Game changer!"`, `"Love it!"`,
`"Highly recommend"`) with a first-name-only attribution.

```bash
grep -rniE 'testimonial|blockquote|"[A-Z][a-z]+ [A-Z][a-z]+, (CEO|CTO|Founder|Engineer)"' src/
# Every quote must have a full name + role + company + link + one specific fact. A quote missing any of the 5 is a failure.
```

**Why:** a testimonial with an invented name (`"Sarah K., CEO"`) and a
generic sentence is a fabricated endorsement rendered as social proof.
The mechanism is the same as S07: a claim with no source, formatted as a
quote with a 5-star row, so the reader treats an invented sentence as a
measured opinion. One invented quote invalidates every real quote on the
page.

**Replacement:** delete the testimonial section unless a real person has
given a quotable statement with a verifiable source. A real quote shows:
full name, role, company, date, a link to the source (case study, public
post, or review page), and one specific fact from the statement (a named
feature, a measured result with its source, or a date). Maximum 1 quote
per page. If no quotable statement exists, the section does not exist;
do not substitute a paraphrase presented as a quote.

**Bad vs Good:**

```tsx
// Bad — S20
export function Testimonials() {
  return (
    <section className="px-6 py-24 text-center">
      <blockquote className="mx-auto max-w-2xl">
        <p className="text-2xl font-medium">“Game changer! Love it, highly recommend.”</p>
        <footer className="mt-4 text-sm text-muted-foreground">★★★★★ — Sarah K., CEO</footer>
      </blockquote>
    </section>
  );
}
```

```tsx
// Good — S20: one real quote, full attribution, specific fact, verifiable link
export function Testimonial() {
  return (
    <section className="border-t border-border px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <blockquote>
          <p className="text-xl leading-8 text-foreground">
            “We cut median deploy time from 4 minutes to 52 seconds after switching in March 2025.”
          </p>
          <footer className="mt-4 text-sm text-muted-foreground">
            Maya Chen, Head of Platform, Acme Corp —{" "}
            <a href="https://acme.example/case-study" className="font-medium text-primary underline-offset-4 hover:underline">case study, 2025-11-15</a>
          </footer>
        </blockquote>
      </div>
    </section>
  );
}
```

---

## S21 — Truncated value axis on a bar/column chart

**Coverage:** manual — chart geometry read against the data.

**Detect:** in a bar or column chart, read the lowest gridline label.
Visual test: the lowest gridline label is above 0 while the bars start at
that label — bar heights are not proportional to the values. Numeric test:
the shortest bar's height divided by the tallest bar's height differs
from the smallest value divided by the largest value by more than 0.05
(bar-height ratio ≠ value ratio). Grep support: a chart component whose
axis-floor constant is not 0 (`axisMin = 4000`, `yMin`, `domain={[4000,
6000]}`).

```bash
grep -rnE 'axisMin\s*=\s*[1-9]|yMin\s*=\s*[1-9]|domain=\{\[[1-9]' src/
# Any match in a bar/column chart is a failure unless the chart meets all three conditions in Replacement.
```

**Why:** a bar's height is read as its value. Cutting the axis at 4,000
makes a 4,190 bar about a fifth the height of a 5,620 bar while the true
ratio is 0.75 — the chart visually claims a ~5× difference for a 1.34×
difference. The exaggeration is built into the geometry, so a caption
disclosing it does not fix it: the reader's eye takes the bar heights
before the caption is read. Disclosure is a note about a distortion, not
a cure for it.

**Replacement:** the value axis of a bar or column chart starts at 0 by
default. Gridlines are labelled from 0 (0, 1,000, 2,000, …). Every bar
carries its exact value as text above the bar (or in the row text), and
the chart's `aria-label` states the axis starts at 0. A truncated axis
is allowed only when all three hold at once: (1) a visible truncation
mark on the axis itself — a zigzag/break glyph drawn on the axis line at
the cut, not only words in a caption; (2) the axis label states the
truncation in words on the chart (for example "Axis starts at 4,000");
(3) every bar/point is value-labelled. If any one of the three is
missing, the axis starts at 0. A truncated axis is never used to make
growth look larger; when the honest 0-based chart looks flat, the fix is
a different presentation (a line chart, or a table with the values) —
not a cut axis. Chart geometry beyond this gate — scales, connectors,
reconciliation — is specified once in `patterns/diagrams.md` and
`rules/design-tokens.md` §9.5 (see S26); this entry is the summary the
gate enforces.

**Bad vs Good:**

```tsx
// Bad — S21: axis cut at 4,000; a 4,190 bar reads ~1/5 of a 5,620 bar
const axisMin = 4000;
const axisMax = 6000;
const gridlines = [4000, 4500, 5000, 5500, 6000];
const scale = (value: number) =>
  ((value - axisMin) / (axisMax - axisMin)) * (baseline - top);
```

```tsx
// Good — S21: axis starts at 0; bar heights are proportional to the values
const axisMin = 0;
const axisMax = 6000;
const gridlines = [0, 1000, 2000, 3000, 4000, 5000, 6000];
const scale = (value: number) =>
  ((value - axisMin) / (axisMax - axisMin)) * (baseline - top);
// aria-label: "Bar chart of listeners per day. The axis starts at 0
// listeners, so bar heights are proportional to the values."
// Every bar also prints its exact value above it.
```

---

## S22 — Crude geometric SVG doodle as the Hero's main visual

**Coverage:** manual — hero asset judgement.

**Detect:** open the Hero at 1440 px. The pattern is present when the
Hero's main visual is an illustration built only from geometric SVG
primitives (`<circle>`, `<rect>`, `<polygon>`, `<path>` with no real
content) and the Hero contains no real product, data, or photographic
presentation. Grep support: find SVG in the Hero file, then check
what the SVG contains — a doodle has primitives and no `<text>`,
no `<image>`, no data-bound element, and no caption naming a real
product or specification.

```bash
grep -rn '<svg' src/components/Hero* src/app/page.tsx src/components/*Hero* 2>/dev/null
# For each <svg> in the Hero: list its child elements. Fail when the
# Hero's main visual is an <svg> whose children are only geometric
# primitives (circle / rect / polygon / path) with no <text>, no
# <image>, and no data-bound value — and the Hero has no <table>,
# no captioned <figure> of the product, and no photographic <img>.
grep -rnE '<(circle|rect|polygon|ellipse)' src/components/Hero* 2>/dev/null | wc -l
# Visual check required: if the Hero's largest visual reads as a
# line drawing of the product (a bag, a box, a phone, a chart) made
# of flat shapes, it fails S22 even when the grep count is small.
```

**Why:** a doodle stands in for the product instead of showing it.
Circles and rectangles cannot carry a specification, a price, a date,
or a state, so the Hero says nothing verifiable about the product —
the reader learns the product's shape as a cartoon, not its use.
The mechanism is the same as a fabricated stat (S07): a visual that
looks like evidence and is not. It also reads as unfinished: a
geometric sketch is what a wireframe looks like before the real
visual arrives, so the shipped page looks like a draft that was
never finished.

**Replacement:** the Hero's main visual must be one of the following,
chosen by page category (see `rules/aesthetic-presets.md`):

- **Product / SaaS page:** a high-fidelity miniature interactive UI
  or structural diagram — a real table, form, or console panel at a
  readable size, with real field names and real values, and a
  1-sentence caption naming what it shows. A static screenshot of
  the real product also passes, with the same caption.
- **Consumer / editorial brand page:** strong typographic
  composition (a display heading set against a real specification),
  a data spec card (a table or definition list of the product's real
  specifications with dates), or real photography of the product in
  use — each with a caption naming the subject and its date.
- **Developer tool page:** a real code sample, a real terminal
  transcript, or a real API response, in mono, with a caption.
- **Motion-media Hero (any page where the motion is the subject):**
  a silent looping video or a canvas/WebGL scene may be the Hero's
  main visual, only under the contract in
  `patterns/cinematic-hero.md` — a still twin, a reduced-motion
  still, a pause control, text on a solid token surface (or measured
  against the lightest and the darkest frame under the text), the
  page's one hero effect, and the media inside the page transfer
  budget. A looping video with no still twin, or text floating
  unmeasured over moving pixels, fails S22 the same way a doodle
  does: the Hero shows motion instead of the product.

A decorative SVG is allowed only as a small supporting mark (an icon
at 16–20 px, a logo, a divider) — never as the Hero's main visual,
never at figure scale. A chart drawn as SVG passes only when it is a
real chart: labelled axes, real values, and the chart rules in
`rules/design-tokens.md` §9.

**Bad vs Good:**

```tsx
// Bad — S22: a coffee bag drawn from flat geometric shapes stands in for the product
export function HeroFigure() {
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" className="w-full max-w-md">
      <rect x="120" y="60" width="160" height="280" rx="8" className="fill-primary" />
      <rect x="120" y="60" width="160" height="40" className="fill-muted-foreground" />
      <circle cx="200" cy="180" r="48" className="fill-card stroke-border" />
      <rect x="150" y="260" width="100" height="12" className="fill-foreground" />
      <rect x="150" y="282" width="70" height="12" className="fill-foreground" />
    </svg>
  );
}
```

```tsx
// Good — S22 (product page): a miniature of the real product UI, with real values and a caption
export function HeroFigure() {
  return (
    <figure>
      <table className="w-full rounded-lg border border-border bg-card text-sm">
        <caption className="sr-only">This month's coffees, roast 04</caption>
        <thead>
          <tr className="border-b text-left text-xs font-semibold text-muted-foreground">
            <th className="h-10 px-3">Coffee</th>
            <th className="h-10 px-3">Origin</th>
            <th className="h-10 px-3 text-right tabular-nums">Price</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="h-10 px-3 font-medium">Roast 04</td>
            <td className="h-10 px-3">Yirgacheffe, Ethiopia</td>
            <td className="h-10 px-3 text-right tabular-nums">$18.00 / 250 g</td>
          </tr>
        </tbody>
      </table>
      <figcaption className="mt-2 text-xs text-muted-foreground">
        Roast 04, roasted 2026-12-01, 12 kg batch.
      </figcaption>
    </figure>
  );
}
```

```tsx
// Good — S22 (brand page alternative): strong typographic composition + a data spec card, no doodle
export function HeroFigure() {
  return (
    <figure>
      <p className="font-display text-5xl font-semibold leading-none tracking-[-0.03em] text-foreground">
        Roasted on Monday, in your cup by Friday.
      </p>
      <dl className="mt-6 divide-y divide-border border-y border-border">
        <div className="grid grid-cols-[120px_1fr] gap-2 py-3">
          <dt className="text-sm font-medium text-foreground">Batch</dt>
          <dd className="text-sm text-muted-foreground">12 kg, roasted 2026-12-01</dd>
        </div>
        <div className="grid grid-cols-[120px_1fr] gap-2 py-3">
          <dt className="text-sm font-medium text-foreground">Bag</dt>
          <dd className="text-sm text-muted-foreground">250 g, whole bean or ground</dd>
        </div>
      </dl>
      <figcaption className="mt-2 text-xs text-muted-foreground">
        Roast 04 specification, December 2026.
      </figcaption>
    </figure>
  );
}
```

---

## S23 — Rebuilding a site you have no right to rebuild

**Coverage:** manual — rights and terms check.

**Detect:** process test, not a code grep. Open the rebuild plan
(`docs/rebuilds/<site>/`): it must record a rights basis (the site
owner plus the permission) and a terms-of-service check, both dated
before any fetch. The pattern is present when a rebuild exists and
the plan records neither — or when the rebuild reuses another party's
logo, brand assets, or original copy with no recorded permission.

```bash
grep -rniE 'rights basis|terms of service|permission' docs/rebuilds/ 2>/dev/null
# Every rebuild plan must name its rights basis and its terms check. No match = failure.
```

**Why:** a rebuild copies another party's design, brand assets, and
copy into a deliverable. Without a recorded rights basis, the output
is an infringing copy presented as finished work — and nothing in
the build can tell whose work it is. The mechanism is the absence
of a check: the fetch, the asset download, and the copy all happen
before anyone asks who owns the source. A documentation-only ban
does not stop it; the check must sit in the skill's first step (see
`skills/website-rebuild/SKILL.md` step 0) and in the plan, where the
self-check gate can enforce it.

**Replacement:** step 0 of `skills/website-rebuild/SKILL.md` is
mandatory before any fetch: record the rights basis in one line
(owner + permission); read the target site's terms of service and
record the result — if the terms prohibit scraping or reproduction,
the rebuild does not happen. Allowed bases only: your own site, a
site you have written permission for, private study (never
published as your own work), or a legal migration the owner
requested. Extracted assets keep any attribution the source
carries. Phishing, impersonation, and passing off another party's
logo, brand assets, or original copy as your own are never allowed,
whatever the brief says.

**Bad vs Good (plan excerpts — the test is the plan, not the code):**

```md
// Bad — S23: no rights basis, no terms check, another party's assets taken as own
Rebuild acme.example as our own site.
Keep the logo and the homepage copy.
Make it look premium.
```

```md
// Good — S23: rights basis and terms check recorded before any fetch
Rebuild: acme.example (client owns the site; migration requested
2026-12-01; terms checked 2026-12-01 — reproduction for migration
permitted).
Scope: / , /pricing, /docs — desktop 1440 px and mobile 390 px.
Out of scope: /blog (keeps pointing at acme.example/blog, disclosed).
```

---

## S24 — Glass as decoration: frost, blur, or glow with no readable surface underneath

**Coverage:** semi-auto — check.mjs backdrop-blur in components; budgets and glass contrast are visual + qa.mjs.

**Detect:** glass on a page is found by its CSS classes (the glass
lives in the token file's `.glass-*` classes, never as a `backdrop-blur`
utility in a component — see `patterns/liquid-glass.md` §2). Then run
the visual tests below at 1440 px and at 390 px, in both themes. The
pattern is present when any one of them fails.

```bash
# Glass must live in CSS classes, not as a utility in a component file:
grep -rn 'backdrop-blur\|backdrop-filter' src/ --include='*.tsx'
# 0 matches required. The frost, tint, and rim light are defined once in
# the token file (src/index.css), so a component file never names a blur
# radius or a tint value.
# Count glass surfaces per viewport (visual): at most 1 glass card and
# at most 3 glass controls; 0 glass surfaces on a data-dense screen.
grep -rn 'glass-card\|glass-button\|glass-badge\|glass-switch' src/ --include='*.tsx' | wc -l
# Every match must be one of the budgeted surfaces in Replacement.
```

**Why:** glass is a material, not a theme. A frosted surface reads as
glass only when three things are true at once: the backdrop behind it
has something to bend (a line, text, a flat colour shape), the tint
over the backdrop is measured (so the text on the glass still computes
to 4.5:1), and the press light answers a press and nothing else. When
any one of those is missing, the glass collapses into a grey pill
over a flat panel (the tint is decoration), a washed-out label over a
busy photo (the text is unreadable), or a light that chases the
pointer (the feedback lies about what was pressed). The mechanism is
the same as S18: a visual effect applied without the numbers that
make it legible — and unlike a blob, glass is applied to the controls
people must read and press, so the failure is a usability failure,
not a taste failure.

**Replacement:** glass follows the material spec in
`patterns/liquid-glass.md` §2 exactly. The numbers below are the
normative caps; a glass surface that exceeds any one of them fails
S24 even if it looks fine in one screenshot.

- **Three grades, and only three.** Clear glass: frost `blur(3px)`,
  tint 0.60 white on light / 0.10 white on dark, saturation 1.5×.
  Frosted card: frost `blur(3px)`, tint 0.85 white on light / 0.62
  dark grey (`#282828`) on dark, saturation 1.5×, rim pull 6.5% of
  the viewport fading as `(1 − d / (0.7 × half))^12`, corners from
  `--radius-lg`, and the one allowed resting shadow — two soft layers
  (`0 16.5px 36px` and `0 26.4px 55.9px`, both 8% black). Tinted
  glass: the element's own background token, `blur(12px)`, text from
  that background's foreground token. A blur above 12px on a control
  or above 3px of frost on a card is a frosted panel, not glass.
- **Contrast is computed against both backdrops.** Text on glass
  must compute to ≥ 4.5:1 against the lightest backdrop the glass
  can sit over **and** against the darkest one. The tint is a cover,
  not a background: effective background = tint × white + (1 −
  tint) × backdrop. If either side fails, raise the tint (clear
  0.60 → 0.85) or switch to tinted glass with a solid token
  background. A glass surface whose text ratio is recorded against
  one backdrop only is a failure. Muted text on a glass card fails
  wherever a coloured line passes under it — glass cards use
  foreground text only; hierarchy inside the card comes from weight
  and size.
- **The press light answers a press and nothing else.** A white
  radial highlight, strength 0.30 on light / 0.16 on dark, radius
  0.9× the longer side clamped to 36–180 px, rise 0.24 s, fade
  0.42 s. It appears on press only (pointer down, Space, Enter) and
  never on hover, never on rest, and it never follows the pointer.
  The press itself is scale 0.97 on the `snappy` preset (M1); hover
  is a background/opacity tween only — there is no hover swell
  (S13 stands).
- **Budgets.** At most 1 glass card per viewport; at most 3 glass
  controls per viewport; 0 glass on a data-dense screen (tables,
  consoles, settings, admin). `live` glass — a surface that
  repaints a moving backdrop every frame — at most 1 per page, and
  never on a page that also carries a canvas/WebGL hero (D6). One
  row of glass controls is 40 px or 48 px tall, one height per row.
  Two separate glass buttons stay ≥ 8 px apart (closer, and they
  read as one body); actions that belong together go in one button
  group. A glass badge holds one word, ≤ 6 letters, 22 × 64 px.
- **The backdrop is flat colour and plain DOM.** Clear glass needs
  something to bend — a line, text, or a flat colour shape behind
  it. Over a flat empty panel, use tinted glass with a token
  background instead. Glass cannot see shadows, pseudo-elements,
  conic gradients, masks, rotation, or CSS filters behind it, so
  none of those may be the thing the glass is supposed to bend.
- **Reduced motion: the glass is static.** No swell, no press
  scale, no travelling lens, no pull. The frost and the tint stay —
  they are not motion. There is no separate fallback: the plain CSS
  glass is the no-WebGL look, so a page that adds its own fallback
  around the glass duplicates it.
- **Radius follows the project token.** Glass does not invent a
  corner: buttons use `rounded-md` (S05 — the pill is not a glass
  requirement), cards use `--radius-lg`. A glass button with
  `rounded-full` fails S05, not S24, and is fixed the same way.

**Bad vs Good:**

```tsx
// Bad — S24: glass over a busy photo, white text, no tint check;
// a dashboard where every card is glass; a two-word badge
<div className="relative">
  <img src="/hero-photo.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
  <button className="absolute left-4 top-4 rounded-full bg-white/20 px-4 py-2 text-sm text-white backdrop-blur-md">
    Save this walk
  </button>
  <span className="absolute right-4 top-4 rounded-full bg-white/20 px-3 py-1 text-xs text-white backdrop-blur-md">
    draft · saved
  </span>
</div>
```

```tsx
// Good — S24: one glass card over a chart line (something to bend),
// clear button + tinted button on a muted strip, one-word badge,
// press light only on :active (see the .glass-* classes in
// src/index.css). Contrast recorded in CHECKS.md against the lightest
// and the darkest backdrop the glass sits over (foreground text only
// inside the card — muted text fails over the tide line, 4.29:1 light
// / 2.45:1 dark):
//   card text on card over the tide line, light 15.48:1 / dark 6.07:1
//   button text on the muted strip, light 19.13:1 / dark 10.57:1
//   tinted button text on primary, light 7.59:1 / dark 9.36:1
<DemoCard id="demo-m9" recipe="M9" title="Glass controls" description="...">
  <div className="relative overflow-hidden rounded-md border border-border bg-card">
    <TideVisual station={station} now={now} />
    <div className="glass-card static md:absolute md:bottom-4 md:left-4">
      <p className="text-sm font-medium text-foreground">{station.name}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {formatHeight(current.heightM)} · {current.direction}
      </p>
    </div>
  </div>
  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-md bg-muted p-4">
    <button type="button" className="glass-button">
      <span className="glass-press" aria-hidden="true" />
      Save this walk
    </button>
    <span className="glass-badge">New</span>
  </div>
</DemoCard>
```

---

## S25 — Copy that reads as model-written: ban words, stock lines, device overuse

**Coverage:** semi-auto — check.mjs ban words/stock/cast/process; device budgets counted by hand (copy C07).

**Gate summary.** The copy rules live in `rules/copy.md` — the five
rules (C01–C05), device budgets (C07), ban words and stock lines
(C08–C09), voice and fact sheet (C10), interface copy (C11), and the
copy-lint (C14). This entry exists so the gate has one name for the
failure: copy that stands in for facts ("seamless" for the setup
steps, "robust" for the failure case), stock lines that fit any
business, and devices repeated until they read as a template. The
self-check enforces it as Check 15 (full lint) with a spot-check in
Check 8; the lists and budgets are maintained in copy.md only, so the
two files cannot drift apart.

**Bad vs Good:**

```tsx
// Bad — S25: three ban words, one stock line, a two-fragment heading, no fact
<h1>Unlock the power of seamless teamwork</h1>
<p>Say goodbye to slow deploys. Twelve rooms. Three ways to stay.</p>
<button>Learn more</button>
```

```tsx
// Good — S25: category h1, one hard fact, verb + object button
<h1>Shift planning for restaurant teams</h1>
<p>Deploys finish in under 60 seconds on the standard plan. Source: deploy log, November 2025.</p>
<button>Start a free trial</button>
```

---

## S26 — Dishonest comparison charts: moved points, mismatched axes, unreconciled walks

**Coverage:** manual — chart honesty recomputed against the data.

**Detect:** a dumbbell, slopegraph, or waterfall chart is present.
Visual test: in a dumbbell chart, compare the two dots of one row
against the axis — a dot that does not sit on its value, or two
dots that were pushed apart to "make room", is the pattern.
Numeric test: in a waterfall, add the bridges to the start total —
if the sum is not the end total, the walk does not reconcile.
Grep support: a chart component whose scale constant disagrees
with the data's unit (cents passed to a dollars scale), a
slopegraph whose two axes do not share one domain, a diagram
whose node/edge counts exceed the budget below.

```bash
grep -rnE 'domain=\{\[[1-9]|axisMin\s*=\s*[1-9]' src/ --include='*.tsx'
# Any match in a slopegraph is a failure: both axes share one domain.
grep -rnE 'data-role="delta"' src/ --include='*.tsx' | wc -l
# Every delta bar must declare data-value and the walk must reconcile (see Replacement).
```

**Why:** the same mechanism as S21 — the geometry lies, and the
reader's eye takes the geometry before any caption is read. A
dumbbell's gap *is* the improvement; moving a dot changes the
improvement. A slopegraph's slope *is* the change; two axes on
different domains change every slope. A waterfall's running total
*is* the claim; a walk that does not reconcile claims a total the
arithmetic does not support. A caption disclosing any of these does
not fix it: the distortion is built into the drawing.

**Replacement:** the honesty rules in `patterns/diagrams.md` §7–§9
and the §9.5 extension in `rules/design-tokens.md`. The normative
caps, in brief:

- **Complexity budget (per figure).** At most 9 nodes, 12 arrows,
  2 emphasis elements, 2 annotations. Per-type caps: radar ≤ 5
  axes / 5 series, bar 4–8 bars, quadrant ≤ 12 items, Gantt ≤ 12
  tasks, Sankey 3 stages / 8 nodes / 12 flows, kanban 5 columns
  with ≤ 12 cards each and ≤ 4 per column. Over budget means the
  figure is two figures — split it.
- **Connector geometry (6 rules).** Only orthogonal lines; corner
  radius 8px (6px where tight). Arrow labels ≤ 14 characters, ALL
  CAPS, centred, with a 6–10px mask gap from the line. Parallel
  lines ≥ 12px apart. Multiple attach points on one side are
  distributed `L*k/(N+1)` with ≥ 12px between them (8px on a small
  box). A line never crosses a box that is not its endpoint.
- **Dumbbell honesty.** One shared scale for both dots; dots r=6;
  connector ink at 0.55 (≥ 3:1); the smallest inter-dot gap is
  ≥ 16px — and the gap is never widened by moving a data point.
  A row missing an endpoint is dropped, never imputed. Four
  value-range cases are enumerated in `patterns/diagrams.md` §7,
  including the all-zero case (floor 0, ceil 1 — never divide by
  zero).
- **Slopegraph honesty.** Both axes share one domain, one unit,
  one origin. 4–10 series. Focus is carried by stroke weight
  (focal 2.4px against 1.2px), never by colour alone; labels stay
  ink (names) and muted (values) on every series including the
  focal one. The straight line is a connector, not a trajectory:
  it says nothing about the path between the two states.
- **Waterfall honesty.** Totals anchor to the domain floor;
  bridges float and span exactly the running total before and
  after; carry lines transport the running total across each gap
  at its own level. The walk reconciles exactly — the equation is
  printed under the figure. A zero bridge is dropped and stated
  in prose, never drawn.
- **Contrast contract.** Text 4.5:1, large text 3:1, non-text
  marks 3:1; a translucent colour is composited over the paper
  colour first, then measured. A series colour that fails as a
  line is fill-only (§9.2).

**Bad vs Good:**

```tsx
// Bad — S26: waterfall totals passed in cents to a dollars scale;
// the four bridges land ~100x off the plot and the totals render
// as full-height bars. (Found by reading the 1440px screenshot
// against the DOM attributes in examples/diagrams.)
const yTop = Math.round(y(running[i])); // running[i] is cents
```

```tsx
// Good — S26: divide by 100 at the scale call; the scale's unit
// is stated next to it
// y() takes dollars; revenueBridge stores cents.
const yTop = Math.round(y(top / 100));
const yBottom = Math.round(y(bottom / 100));
```

---

## S27 — Section openings: twelve ways in, never the label

**Coverage:** merged into S04 — see S04 coverage.

**Merged into S04.** The twelve section openings are part of S04's
Replacement now — the ban and its alternatives live in one place.
This entry stays so existing references resolve: a section that opens
with a small tracked-caps label above its heading fails S04; a section
that opens with none of the twelve and no label is recorded in the
review note and fixed by picking one.

---

## S28 — Scroll narrative without a budget: an unpaced scrub, a visible seam, or a story with no still state

**Coverage:** semi-auto — smooth-scroll/listener greps; seams and still state are visual.

**Detect:** count scrub narratives per page (a pinned section whose
content advances with scroll); count beats in the narrative's data
file; grep for a smooth-scroll library and for scroll listeners. A
seam is judged by the boundary screenshots in the page's check
record, not by this grep.

```bash
grep -rn 'Lenis\|lenis' src/
# Must be 0 on a scrub page.
grep -rn 'addEventListener("scroll"' src/ --include='*.tsx' --include='*.ts'
# Must be at most 1 (the engine's passive target recorder) on a scrub page.
grep -rn 'animation-timeline' src/
# Every match sits inside @supports (animation-timeline: view()) plus
# prefers-reduced-motion: no-preference plus min-width: 40rem.
```

**Why:** a scrub narrative with no budget becomes three failures at
once. Without a beat cap the story runs past the reader's attention
(8+ beats is a page that will not be finished). Without
frame-matched endpoints the seam between two legs reads as a cut or
a rewind, and no crossfade hides a large content jump. Without a
still state, reduced-motion users and phones get an empty stage or a
video that never loads. The mechanism is the same as every other
rule here: numbers that were never written down, so each page
invented its own.

**Replacement:** the numbers in patterns/scroll-narrative.md, all of
them fixed. At most 1 scrub narrative per page, and it is the page's
only Hero effect (D6 amendment); 0 on data-dense screens. 5–7 beats;
per beat a chapter marker of 2–4 words (sentence case or a mono
numeral — never the S04 ALL-CAPS stamp style; beat markers are exempt
from S04's one-label cap because they sequence one pinned story, not
sections), a title of 3–6 words, a body of at
most one sentence, 0–3 tags; the last beat is the product plus the
call to action. diveScroll 1.3, connScroll 0.9 (architecture B
only), linger 0–1 kept ≤ 0.6, crossfade 0.12 (0.08 in architecture
A), rAF smoothing 0.18, seek thresholds 0.02 touch / 0.008 desktop.
Seam endpoints are actually rendered frames (or, with no video,
frames of the same sequence / the same 3D scene). Architecture A
(continuous forward long take) is the default; architecture B (dive
+ aerial connector) is allowed only for a diorama / miniature-model
perspective. The phone build is rendered natively in 9:16; a centre
crop is a labelled no-budget fallback only, never a silent default.
Under reduced motion the video is never loaded and only the still
frame remains.

**Bad vs Good:**

```tsx
// Bad — S28: no budget, a smooth-scroll library, a centre-cropped phone cut
// - 9 beats, no beat cap; a Lenis smooth-scroll wrapper drives the seek;
// - the phone build centre-crops the desktop video;
// - under reduced motion the section renders an empty stage.
export function ScrubBad() {
  return (
    <Lenis>
      <section>{/* 9 beats, video scrub, no still state */}</section>
    </Lenis>
  );
}
```

```tsx
// Good — S28: one narrative, six beats, native scroll, still state
// - 6 beats (5–7), architecture A, diveScroll 1.3, crossfade 0.08;
// - one passive scroll listener records the target, a rAF loop owns
//   every write at 0.18 smoothing; no smooth-scroll library;
// - reduced motion renders the finished composition as a stacked list.
export function ScrubGood() {
  return (
    <section aria-label="The Traverse, in six moves">
      {/* pinned track, sticky stage, camera keyframes, beat copy */}
    </section>
  );
}
```

---

## S29 — Section grounds without discipline: three washes, a ground on a card, or a wash that eats the text

**Coverage:** semi-auto — check.mjs ground count; contrast on the ground result is manual.

**Detect:** count distinct ground classes per page; check each is used
once; check the pair against the avoids table; check the contrast
table exists in the page's check record.

```bash
grep -rhoE 'ground-(mist|halo|ruled|dots|arcs)' src/ --include='*.tsx' | sort | uniq -c
# At most 2 distinct grounds per page, each used once.
grep -rn 'ground-' src/ --include='*.tsx' | grep -i 'card'
# Must be 0: a ground never sits on a card.
grep -rn 'backdrop-blur\|backdrop-filter' src/ --include='*.tsx' --include='*.css'
# Must be 0: grounds are painted on ::before, never filtered (S24).
grep -rn 'linear-gradient(' src/index.css | grep -v '120px'
# Must be 0 in ground CSS: the only linear-gradients a ground uses are
# the 120px edge-fade masks. A token gradient for the single hero
# effect (S01) or a single-word heading (S17) is defined in tokens.css
# under its own name and is not a ground.
```

**Why:** a ground is the easiest way to make a technical page look
designed, and the easiest way to make it look decorated. Three washes
on one page read as wallpaper; a ground on a card fights the card's
own surface; two mutual avoids next to each other muddy the hue
family; and a wash strong enough to lift the background eats the
secondary-text floor — a light tint at 48% over a dark ground leaves
muted text at 1.15:1, and on dark a ring line under muted text is
3.49:1 where the floor is 4.5:1. The mechanism is the same as every
other rule here: a background that was never measured, so each page
invented its own strength.

**Replacement:** the numbers in patterns/section-grounds.md, all of
them fixed. Tech pages only. At most 2 dealt grounds per page, each
used once, never on a card, never two mutual avoids adjacent, a 120px
soft fade at the top and bottom, no added border-top or rule to mark
the change. Ground hues are light tints on light (L 0.80–0.90) and
deep tones on dark (L 0.20–0.30), strength never above 1. Body text
7:1 and secondary text 4.5:1, measured on the ground result at its
worst point and recorded in the page's check record. On dark, arcs is
button-only in the bottom third: muted text sits at or above y = 66%
of the section.

**Bad vs Good:**

```tsx
// Bad — S29: three grounds, a ground on a card, mutual avoids adjacent
// - mist on the hero, halo on the features (mist+halo are mutual avoids),
//   arcs on the footer: 3 grounds, every rule broken at once;
// - the ground class sits on a Card, so the wash fights the card surface;
// - the wash hue is the dark accent itself, not a light tint.
export function GroundsBad() {
  return (
    <>
      <section className="ground ground-mist">{/* hero */}</section>
      <Card className="ground-halo">{/* features, on a card */}</Card>
      <section className="ground ground-arcs">{/* footer */}</section>
    </>
  );
}
```

```tsx
// Good — S29: two grounds, each once, an allowed pair, measured contrast
// - mist on #features, arcs on #order: 2 grounds, each once, an allowed
//   pair (mist+arcs), and not neighbours — #compare sits between them;
// - the cards on the grounded section keep their flat bg-card fill;
// - body 12.27:1 and secondary 5.79:1 on the mist, 14.36:1 and 6.78:1
//   on the arcs, measured on the ground result, recorded in CHECKS.md.
export function GroundsGood() {
  return (
    <>
      <section id="features" className="ground ground-mist">{/* features */}</section>
      <section id="compare">{/* flat, between the two grounds */}</section>
      <section id="order" className="ground ground-arcs">{/* order */}</section>
    </>
  );
}
```

---

## S30 — A font with no recorded licence or source

**Coverage:** auto — check.mjs font source+licence recording.

**Detect:** grep `tokens.css` for the `--font-*` tokens. Every one
must carry a comment naming the family, its source, and its licence.
A family loaded from a URL with no licence recorded fails; a family
with no source fails — it cannot be re-fetched or audited when the
CDN moves.

```bash
grep -nE '\-\-font-(sans|display|mono)' tokens.css
# Every --font-* line must carry a trailing comment: family, role, source, licence.
grep -rnE 'fonts\.googleapis|api\.fontshare\.com|cdn\.fontshare\.com|fonts\.gstatic' src/ index.html
# Every webfont URL in the page must resolve to a source named in tokens.css.
```

**Why:** a font is the one asset a page loads from someone else's
server under someone else's licence. An unrecorded source cannot be
re-fetched when the CDN moves, and an unlicensed face in a shipped
page is a legal exposure the builder never sees — the page looks
finished and the licence was never checked. The mechanism is the
same as an unsourced number (S07): a claim the page cannot back up,
this time about the right to use the type. A "free font" found by
search is not a licence; Fontshare's ITF Free Font Licence and the
SIL Open Font Licence are licences, and each family on the page
names its own.

**Replacement:** the table and the loading recipe in
`patterns/font-pairing.md`. Every `--font-*` token in `tokens.css`
carries one comment — family, role, source, licence. Webfonts load
through the source's CSS API with `font-display: swap`, discrete
weights only, and a system fallback stack that renders the same
roles if the CDN is unreachable. The page's check record names the
three families and their licences; a specimen page shows the
families, the weights actually loaded, and the licence table.

**Bad vs Good:**

```css
/* Bad — S30: families with no source and no licence recorded */
--font-display: "Gambetta", Georgia, serif;
--font-sans: "General Sans", system-ui, sans-serif;
--font-mono: "JetBrains Mono", ui-monospace, monospace;
```

```css
/* Good — S30: every family names its role, source, and licence */
--font-display: "Gambetta", Georgia, serif;
/* display >= 28px · Fontshare CSS API · ITF Free Font Licence (itf_ffl) */
--font-sans: "General Sans", system-ui, sans-serif;
/* body 12-18px · Fontshare CSS API · ITF Free Font Licence (itf_ffl) */
--font-mono: "JetBrains Mono", ui-monospace, monospace;
/* code / data · Fontshare CSS API · SIL Open Font Licence (sil_ofl) */
```

---

## S31 — A carousel with no controls, or autoplay the reader cannot stop

**Coverage:** semi-auto — check.mjs autoplay-without-pause candidates; behaviour is qa.mjs + visual.

**Detect:** grep for `setInterval`, `autoPlay`, or `autoplay` in a
carousel file, and for the pause control beside it. Grep for
`inert` on slides that are not the active slide. Visual test:
advance the carousel and watch the content below it — if it
moves, the slides are different heights.

```bash
grep -rnE 'setInterval|autoPlay|autoplay' src/ --include='*.tsx'
# Every match must sit beside a pause control (aria-pressed + "Pause autoplay")
# and a hover/focus pause. An interval with no pause control is a failure.
grep -rn 'inert' src/components/Carousel* src/App.tsx
# Every slide that is not the active slide must carry inert (or aria-hidden
# with no focusable descendants). A focusable off-screen slide is a failure.
```

**Why:** a carousel that starts moving on its own takes the
reader's attention without asking, and a carousel with no pause
control gives it back only by leaving the page. Autoplay at 2s
advances before the caption can be read, so the reader either
reads nothing or chases the slides. Off-screen slides that stay
in the tab order are worse: the reader tabs into a slide they
cannot see, and focus disappears into content that is not on
screen. Slides of different heights move the content below the
carousel on every advance — a layout shift the reader did not
cause. The mechanism in every case is the same: the carousel
was built as a moving picture, not as a control the reader
operates.

**Replacement:** the full contract in `patterns/carousel.md`.
Short form: autoplay off by default, interval ≥ 5s, pause on
hover / focus-within / drag / hidden tab, manual navigation
stops autoplay until Play is pressed again, a 32px pause disc
(M15) whenever autoplay is on, never on text-heavy slides
(> 25 words of body copy), at most 1 autoplaying carousel per
page. Controls: 44px prev/next buttons, dots as supplementary
buttons with `aria-current`, a visible `"n of N"` counter with
`aria-live="polite"`, Left / Right / Home / End keys. One slide
in view, at most 24px of peek, 3–8 slides, one fixed height for
every slide. Off-screen slides carry `inert`. Under reduced
motion the track switches instantly, there is no autoplay, and
no drag.

**Bad vs Good:** see `patterns/carousel.md` §10 — the Bad
carousel autoplays at 2s with no pause control, no buttons,
dots as `<div>`s, focusable off-screen slides, and slides of
different heights; the Good carousel is off by default with a
pause control, 44px prev/next, dots as buttons, a live
counter, keyboard support, `inert` off-screen slides, and one
fixed slide height.

---

## S32 — Mobile navigation that cannot be reached

**Coverage:** semi-auto — check.mjs flags nav hidden at mobile widths
with no toggle in the project; qa.mjs at 390px plus a manual open/close
pass confirm it works.

**Detect:** at 390 px, the primary navigation links are not visible
and there is no working way to reach them: the link list is
`hidden md:flex` with no toggle button, the toggle exists but does
nothing, or the menu opens only on hover. Visual test: load the page
at 390 px and try to reach every top-level destination with one
thumb, without scrolling to the footer.

```bash
# Nav hidden below a breakpoint — every match needs a toggle beside it
grep -rnE 'hidden (md|lg):(flex|block)' src/ --include='*.tsx'
# A toggle must announce itself and its state
grep -rnE 'aria-expanded' src/ --include='*.tsx'
# Fail if the first grep matches a nav and the second finds no toggle
# controlling it. A toggle with no aria-expanded/aria-controls fails too.
```

**Why:** the desktop nav is built first and the mobile state is an
afterthought: `hidden md:flex` deletes navigation on exactly the
screens most visitors use, and a decorative hamburger that toggles
nothing — or a menu that opens on hover, which touch cannot do —
leaves the footer as the only way around the site. The mechanism is
a breakpoint class with no paired control.

**Replacement:** below `md` (768px) one of two shapes, no third:
(a) the links stay visible — wrapped onto a second row or in a
horizontally scrollable strip with visible affordance; or (b) a
toggle button, at least 44×44 px, labelled ("Menu" text or
`aria-label="Open menu"`), carrying `aria-expanded` and
`aria-controls` naming the panel it opens. The panel's links are at
least 44 px tall, the current page carries `aria-current="page"`,
Escape closes the panel and returns focus to the toggle, and
choosing a link closes it. No hover-only menus anywhere; a submenu
that needs hover on desktop opens on click or focus on touch. The
toggle is a real `<button>`, never a clickable div, and the panel is
in the DOM in reading order after the toggle, not teleported to the
end of the body.

**Bad vs Good:**

```tsx
// Bad — S32: links deleted on mobile, hamburger toggles nothing
<header className="flex items-center justify-between px-4 py-3">
  <span className="font-semibold">Fieldnotes</span>
  <nav className="hidden items-center gap-6 md:flex">
    <a href="/features">Features</a>
    <a href="/pricing">Pricing</a>
    <a href="/docs">Docs</a>
  </nav>
  <span className="text-2xl md:hidden">☰</span>
</header>
```

```tsx
// Good — S32: labelled toggle, aria state, 44px targets, Escape closes
<header className="px-4 py-3">
  <div className="flex items-center justify-between">
    <span className="font-semibold">Fieldnotes</span>
    <button
      type="button"
      className="inline-flex min-h-11 items-center rounded-md border border-border px-3 text-sm font-medium md:hidden"
      aria-expanded={open}
      aria-controls="site-nav"
      onClick={() => setOpen(!open)}
    >
      Menu
    </button>
    <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
      <a href="/features">Features</a>
      <a href="/pricing" aria-current="page">Pricing</a>
      <a href="/docs">Docs</a>
    </nav>
  </div>
  {open && (
    <nav id="site-nav" aria-label="Primary" className="mt-2 border-t border-border md:hidden">
      <a href="/features" className="flex min-h-11 items-center">Features</a>
      <a href="/pricing" aria-current="page" className="flex min-h-11 items-center">Pricing</a>
      <a href="/docs" className="flex min-h-11 items-center">Docs</a>
    </nav>
  )}
</header>
```

---

## Checklist (run before handover)

- [ ] `grep -rnP '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]' src/` returns 0 matches (S02).
- [ ] `grep -rniE 'lorem|coming soon' src/` returns 0 matches (S14).
- [ ] No `bg-gradient-to-` class on a section, main, or body element (S01, S17, S18).
- [ ] `rounded-full` appears only on labels, avatars, or icon-only circular buttons (S05).
- [ ] No card contains another bordered card (S06).
- [ ] Every displayed number names its source and date in the same section (S07).
- [ ] At most 1 card grid per page; at most 1 centred section per page (S03, S11).
- [ ] At most 1 all-caps label per page, on the hero only (S04).
- [ ] No resting card carries a shadow class; no element scales on hover except one icon-only button at 1.05 (S12, S13).
- [ ] Every text/background pair has a computed ratio ≥ 4.5:1 (normal) or ≥ 3:1 (large) — see `rules/design-tokens.md` §5 (S10).
- [ ] No logo strip without a named customer and a verifiable link; no testimonial without full name, role, company, date, link, and one specific fact (S16, S20).
- [ ] One CTA label occurs at most twice per page; section endings use section-specific labels (S19).
- [ ] The hero does not match all 4 traits of S08 at once.
- [ ] The font stack is recorded in `tokens.css` as 2 families + 1 mono with roles (S09).
- [ ] Every `--font-*` token names its source and licence in a
  comment; every webfont URL in the page resolves to a source named
  in `tokens.css` (S30).
- [ ] No blurred colour blob sits behind text (S18).
- [ ] Bar/column charts use a 0-based value axis; any truncated axis
  carries a break mark on the axis, a written axis label, and a value
  on every bar/point (S21).
- [ ] The Hero's main visual is not a geometric SVG doodle: it is a
  high-fidelity miniature product UI / structural diagram, a strong
  typographic composition, a data spec card, or real photography —
  each with a caption naming the subject (S22). A motion-media Hero
  passes only under the cinematic-hero contract (still twin, pause
  control, reduced-motion still, text contrast measured).
- [ ] The rebuild plan records a rights basis and a terms-of-service
  check, both dated before any fetch; no third-party logo, brand
  asset, or original copy is reused without recorded permission
  (S23).
- [ ] Glass, if any: at most 1 glass card and at most 3 glass
  controls per viewport, 0 on data-dense screens; blur ≤ 12px on a
  control and frost ≤ 3px on a card; text on glass computes to
  ≥ 4.5:1 against the lightest and the darkest backdrop it can sit
  over; the press light appears on press only, never on hover or
  rest; no `backdrop-blur` utility in any `.tsx` file — the glass
  lives in the token file's `.glass-*` classes (S24).
- [ ] Copy discipline (S25, rules/copy.md): 0 ban words (47), 0 stock lines (18),
  0 default-cast names, 0 default company names, 0 process talk, current year
  in the copyright line; every device at or under its C07 budget (over budget
  is WARN, at or above 2 × budget + 1 is FAIL); every button is verb + object
  (C04) and the h1 names the category in 2–8 words (C01).
- [ ] Comparison charts are honest: dumbbell/slopegraph/waterfall follow
  the §9.5 rules — shared domains/scales, connector geometry, complexity
  budget, waterfall reconciles with the equation printed (S26).
- [ ] Every section opens with one of the twelve openings in S04 — never
  a tracked-caps label above a heading; at most two opening moves
  per section.
- [ ] At most 1 scrub narrative per page, and it is the page's only
  Hero effect; 5–7 beats; no smooth-scroll library; seam endpoints
  are actually rendered frames; the phone build is native 9:16; the
  still state is the finished composition (S28).
- [ ] Section grounds (S29, patterns/section-grounds.md): at most 2 dealt
  grounds per page, each once, never on a card, never two mutual avoids
  adjacent; ground hues are light tints on light and deep tones on dark;
  body 7:1 and secondary 4.5:1 measured on the ground result and recorded
  in the page's check record; on dark, arcs is button-only in the bottom
  third.
- [ ] Mobile navigation (S32): at 390 px every top-level destination is
  reachable — links visible, or a labelled 44px toggle with
  `aria-expanded`/`aria-controls`, panel links ≥ 44 px tall, Escape
  closes and returns focus; no hover-only menus.
- [ ] Carousel (S31, patterns/carousel.md): autoplay off by default,
  interval ≥ 5s, pause control whenever autoplay is on, manual
  navigation stops autoplay until Play; 44px prev/next, dots as
  buttons with `aria-current`, visible "n of N" counter; one slide
  in view, at most 24px peek, 3–8 slides, one fixed height;
  off-screen slides carry `inert`; under reduced motion the track
  switches instantly with no autoplay and no drag.
