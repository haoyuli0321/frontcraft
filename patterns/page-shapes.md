# frontcraft — Page Shapes

> Twenty-one named landing-page shapes, a six-axis fingerprint for telling
> them apart, a section deck for B2B SaaS pages, and a domain-to-shape
> lookup. Adapted from the macrostructure catalogue of the Hallmark skill
> (MIT, 67,640 stars, studied 2026-12-06 in a separate research directory,
> never merged into this repo) and rewritten in frontcraft's own system:
> tokens, anti-slop rules, self-check gate. The source's value is the
> vocabulary and the rotation discipline, not its scripts or its theme
> files; neither is copied here.
>
> How to use: design the page the brief asks for first, then name the
> shape you designed. Never pick a shape first and build whatever comes
> back; that is how twenty-one shapes collapse into the same three. When
> no shape here fits what you designed, say so, describe it as a
> fingerprint (see Fingerprint below), and give it a short name for the
> plan file.
>
> Conventions: all sizes in this file are the source scale at 1440 px.
> frontcraft pages use the type ramp in rules/design-tokens.md section 2;
> a size off that ramp is a justified arbitrary value and counts against
> the 3-per-page budget. Cross-references in this file are plain text,
> not links: patterns/section-compositions.md, patterns/heroes.md,
> rules/anti-slop.md, skills/landing-page/SKILL.md.

---

## The 21 macrostructures

Each entry gives the shape's job and when it fits. Nav and footer are
part of the shape and are settled with the hero, not added at the end.

| # | Shape | Job |
|---|---|---|
| 01 | Bento Grid | Modular blocks of varying sizes in an irregular grid. Each block is a feature, a figure, an image, or a quote the brief supplied. Rhythm comes from size variation, not card uniformity. |
| 02 | Long Document | Reads like a memo, a letter, or a journal entry. No marketing structure. Continuous prose with inline section heads. The page is literature about the product. |
| 03 | Marquee Hero | The hero is the page above the fold: one statement or visual fills the viewport. Below the fold the page becomes something else (a list, a grid, prose). |
| 04 | Stat-Led | The hero is a figure the brief gave, with the line that says what it means. Everything that follows supports or qualifies it. |
| 05 | Workbench | Real product captures are the primary content. A guided tour of the app in use, with short captions in place of marketing copy. |
| 06 | Conversational FAQ | Bold questions, prompt answers. Reads like an honest interview with the product. Each pair may be a disclosure. |
| 07 | Manifesto | Polemical large type. Tells the reader what to believe before it tells them what to buy. |
| 08 | Photographic | One huge image dominates each fold. Text is small annotation, not headline. Look before reading. |
| 09 | Quote-Led | The hero is a quote the brief supplied, with its attribution. The headline is someone else's voice. |
| 10 | Specimen | Large serif display, asymmetric spans, hairline rules, a typographic call to action, generous whitespace. Only for prompts about type, publishing, or writing (a foundry, a journal, a press); the editorial genre alone does not qualify. |
| 11 | Catalogue | Uniform grid of variations of the same thing: typefaces, palettes, SKUs. A visual index of inventory. |
| 12 | Letter | First-person, written, intimate. Opens with a greeting. Reads as a personal note from the founder. |
| 13 | Index-First | The page is a list of links. No hero image, no narrative flow. Navigation as design. |
| 14 | Narrative Workflow | Numbered stages tell the story of how the visitor uses the product over time. Each section is a phase; the page is a process timeline. |
| 15 | Split Studio | Diptych. Every major block divides the screen, text on one side, proof on the other; the proof keeps its side and the rows vary by weight. |
| 16 | Feature Stack | Sticky left pane holding the heading, scroll-synced right pane cycling through related captures. Paced like film. |
| 17 | Type Specimen | The typeface is the design. Foundry pages and design systems where a custom face is the proof. |
| 18 | Portfolio Grid | Filterable cards of projects. Studio and designer homepages where the work is the product. |
| 19 | Map / Diagram | One large spatial diagram organises the page: flowchart, floor plan, network graph, system map. |
| 20 | Ecosystem Index | Multiple discovery surfaces: featured, latest, by category, by people. The platform's value is browsing, not declaration. |
| 21 | Component Playground | Interactive code-and-preview blocks are the page's primary content. Each block previews a thing and shows how to copy it. |

