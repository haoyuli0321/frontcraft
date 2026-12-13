---
name: landing-page
description: Use when building a marketing or product landing page — derive the direction from the product's real subject and audience, build one hero moment, and compose sections that each use a different layout signature.
---

# Landing Page

Build an editorial product landing page: one product, one audience, one
primary action. The page earns attention through a single hero moment and a
type ramp, not through stacked effects or a grid of identical cards.

## Scenario

A visitor who does not know the product arrives, understands what it does
within 5 seconds of the hero, sees proof it works, and reaches the single
primary action without scrolling past three screens of decoration. The page
is a marketing page, not a product console: if the brief describes tables,
forms, settings, or an admin screen, stop and load `saas-dashboard` instead.

## Inputs — know these before step 1

1. **Product subject.** One sentence: what the product is and what it does.
   If the brief names no subject, propose exactly one concrete subject, its
   audience, and its primary job — and record the choice in the plan.
2. **Audience.** Who reads this page and what they already believe.
3. **Primary action.** One verb + one destination (e.g. "Start free trial →
   /signup"). One primary action per viewport; a second action must be a
   text link, never a second filled button.
4. **Proof that exists.** Real testimonials, real usage numbers, real press
   quotes, or none. Never invent any of these. If none exists, the proof
   section shows the product itself (screenshot, live demo, code sample),
   not fabricated logos or statistics.
5. **Token file.** Core token discipline is in `rules/core.md`; read
   `rules/design-tokens.md` §8 (starter) when setting up tokens, and
   the project's `tokens.css` / `components.json` if one exists,
   before writing any markup. Detect the Tailwind major version first: v3 = space-separated
   HSL + `hsl(var(--…))`; v4 = OKLCH + `@theme inline`. The two never mix.
6. **Colour system.** One system only: Radix Colors 12-step roles
   (steps 1–2 backgrounds, 3–5 interactive, 6–8 borders, 9–10 solid,
   11–12 text) or shadcn semantic pairs. Record the choice in the token
   file.

## Token requirements

- **Type ramp (9 steps maximum):** 12 / 14 / 16 / 18 / 22 / 28 / 36 / 48 /
  64 px. No size off this ramp. At most 3 sizes on one screen. At most
  2 type families (one display, one body) plus one mono for code/data.
  Weights: 400 / 500 / 600; 700 for the display heading only.
- **Display heading:** 40–64 px (`text-5xl` 48 px to `text-7xl` 64 px on
  desktop, `text-4xl` 36 px minimum on mobile), `leading-none`,
  `tracking-tighter` (`-0.02em` to `-0.03em`). Body: 16 px /
  `leading-6`, line length 45–75 characters (`max-w-prose` = 65ch).
- **Spacing:** 4 px base, 8 px rhythm. Section gaps 48 px (`py-12`),
  major blocks 32 px, page padding 64 px on desktop / 16 px on mobile.
  Every padding, margin, gap and size is a scale token.
- **Colour:** one accent colour, saturation below 80%. No purple/blue
  gradient wash as a background. Text/background contrast computed:
  ≥ 4.5:1 normal text, ≥ 3:1 large text (≥ 24 px, or ≥ 18.66 px bold).
- **Radius:** one radius family (default 6 px, modals 8 px); pills only
  for labels, never for buttons.
- **Elevation:** at most 3 levels — none / `shadow-sm` resting /
  `shadow-lg` overlays only. A card with a soft shadow and no 1 px
  border is a different design system; cards get a border first.
- **Effect budget (D6):** at most 1 hero effect per page. A canvas or
  WebGL hero ships with a still twin and a reduced-motion branch that
  settles to its final state. A motion-media Hero (looping video or
  canvas scene) follows the contract in
  `patterns/cinematic-hero.md` — silent loop, still twin, pause
  control, text contrast measured.
- **Preset:** Editorial Warm (`rules/presets/editorial-warm.md`) for
  brand / consumer / editorial pages. Hero visual must satisfy S22
  (`rules/anti-slop.md`): no crude geometric SVG doodle as the Hero's
  main visual — product pages use a high-fidelity miniature
  interactive UI / structural figure, brand pages use strong
  typographic composition, data spec cards, or real photography,
  each with a caption.

## Build order

### Step 0 — Two-pass plan (before any code)

1. Write a compact plan: core palette as 4–6 named token values (not
   invented hex), typefaces and their roles, and the layout sketched in
   ASCII with one line per section.
2. Review that plan against the brief and revise anything that reads
   like a generic default. State what changed and why, in writing, in
   the plan file. If nothing changed, the review was not done — do it
   again. Only then write code.
3. Name the one hero moment in the plan (the single visual or
   interaction the page is remembered by). If you cannot name one, the
   page has no hero moment yet — find it before coding.

### Plan discipline: material-first, Picks block, job anatomy, page plan, deal

**Material-first.** Before the plan, write the material inventory: what
the brief really supplied (photographs, screenshots, figures, quotes,
customer marks, prices, dates) and what is absent. A shape, hero, or
section that needs material the brief did not supply is not planned;
pick a shape that carries type and facts instead. Proof, quotes,
customers, and figures come only from the brief; without them the proof
section shows the product itself. Record the inventory in the plan
file's Material row (see Picks block below).

**Picks block.** The plan file carries one Picks block, the run's only
recital of its decisions, in this form (adapted from the Hallmark Picks
block; the stamp, log, and script rows of the source are not used):

- Shape: name, and the last three shapes it was checked against.
- Fingerprint: the six-axis line (patterns/page-shapes.md).
- Job: one job from the anatomy below; where the action lives.
- Hero: posture and dealt hero id (patterns/heroes.md), and the material
  it was dealt from.
- Chrome: nav form and footer form.
- Signature: the one thing a visitor would remember (the brief's
  strongest real thing shown at its best), on the first screen.
- Sections: one line per section: its id, its one idea, its picture,
  its screens.
- Material: real (what was supplied), pictures (what shows it), absent
  (what was not supplied and therefore not built).
- Deck: on a SaaS page, the two deal moves (which base card dropped,
  which promotion or reorder), per patterns/page-shapes.md.

Update the Picks block when the build changes a row, and add the outcome
as its last row. A fabricated pass is itself a failure.

**Job anatomy.** Read the one job the brief names before the shape: it
sets where the action lives, which sections are the category's own, and
how the page ends. The page's look dresses the anatomy; it never
replaces it. The jobs, each with its action, sections, and ending
(full text: patterns/section-compositions.md section 7 and the source
anatomy reference):

- subscribe (a newsletter, a waitlist, a podcast): the action in the
  hero, often the hero itself; ends on a second field or the archive.
  The one job whose close may be an email field.
- book (a restaurant, a class, a clinic, a studio): a booking picker
  from the nav and the hero, repeated beside the menu or the classes;
  ends on hours, address, and the booking again.
- visit (a shop, a gallery, a venue, a place): today's hours and the
  address in the nav or the hero; ends on visit information and the
  address, or the mailing list for what is on next.
- attend (an event, a festival, a race, a conference): tickets in the
  nav from the first screen; the date and the place are the headline;
  ends on tickets again, the questions, or the mailing list.
- buy (a physical product, a small shop): the product with its price and
  options, often as the hero; ends on the offer again, new arrivals, or
  the guarantee.
- try (an app, a game, a desktop tool): store or download buttons right
  under the head, one per platform named; ends on the download again
  beside one last screen.
- sign up (software, an API, a developer tool): start free in the nav
  and the hero with its terms in one line under it; ends on the hero's
  action again in a short band, or the code sample. Never a newsletter.
- hire (a studio, a freelancer, an architect): a plain contact in the
  nav and once more after the work; no form needed; ends on contact
  details.
- join (a club, a community, a membership): join or "your first visit"
  in the hero; ends on the first visit, the membership options, or a
  sign-up field.
- listen (a band, a film, a podcast, a publication): the new release or
  current issue with its listen, watch, or order buttons side by side;
  ends on the dates, more of the catalogue, or the mailing list.

**Page plans.** The plan follows the page kind's order (full text:
patterns/section-recipes.md and the source sections reference). Software
(nav, hero, app-frame, two or three feature sections in different
layouts, quote or pricing or FAQ, footer.closing) and product (nav, hero,
range or line-up, two or three feature sections, specs, proof, FAQ,
footer.closing) and gaming (nav, hero naming the game, trailer frame,
world, what-you-do strip, platforms and editions, FAQ,
footer.closing) are taken in full. Place and service plans are NOT
taken in full; only their generic hero, close, and footer parts are
available as named recipes. Tabs only on software, click only.

