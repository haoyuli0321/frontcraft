# Anti-slop rules

Normative. Every rule in this file is a ban with a greppable or visual test and a
replacement that names exact tokens, values, or classes. A page that matches any
pattern below fails the frontcraft self-check (`skills/self-check/SKILL.md`) and
must be fixed before handover, regardless of how it looks in a single screenshot.

Conventions used in this file:

- **Pattern ID:** `S01`–`S23`. Cite the ID in review comments (for example,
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

## How to use this file

1. Run every `Detect` grep over the page source before the visual review.
2. Open the page at 1440 px and at 390 px. For each section, ask: does this
   section repeat the structure, spacing, radius, shadow, or copy shape of the
   previous section? If yes, name the pattern ID.
3. Fix by applying the `Replacement`, not by changing the banned value to a
   different banned value (for example, swapping a purple gradient for a blue
   gradient does not fix S01; swapping an emoji for a different emoji does not
   fix S02).

---

## S01 — Purple/blue gradient wash background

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

**Detect:** count `<section>` elements whose only child layout is
`grid grid-cols-` with 2–4 columns of identical cards. Visual test: if more
than 50% of the page's vertical height is occupied by grids of cards with
the same padding (`p-6`), radius (`rounded-xl`), and shadow, the pattern is
present.

```bash
grep -rnE 'grid (grid-cols-[234]|md:grid-cols-[234])' src/ | wc -l
# Fail if the count is >= 3 on one page, or if every section on the page is a card grid.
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

**Detect:** grep for `rounded-full` on `<button>`, `<a>` with button
classes, or `<span>` badges. Visual test: every button on the page is a
capsule.

```bash
grep -rnE 'rounded-full' src/ | grep -E 'button|<a |badge|Badge'
# Fail if any button uses rounded-full. Badges: fail if any badge uses rounded-full and is not a label.
```

**Why:** `rounded-full` on every button and badge removes the radius
distinction between a button, a tag, and a status label, so all three read
as the same capsule. The radius token (`--radius`, default 10px) exists to
give buttons `rounded-md` (6px) and labels `rounded-full`; using the pill
radius for both collapses two roles into one shape.

**Replacement:** buttons use `rounded-md` (6px, `--radius-md`). Inputs use
`rounded-md`. Cards and panels use `rounded-lg` (8–10px, `--radius` /
`--radius-lg`). `rounded-full` is allowed only for: (a) status labels and
tags (`h-6 px-2 text-xs`), (b) avatars and icon-only circular buttons
(`h-10 w-10 rounded-full`), (c) toggle thumbs. A badge that is not a label
uses `rounded-md`.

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
qualitative claim in prose.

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
outlined button.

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

**Detect:** grep for `font-sans` with no `--font-sans` token in `tokens.css`,
or for `Inter`, `Roboto`, `Arial`, `system-ui` as the only font choice with
no named role. Visual test: body and headings use the same family, same
weight (400), and no tracking change at display sizes.

```bash
grep -rnE 'Inter|Roboto' src/ tokens.css 2>/dev/null
grep -rnE '\-\-font-(sans|display|mono)' tokens.css 2>/dev/null
# Fail if Inter/Roboto appears without a --font-sans token that names a different family, or if no --font-display token exists and headings use the body family.
```

**Why:** Inter and Roboto are the framework defaults, so a page that ships
them with no token, no display family, and no weight/tracking decision is
visually identical to every other default page: same 16px/24px body, same
400-weight headings, same 0 tracking at 48px. The absence of a decision is
the tell, not the family itself.

**Replacement:** record exactly 2 families + 1 mono in `tokens.css` (see
`rules/design-tokens.md` §2): one display family for headings at 28px and
above, one body family for 12–18px text, one mono family for code and data.
Display headings at 28–64px use `tracking-[-0.02em]` (28–40px) or
`tracking-[-0.03em]` (48–64px) and weight 600 (700 only for the single hero
heading). Body uses weight 400, headings 600. The choice must be written
in the token file with its role; a family with no recorded role is not a
decision.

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
alignment.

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
shadow class at all. Elevation is assigned by role only: resting `none`;
raised on hover `shadow-md` (`0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px
-2px rgb(0 0 0 / 0.1)`), applied with `hover:shadow-md` and only when the
card is a link; floating overlays (popover, dialog, menu, toast)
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

**Detect:** grep for `hover:scale-` or `whileHover={{ scale:` on cards,
list rows, images, headings, or navigation items. Visual test: hover over
5 elements; fail if ≥ 3 of them grow.

```bash
grep -rnE 'hover:scale-|whileHover.*scale|group-hover:scale-' src/
# Fail if any match is on a card, row, image, or heading. Allowed only on a single icon-only button, scale 1.05, duration 0.2s.
```

**Why:** scaling an element on hover changes its layout box and its
neighbours' positions, so a grid of cards shudders as the pointer moves
across it. The mechanism is the same on every generated page:
`hover:scale-105 transition-transform` pasted on every interactive
element, so the page's only feedback is growth, and growth is applied to
elements (rows, headings) that are not buttons.

**Replacement:** hover feedback uses only `background-color` or `opacity`
change, over 0.2 s, on transform/opacity only (see
`rules/design-tokens.md` §7): buttons `hover:bg-primary/90`; rows
`hover:bg-muted`; links `hover:underline`. Scale is allowed only on one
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
There is no placeholder state in shipped code.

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

**Replacement:** at most 3 feature items per page, and each item must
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

**Detect:** grep for the button label text (`Get started`, `Try it free`,
`Learn more`, `Sign up`) and count occurrences per page. Visual test:
the same label appears in ≥ 3 sections.

```bash
grep -rnoE 'Get started|Try it free|Learn more|Sign up' src/ | wc -l
# Fail if one label occurs >= 3 times on one page, or if every section ends with a button carrying the same label.
```

**Why:** repeating one CTA label in every section makes the label
meaningless: the reader cannot tell which button does what, because all
of them say the same words. The mechanism is a single button component
with a hard-coded label pasted at the end of each section, so the page's
only action is repeated instead of specified per section.

**Replacement:** at most 2 primary buttons per page, with different labels
that name the action and its object: `"Start free trial"` (hero),
`"View pricing"` (pricing section), `"Read the deploy guide"` (docs
section). Section endings that need no action end with a text link or
with nothing — a section must not end with a button unless the button's
action is the section's subject. Secondary actions are text links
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
not a cut axis.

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
- [ ] No blurred colour blob sits behind text (S18).
- [ ] Bar/column charts use a 0-based value axis; any truncated axis
  carries a break mark on the axis, a written axis label, and a value
  on every bar/point (S21).
- [ ] The Hero's main visual is not a geometric SVG doodle: it is a
  high-fidelity miniature product UI / structural diagram, a strong
  typographic composition, a data spec card, or real photography —
  each with a caption naming the subject (S22).
- [ ] The rebuild plan records a rights basis and a terms-of-service
  check, both dated before any fetch; no third-party logo, brand
  asset, or original copy is reused without recorded permission
  (S23).