### How to pick

1. Read the material inventory first (what the brief really supplied:
   screenshots, figures, quotes, photographs). A shape built on
   screenshots or figures needs them, real or as slots the brief asked
   for; with neither, pick a shape that carries type and facts.
2. Read the prompt. Note any words that strongly signal one shape
   ("data heavy", "tell a story", "a list of links", "many small
   features", "personal note").
3. Read the plan file's record of the last three shapes built for this
   project; the last three shapes are excluded.
4. Match the prompt to a shape using the table above and Domain to trio
   below, then pick the one most distant from the logged shapes.
5. State the pick once, in the plan file's Picks block (see
   skills/landing-page/SKILL.md) and nowhere else as a label on the page.

Two pages built for two different prompts must look like different
sites, not colour swaps of one template.

---

## The fingerprint: six axes

One choice per axis, written as one line, for example:
`Hanging | Asymmetric spans | Hairline | Outlined | Margin-aligned | None`.
Two rules govern it: coherence (choices from the same world; a
justified newspaper body wants a typographic call to action, not an
oversized solid button) and anti-repetition (no more than three of six
axes shared with any of the last three logged entries; a None on Image
or Reveal that the brief or the material forces is not a shared choice).

**1. Heading placement.** Left-margin (marginalia beside the body; a
label beside a heading is an eyebrow, see rules/anti-slop.md S04) ·
Hanging (the heading floats above in air) · Centred display ·
Bottom-aligned (the heading anchors the base, content above) ·
Overlapping (over a photo or colour block) · Sticky or pinned ·
Numbered by structure (a real ordered list with a counter, or one
numeral at graphic scale) · Inline with the body (no break, the heading
emerges from the prose). Any placement is fair; what reads as a mistake
is a narrow auto-centred head over full-width left-flush content.

**2. Body composition.** Single column · Two-column asymmetric (wide
body, narrow margin for captions) · Multi-column justified with
hyphenation · Marginalia (sidenotes in the outer margin) · Three equal
columns (reference density) · Full-bleed with margin reset (65ch body,
pull quotes and images bleed) · Asymmetric spans (2-1-3 ratios on a
grid).

**3. Divider language.** Hairline rule (0.5 to 1px, inset or full-bleed) ·
Ornament (a fleuron, a dot, a mark) · Negative space (the gap is the
divider) · Bleed-colour block (a paper change is the edge) · Double
rule. Pick one language for the page and vary its weight and placement
by seam: the same rule at the same gap at every seam is the template.

**4. Button voice.** Solid (one filled primary) · Outlined · Unstyled
link (an underlined word) · Oversized solid · Typographic only (a word
in a weight, no box) · Form as call to action (the action is
fill-this-field).

**5. Image treatment.** Full-bleed · Tightly cropped to the grid ·
Inline with the text · Margin-aligned · None.

**6. Reveal pattern.** Fade-up stagger (once, orchestrated) ·
Horizontal sweep · Type-unmask (a clip-path opening over text) ·
Number-tick (counters, only on real figures) · Typewriter (a terminal
only, the caret inside a typed command) · None.

---

## SaaS section deck: deal it, do not sequence it

When the shape is Bento Grid, Stat-Led, Workbench, or Marquee Hero and
the prompt is a B2B SaaS page, build from this deck. Cards have roles,
not positions. The base of the deck is made of things the page can show
honestly without inventing anything; the top of the deck exists only
when the brief handed over the material.

### Base cards (always available)

| Card | Role | Composition |
|---|---|---|
| Spec sheet | What it is, in figures the product ships with: limits, formats, versions, regions | Table or Rows (patterns/section-compositions.md) |
| Worked example | The product doing one real job on the brief's material: a command and its output, a capture and its caption | Showcase or Split |
| Changelog | The last three or four entries with their real dates; the page proves it is alive | Rows |
| Comparison anatomy | The product beside the way the job is done today, row by row, no scores | Table |
| Pricing table | The actual price, two or three tiers; "Contact sales" on every tier says the brand does not trust the buyer | Pricing (patterns/section-recipes.md) |
| FAQ | Real objections answered like a person; "Yes, both providers work out of the box" beats "integrates with leading providers" | Conversational FAQ (shape 06) |
| CTA strip | The ask, once, one button | Band |
| Footer | The close, in the page's voice | patterns/section-compositions.md, The page |