**Deal mechanism.** Deal the parts a template would fix from the
kind's lists, never by taste; write the results on plan line 2 and
build exactly those. Deal one part again only when its recipe's use
does not fit. The six dealt parts:

- Nav: `nav-mega | nav-cards | nav-centre` (software);
  `nav-mega | nav-centre | nav-cards` (gaming);
  `nav-cards | nav-split | nav-mega` (product).
- Footer: `footer-dark | footer-statement | footer-columns` (software);
  `footer-dark | footer-statement` (gaming);
  `footer-columns | footer-dark` (product).
- Close: `close-type | close-word` (software, gaming);
  `close-photo | close-type | close-word` (product).
- Rhythm: `dark-band | surface-pairs | space` (software);
  `dark-band | media-band | space` (gaming);
  `dark-band | brand-band` (product, one contrasting ground).
- Buttons: `solid | pill | tonal | arrow` (software);
  `solid | pill | block` (gaming); `arrow | solid | block | pill`
  (product). The dealt button style is recorded in the plan; the
  frontcraft button rules (one primary per viewport, medium radius per
  S05) still stand.
- Mark: `wordmark | initial | arc | ring | stack | dots` (any kind; a
  client's own logo replaces it).

Palette: three palettes are dealt per kind; take the first (the next
only when the first clashes with the client's own logo or photographs).
Radius: sharp, soft, or round, dealt once per page. Never violet.

### Step 1 — Tokens

Write the token file first (`tokens.css` or the project's equivalent):
type ramp, spacing steps, colour steps with roles, radius, elevation.
No component is written before the token file exists. Verify every
text/background pair computes to ≥ 4.5:1 (≥ 3:1 large) — see
`skills/self-check/SKILL.md` check 4 for the formula.

### Step 2 — Hero

One hero section only, and it is the only centered section on the page.
Structure, in order: display heading (40–64 px, one idea, ≤ 12 words),
supporting line (16–18 px, ≤ 25 words, one sentence), primary action
(one filled button, `h-12 px-6`), secondary action as a text link, and
one proof element (real product screenshot, real logo row of customers
who agreed, or nothing — never a fabricated logo strip). The hero
carries the page's single effect, if any. The Hero's main visual must
satisfy S22 (`rules/anti-slop.md`) — see the Preset bullet under
Token requirements. Hero entrance: one
orchestrated entrance per viewport, `opacity 0 → 1, y 8–24 → 0`,
0.2–0.5 s, stagger total ≤ 0.5 s.

### Step 3 — Proof

One proof section, directly after the hero. Allowed contents, in
priority order: (a) a real product screenshot or live demo at full
width; (b) 1–3 real testimonials with a named person and a verifiable
role; (c) real numbers with a stated source and date. Forbidden:
fabricated customer logos, fabricated statistics, counters that count
a made-up number, "trusted by" rows with logos the product does not
have. If no proof exists, this section is the product itself — a
screenshot, a code sample, or a 3-step "how it works" — not an empty
claim.

### Step 4 — Features

Features are not a card grid. Use at most one card grid on the page,
and only if the items are genuinely parallel (e.g. 3–4 features of
equal weight). Otherwise alternate: one feature as a two-column
split (text left, visual right), the next as a full-width visual with
a caption, the next as a numbered list. No two sections share the same
layout signature: if two adjacent sections both read as "heading +
3-column grid", rebuild one of them. No nested cards. No ALL-CAPS
label above every heading — at most one eyebrow label on the whole
page, and it must say something specific (a version, a category, a
date), never "FEATURES".

### Step 5 — Pricing / FAQ (only if the brief asks for them)

Pricing: at most 3 tiers, one highlighted tier (border + `bg-card`,
not a gradient), prices in real currency with a stated billing period.
FAQ: real questions only, answered in ≤ 40 words each, rendered as a
definition list or an Accordion primitive — never as a card grid.
Skip this step entirely if the brief does not ask for pricing or FAQ;
do not add either to fill space.

### Step 6 — Footer

The footer is a real sitemap, not a link dump: 3–4 columns, each with
a heading that names a real section of the product (Product, Company,
Resources, Legal), each link pointing at a real destination that
exists or is explicitly planned. Every link must resolve — a footer
link to `#` is a failed check. Include the product name, one line of
what it does, and the copyright year. No newsletter form unless the
brief asks for one; a fake form is worse than no form.

### Step 7 — Self-check

Run `skills/self-check/SKILL.md` in full. Fix rounds: max 3, then stop
and report. Hand over only when every check passes.

## Checks (run before claiming done)

1. The plan file names one subject, one audience, one primary action,
   one hero moment, and lists what changed in the second pass.
2. Display heading is 40–64 px with tracking `-0.02em` to `-0.03em`;
   no more than 3 type sizes on any screen; body line length ≤ 75ch.
3. Exactly one centered section exists on the page (the hero).
4. No two sections share a layout signature — list each section's
   signature in one line each and compare.
5. One primary action per viewport: count filled buttons per viewport;
   the count is 1.
6. Every logo, quote and number in the proof section has a named,
   verifiable source. Count of fabricated items is 0.
7. Footer links: every `href` resolves to a real destination; count of
   `href="#"` is 0.
8. Effect count: ≤ 1 hero effect on the page; 0 looping animations
   without a reduced-motion branch.
9. Arbitrary Tailwind values: ≤ 3 per page (see self-check check 7).

## Failure modes

| Symptom | Cause | Fix |
|---|---|---|
| Hero reads like every other SaaS page | Plan was written in one pass; the generic default survived | Redo step 0: name the subject's specific detail and revise the plan before touching code |
| Three sections look identical | Card-grid-everything | Rebuild at least one section with a different signature (split, full-width visual, numbered list) |
| Page feels empty after the hero | Proof section is claims, not evidence | Replace claims with a real screenshot, demo, or testimonial; if none exists, show the product |
| Two filled buttons side by side | CTA hierarchy not enforced | Demote the secondary action to a text link |
| Footer is a wall of links | Link dump, not a sitemap | Cut to 3–4 columns with real section headings; delete every link with no destination |
| Gradient wash behind the hero | Cheap default background | Replace with a token background (step 1 or `bg-background`) plus the single hero moment |
| Heading tracking looks loose at 48 px | Tracking not tightened | Set `tracking-tighter` (`-0.02em` to `-0.03em`) on every display heading ≥ 28 px |

## Bad vs Good — hero section

Bad:

```tsx
<section className="bg-gradient-to-r from-purple-500 to-blue-500 py-24 text-center">
  <p className="text-xs font-bold uppercase tracking-widest text-white/80">Features</p>
  <h1 className="text-5xl font-bold text-white">The Best Platform for Everything</h1>
  <p className="mt-4 text-lg text-white/70">Our AI-powered solution helps teams do more, faster, better.</p>
  <div className="mt-8 flex justify-center gap-4">
    <button className="rounded-full bg-white px-6 py-3 font-semibold">Get Started</button>
    <button className="rounded-full bg-white/20 px-6 py-3 font-semibold text-white">Learn More</button>
  </div>
</section>
```

Why it fails: gradient wash background; ALL-CAPS eyebrow above the
heading; heading says nothing specific about the product; two filled
buttons (no CTA hierarchy); pill buttons; no proof element; copy is
generic ("do more, faster, better").

Good:

```tsx
<section className="bg-background px-4 py-16 md:py-24">
  <div className="mx-auto max-w-3xl text-center">
    <h1 className="text-4xl font-bold leading-none tracking-tighter text-foreground md:text-6xl">
      Ship a changelog your users actually read
    </h1>
    <p className="mx-auto mt-6 max-w-prose text-lg leading-7 text-muted-foreground">
      Changelog turns each release into a short, illustrated note — written from
      your git history, published to your site in one click.
    </p>
    <div className="mt-8 flex flex-col items-center gap-4">
      <a href="/signup" className="inline-flex h-12 items-center rounded-md bg-primary px-6 text-base font-medium text-primary-foreground">
        Start free — no card required
      </a>
      <a href="/demo" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        See a live changelog →
      </a>
    </div>
    <img src="/hero-changelog.png" alt="A published changelog entry for release 2.4" className="mt-12 rounded-lg border" />
  </div>
</section>
```

Why it passes: token background; one specific heading (≤ 12 words,
40–64 px, `tracking-tighter`); one supporting sentence with a concrete
mechanism (git history → published note); one filled primary action and
one text-link secondary action; proof is the real product screenshot
with a descriptive `alt`; no gradient, no eyebrow label, no pill.