### Material cards (exist only when the brief supplied the material)

| Card | Needs | Without it |
|---|---|---|
| Hero visual | A real capture | The product built in a slot, or a typographic hero; never a styled-div UI outside a slot |
| Logo row | The brief's own customer marks, with permission to show them | The card does not exist; no invented marks, no "Trusted by" line (rules/anti-slop.md S16) |
| Three features | Three named capabilities, each with a capture or figure to show | Fold them into the worked example or the spec sheet |
| Testimonials | Quotes the brief supplied verbatim, with the person's name, role, and company as given | The card does not exist; no plausible names, no paraphrase (rules/anti-slop.md S20) |

### Deal rules

Every deal deviates twice. (a) Drop at least one base card and name it
(the CTA strip is the usual cut; the footer never drops). (b) Either
promote a second base card into the hero's place (a spec sheet as the
hero object says "the numbers are the pitch"; a worked example as the
hero says "watch it work") or reorder one adjacent pair meaningfully
(pricing before the example says "the price is the pitch"). State both
moves in the Picks block, for example `deck: -cta +changelog` or
`deck: -faq, pricing before example`. A deal that keeps at least five
cards still reads complete; below five it is a landing strip, not a
landing page: re-add cards or switch shape.

Cards part by the three section-gap steps, mixed
(patterns/section-compositions.md), and each fills its section. The deck
is not a template to stamp out: the shape determines how each card
looks. A Bento Grid page interleaves the spec sheet and the example
inside the grid; a Stat-Led page sequences them top to bottom under the
figure; a Marquee Hero page lets the marquee carry the claim and the
example carry the proof.

For non-SaaS work (Editorial, Manifesto, Letter, Long Document,
Quote-Led) this deck does not apply. A bakery does not need a pricing
tier comparison.

---

## Domain to trio, when the prompt names no shape

Three shapes from different families (grid-led, document-led,
poster-led, product-led) that fit the domain, never three near-twins;
the one most distant from the last logged shape is the pick.

| Domain words | Trio |
|---|---|
| podcast, audio, music, listening | Photographic · Quote-Led · Letter |
| shop, store, product, merch, commerce | Catalogue · Photographic · Bento Grid |
| docs, CLI, SDK, API, library, open source | Workbench · Long Document · Component Playground |
| platform, infra, observability, B2B tool | Bento Grid · Workbench · Stat-Led |
| agency, studio, case studies, portfolio | Portfolio Grid · Split Studio · Index-First |
| personal one-pager, about-me, resume | Long Document · Letter · Index-First |
| restaurant, café, bar, food, menu | Photographic · Long Document · Catalogue |
| fashion, apparel, beauty, lookbook | Photographic (with real photographs) · Catalogue · Marquee Hero |
| fintech, banking, payments, trading | Stat-Led · Workbench · Long Document |
| manifesto, campaign, cause, advocacy | Manifesto · Quote-Led · Stat-Led |
| editorial, foundry, magazine, type | Specimen · Long Document · Type Specimen |
| product launch, SaaS marketing | Bento Grid · Workbench · Stat-Led |
| conference, event, speaker | Marquee Hero · Manifesto · Photographic |
| no signal at all | Bento Grid · Long Document · Manifesto |

Developer docs and developer marketing are different prompts (a
walkthrough wants Workbench; the landing wants Bento plus Stat-Led), as
are a one-pager and a case-study portfolio; the step the visitor takes
decides. A vague tone word ("modern", "clean") is read through the
genre and stated as an inference, never a second question.

---

## Page-shape checklist (before handover)

1. The plan file names one shape, one fingerprint line, and the last
   three shapes it was checked against.
2. No more than three of six fingerprint axes are shared with any of
   the last three logged entries.
3. On a SaaS page built from the deck: at least one base card dropped
   and named, and either one promotion into the hero or one meaningful
   reorder, both stated in the Picks block; at least five cards kept.
4. No material card exists without the material it needs; no invented
   logo, quote, or figure anywhere on the page.
5. The shape is named in the plan only. The shipped page carries no
   label saying which shape it is.
