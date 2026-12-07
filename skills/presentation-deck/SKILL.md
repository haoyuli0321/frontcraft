---
name: presentation-deck
description: Use when the user wants a presentation deck — a new deck from scratch, a conversion from a .pptx file, or an enhancement of an existing deck. Builds fixed 16:9 decks (1920x1080 stage scaled as a whole), with a density mode, a three-preview style discovery, and a deck-stage controller. Not for landing pages or dashboards — those use the landing-page and saas-dashboard skills.
---

# Presentation deck

Build a presentation as a fixed 16:9 stage, not as a responsive page.
Every rule in this skill is deck-scoped: nothing here overrides the
page rules in `rules/design-tokens.md` and `rules/anti-slop.md`, and
nothing here applies to a landing page or a dashboard. Where a deck
rule and a page rule disagree, the deck rule wins only inside the
stage, and the disagreement is recorded in the deck plan with its
reason (see "Boundaries" below).

Read first, in order:

1. `rules/design-tokens.md` and `rules/anti-slop.md` (normative).
2. `patterns/deck-stage.md` — the stage contract (scale formula,
   switching, print, reduced motion). The stage CSS and the
   controller in the example implement it; do not re-derive it.
3. This skill — exactly one scenario skill per build.

## 1. When to use, when not to

Use this skill for:

- A new deck from scratch (Phase 0 mode A).
- A `.pptx` conversion (Phase 0 mode B → Phase 4).
- Enhancing an existing HTML deck (Phase 0 mode C).

Do not use this skill for a landing page, a dashboard, a settings
screen, or any page the reader scrolls. A deck is paginated by
design: one idea per screen, navigation by key or tap, no scroll.
If the brief asks for a scrolling page with deck-like slides, it is
a landing page — use the landing-page skill and the L1–L8 layouts.

## 2. Fixed-stage rules (non-negotiable)

These invariants apply to every slide in every deck. They are the
whole point of the skill: a deck that reflows per device is a page,
not a deck.

- Every slide is authored inside a fixed 1920x1080 stage.
- The stage scales uniformly to fit the viewport:
  `factor = min(innerWidth / 1920, innerHeight / 1080)`, centred
  with `translate + scale`. It may letterbox or pillarbox; it must
  not re-layout content.
- Do not use responsive breakpoints to rearrange slide content for
  phones. Slides stay 16:9 on every screen, including phones.
- Use fixed internal slide measurements at the 1920x1080 design
  size. `clamp()` is allowed only for UI outside the stage (the
  controls overlay, a preview card) — never for slide content.
- Never negate a CSS function directly (`-clamp()`, `-min()`,
  `-max()` are silently discarded by the browser). Always write
  `calc(-1 * clamp(...))`.
- Slide switching uses `.active` / `.visible` controlling
  `visibility` + `opacity` + `pointer-events` (see
  patterns/deck-stage.md). Never use `display: none` / `display:
  block` for switching: a later layout class such as
  `.slide-content { display: flex; }` can override it and make
  every slide visible at once.
- Non-active slides stay mounted (hidden, not unmounted) so their
  state — video, iframe, form input — is preserved across
  navigation.
- Print: one slide per page (`break-after: page`), at the design
  size. See patterns/deck-stage.md §5.

### 2.1 Stage type scale (authored pixels, not page ramp)

Slide type is authored in stage pixels, because the stage scales as
a whole. The page type ramp in `rules/design-tokens.md` §2
(12–64 px, max 3 sizes per screen) does not apply inside the stage:
a 28 px body at stage size renders at 21 px on a 1440 px viewport
(factor 0.75) and at 5.6 px on a 390 px phone — the phone rendering
is the fixed-stage contract (letterboxed, not reflowed), not a
readability failure, and it is recorded as such in the deck plan.
What the ramp's intent becomes inside the stage is a floor and a
count:

| Role | Stage size | Weight | Use |
|---|---|---|---|
| Display | 96–112 px | 600–700 | Title slide headline, one per deck |
| Slide title | 56–64 px | 600 | One per slide |
| Section label | 20–24 px | 500 | Kicker, page chrome, captions |
| Body | 28 px | 400 | Bullets, table cells, paragraphs |
| Small | 20 px | 400 | Footnotes, sources, captions — the floor |

Rules:

- Body text is never below 28 px at stage size; nothing on a slide
  is below 20 px at stage size.
- At most 3 text sizes per slide (display + title + body, or title
  + body + small). Count per slide, not per deck.
- Weights follow the page rule: 400 body, 500 labels, 600 headings,
  700 only for the single display headline. 300, 800, and 900 are
  not used — a source preset that specifies 900 (Archivo Black) or
  800 (Syne, Manrope) is capped at 700 when adapted.
- Line length on a slide: a body line holds at most ~60 characters
  at stage size. A wider line means the slide is too dense — split
  it (see §3).

### 2.2 Colours inside the stage

Colour tokens are the same system (b) semantic pairs as a page
(`rules/design-tokens.md` §4.2); a deck does not invent token names.
A deck preset is an assignment to those tokens, exactly like a page
preset in `rules/aesthetic-presets.md`. Contrast is computed the
same way (§5): normal text ≥ 4.5:1, large text (≥ 24 px at stage
size, or the stage-scaled equivalent the viewer actually reads)
≥ 3:1, non-text ≥ 3:1. A deck accent that computes below 4.5:1
(for example the Swiss red `#ff3300` at 3.67:1 on white) is
large-display and rule only — never body or small text.

## 3. Content density modes

Ask the density question in Phase 1 and design around the answer.
Do not invent a middle mode: live-audience persuasion defaults to
speaker-led; async circulation or detailed review defaults to
reading-first.

| Density mode | Best for | Design behaviour |
|---|---|---|
| Speaker-led (low) | Public talks, keynote-style sharing, live explanation | One idea per slide, large type, strong hierarchy, generous negative space, 1–3 bullets max, more slides if needed |
| Reading-first (high) | Reports, handouts, async review, detailed internal docs | Self-contained slides, structured grids / tables / annotations, 4–8 bullets or 4–6 cards when readable, tighter but still intentional spacing |

Baseline limits still apply in both modes: no scrolling, no
overflow, no overlapping panels, no text below the §2.1 floor. If
content exceeds the selected density mode, split it into more
slides instead of shrinking it until it becomes cramped.

Count before adding, in both modes:

- Speaker-led: at most 3 bullets, at most 1 visual, at most 1
  number with its source per slide.
- Reading-first: at most 8 bullets or 6 cards per slide; a table
  holds at most 5 rows and 4 columns at stage size; every number
  carries its source in the same slide (a caption line, not a
  footnote on another slide).

## 4. Phase 0: Detect mode

Determine what the user wants:

- **Mode A: New presentation** — create from scratch. Go to
  Phase 1.
- **Mode B: PPT conversion** — convert a `.pptx` file. Go to
  Phase 4.
- **Mode C: Enhancement** — improve an existing HTML deck. Read it,
  understand it, enhance. Follow the Mode C rules below.

### Mode C: Modification rules

When enhancing an existing deck, fixed-stage fitting is the
biggest risk:

1. **Before adding content:** count existing elements, check
   against the §3 density limits for the deck's mode.
2. **Adding images:** fit them inside the 1920x1080 slide canvas.
   If the slide already holds the maximum content, split it into
   two slides.
3. **Adding text:** at most 4–6 bullets per slide. Beyond the
   limit, split into continuation slides.
4. **After any modification, verify:** the slide stage stays 16:9,
   no text overflows its card, no panels overlap, and screenshots
   look correct at 1280x720 plus one phone viewport.
5. **Reorganise proactively:** if modifications will cause
   overflow, split the content automatically and say so. Do not
   wait to be asked.

**When adding images to existing slides:** move the image to a new
slide or reduce other content first. Never add images without
checking whether existing content already fills the 1920x1080
stage.

## 5. Phase 1: Content discovery (new decks)

**Ask all questions together** so the user fills everything out at
once. If the environment provides a structured-question UI, use it;
otherwise ask in one concise message with clearly numbered choices:

**Question 1 — Purpose.** What is this presentation for? Options:
Pitch deck / Teaching–Tutorial / Conference talk / Internal
presentation.

**Question 2 — Length.** Approximately how many slides? Options:
Short 5–10 / Medium 10–20 / Long 20+.

**Question 3 — Content.** Do you have content ready? Options: All
content ready / Rough notes / Topic only.

**Question 4 — Density.** How dense should the deck feel? Options:

- "Speaker-led" — big ideas, fewer words, more visual breathing
  room.
- "Reading-first" — more self-contained detail for async reading.

Do not ask about inline editing during Phase 1. Editing is a
post-draft affordance: it is not part of the deck this skill
produces (see §11 — the localStorage inline editor is deliberately
not taken).

Remember the density choice. It affects slide count, type scale,
amount of text per slide, layout density, and whether to favour
cinematic presenter slides or self-contained reading slides.

If the user has content, ask them to share it.

### 5.1 Image evaluation (if images provided)

If the user selected "No images", skip to Phase 2.

If the user provides an image folder:

1. **Scan** — list all image files (`.png`, `.jpg`, `.svg`,
   `.webp`, etc.).
2. **Inspect each image** — what it shows; if image reading is
   unavailable, use filenames and metadata and ask the user to
   clarify only when needed.
3. **Evaluate** — for each: what it shows, USABLE or NOT USABLE
   (with reason), what concept it represents, dominant colours.
4. **Co-design the outline** — curated images inform slide
   structure alongside text. This is not "plan slides then add
   images" — design around both from the start (for example,
   3 screenshots → 3 feature slides, 1 logo → title and closing
   slides).
5. **Confirm the outline** with the same structured-question
   mechanism when available: "Does this slide outline and image
   selection look right?" Options: Looks good / Adjust images /
   Adjust outline.

**Logo in previews:** if a usable logo was identified, embed it
into each style preview in Phase 2 — the user sees their brand
styled three different ways.

### 5.2 Image pipeline

Process images before generating HTML. Never overwrite an
original; processed files carry a `_processed` suffix.

| Situation | Operation |
|---|---|
| Square logo on a rounded aesthetic | Circular crop |
| Image over 1 MB | Resize, longest side 1200 px (`resize_max`, max_dim=1200) |
| Wrong aspect ratio | Manual crop |

Placement:

- Use direct relative file paths, never base64 — decks are viewed
  locally: `<img src="assets/logo_round.png" alt="Logo"
  class="slide-image logo">`.
- `.slide-image`: `max-height: min(50vh, 400px)`; a logo:
  `max-height: min(30vh, 200px)`.
- Never repeat the same image on multiple slides, except a logo on
  the title and closing slides.
- Logo placement: centred on the title slide. Screenshots in
  two-column layouts with text. Full-bleed images as slide
  backgrounds with text overlay: sparingly, and only when the text
  still computes to ≥ 4.5:1 against the image's darkest area.

## 6. Phase 2: Style discovery

This is the "show, don't tell" phase. Most people cannot articulate
design preferences in words.

### 6.1 Generate 3 style previews directly

Based on purpose, audience, mood, and content density, generate 3
distinct single-slide HTML previews showing typography, colours,
animation, and overall aesthetic.

Do not ask the user whether they want options or a preset picker.
The default discovery experience is always visual comparison.

If the user already gave a vibe, use it. If they did not, infer the
likely mood from the occasion, audience, content, and stakes. Keep
the options diverse enough that the user can react visually instead
of needing to articulate taste up front.

If the user explicitly names a preset or bold template, honour that
as one option and generate the remaining preview slots around it.

**Preview mix rules:**

- Generate 3 previews by default: 1 safe preset from §6.2, at
  least 1 bold template from the §6.3 index, and 1 wildcard.
- The wildcard may be either a second bold template or a
  self-generated custom design. Choose whichever creates the
  strongest, most useful contrast for the user's occasion,
  audience, mood, and content.
- Do not force every expressive option to come from the template
  library. If the brief has a sharper, more specific design
  opportunity than the available templates, use the wildcard slot
  to design freely.
- For conservative or high-stakes decks, make the safe preset
  especially restrained; choose a calm, higher-formality bold
  template; make the wildcard either another restrained template
  or a custom design that feels authoritative rather than
  decorative.
- For expressive decks, keep the safe preset as a readable
  fallback; choose one strong bold template; make the wildcard
  adventurous, context-specific, and clearly different from both
  other previews.
- If bold template matches feel weak, use the wildcard as a custom
  design or fall back to another safe preset instead of forcing a
  template.

**Custom wildcard design rules:**

- Follow the same discipline as the rest of this repo: no generic
  template look, no default font/colour/layout choices, no
  purple-gradient-on-white cliché, no cookie-cutter dashboard or
  card look.
- Match the user's stated occasion, audience, mood, and content
  density. The custom design should feel authored for this deck,
  not merely stylish.
- Make a deliberate visual thesis: distinctive typography, a
  committed palette, a recognisable layout system, and one strong
  atmospheric or graphic device.
- Keep it feasible for a full deck. The preview must imply a design
  system that can expand into section, content, quote, comparison,
  and closing slides.
- Use the fixed 1920x1080 stage rules and pass the same preview
  authenticity checks as every other option.
- Never render workflow labels on the slide itself (see §6.4).

**Bold template selection rules:**

- Match user purpose and mood against the 7 metadata dimensions
  in §6.3: `mood`, `tone`, `best_for`, `avoid_for`, `formality`,
  `density`, `scheme`.
- Treat `best_for` examples as soft signals, not strict industry
  filters.
- Keep the three previews genuinely different from each other.
- After choosing bold template candidate(s), read only those
  candidates' `preview.md` files. Use `preview.md` only for
  title-slide previews. Do not read full `design.md` files until
  the user picks the final template.
- Do not read or copy `template.html` unless the selected final
  `design.md` is missing a critical implementation detail.

**Preview authenticity rules (non-negotiable):**

- Every style preview must look like a real first slide from the
  user's deck, not a diagnostic card.
- Never render internal workflow text on a slide: no `preview`,
  `generated from`, `preview.md`, `template`, `preset`, `style
  option`, `Option A/B/C`, file names, paths, or source-doc labels.
- Never render template names or slug names on the slide itself.
  Template and style names belong only in the message to the user.
- Never render user requirement notes as slide content, such as
  "sharp and provocative", "safe option", "bold option", "for
  internal sharing", or "audience: ...", unless the user explicitly
  wants that exact phrase to appear in the deck.
- If the slide needs chrome, use real deck chrome only: the deck
  title, section title, date, author, company, page number, or a
  genuine content phrase from the user's material.
- Before opening previews, inspect the visible text and revise if
  any internal metadata appears.

Save previews to `.frontend-slides/slide-previews/` (`style-a.html`,
`style-b.html`, `style-c.html`). Each is self-contained and compact,
showing one animated title slide. Open each preview for the user.

### 6.2 User picks

Ask: which style preview do you prefer? Options: Style A: [Name] /
Style B: [Name] / Style C: [Name] / Mix elements. If "Mix
elements", ask for specifics.

### 6.3 Safe presets (12)

Each preset carries fonts, colours, and signature elements. They
are the safe slot in Phase 2. Two of them are proposed as page
presets in `rules/aesthetic-presets.md` (coordinator-assigned
number); the rest stay deck-scoped.

| Preset | Display / body | Colours | Signature |
|---|---|---|---|
| Bold Signal | Archivo Black 900 (cap 700) / Space Grotesk | Dark `#1a1a1a`, card `#FF5722`, white text | Bold coloured card as focal point, large section numbers, breadcrumb nav |
| Electric Studio | Manrope 800 (cap 700) / Manrope | Black `#0a0a0a`, white, blue `#4361ee` | Two-panel vertical split, accent bar on panel edge |
| Creative Voltage | Syne 700/800 (cap 700) / Space Mono | Electric blue `#0066ff`, neon yellow `#d4ff00`, dark `#1a1a2e` | Electric blue + neon yellow contrast, halftone texture, neon badges |
| Dark Botanical | Cormorant / IBM Plex Sans | Near-black `#0f0f0f`, warm gold `#d4a574`, pink `#e8b4b8` | Centred content on dark, thin vertical accent lines, italic signature type — palette and type only, never the blurred overlapping gradient circles (S18) |
| Notebook Tabs | Bodoni Moda / DM Sans | Paper `#f8f6f1`, outer `#2d2d2d`, 5 tab colours | Cream paper card, 5-colour vertical tabs on the right edge, tab text `clamp(0.5rem, 1vh, 0.7rem)` |
| Pastel Geometry | Plus Jakarta Sans | Pastel blue `#c8d9e6`, card `#faf9f7` | Rounded card, vertical pills on the right edge, varying heights |
| Split Pastel | Outfit | Peach `#f5e6dc`, lavender `#e4dff0` | Two-colour vertical split, playful badge pills, grid overlay on the right panel |
| Vintage Editorial | Fraunces / Work Sans | Cream `#f5f3ee`, ink `#1a1a1a`, warm `#e8d4c0` | Centred content on cream, abstract geometric shapes, bold bordered CTA boxes |
| Neon Cyber | Clash Display / Satoshi | Deep navy `#0a0f1c`, cyan `#00ffcc`, magenta `#ff00aa` | Particle backgrounds, neon glow, grid patterns — palette and type only, never the particle background or neon glow (D6: at most 1 hero effect, 0 on data-dense screens) |
| Terminal Green | JetBrains Mono only | GitHub dark `#0d1117`, terminal green `#39d353` | Scan lines, blinking cursor, code syntax styling |
| Swiss Modern | Archivo 800 (cap 700) / Nunito | Pure white, pure black, red `#ff3300` | Visible grid, asymmetric layouts, geometric shapes |
| Paper & Ink | Cormorant Garamond / Source Serif 4 | Warm cream `#faf9f7`, charcoal `#1a1a1a`, crimson `#c41e3a` | Drop caps, pull quotes, elegant horizontal rules |

Screening notes (apply before any preset is used):

- Weights 800/900 in the source are capped at 700 (page rule
  §2.1). A preset that depends on 900 for its look is restated at
  700 with a size step instead.
- Dark Botanical's blurred overlapping gradient circles are not
  taken (S18). Neon Cyber's particle background and neon glow are
  not taken (D6). Take their palettes and type scales only.
- A preset's dark gradient background (Bold Signal) is restated as
  one solid dark surface plus one solid coloured card (S01).
- Moods that map to presets: impressed/confident → Bold Signal,
  Electric Studio, Dark Botanical; excited/energised → Creative
  Voltage, Neon Cyber, Split Pastel; calm/focused → Notebook Tabs,
  Paper & Ink, Swiss Modern; inspired/moved → Dark Botanical,
  Vintage Editorial, Pastel Geometry.

### 6.4 Bold template index (34 templates)

The bold templates are selected from a compact index, never by
bulk-reading design documents. The index schema is:

- One record per template: `slug`, `name`, `tagline`, `mood[]`,
  `tone[]`, `formality` (low / medium-low / medium / high),
  `density` (low / medium / high), `scheme` (light / dark /
  mixed), `best_for` (prose), `avoid_for` (prose), `preview_md`,
  `design_md`.
- Policy record: `fixed-stage`, canvas 1920x1080,
  `scale-stage-to-viewport`, mobile keeps 16:9 (letterbox or
  pillarbox, never reflow).

Progressive loading is mandatory:

1. Read the compact index only, and shortlist by the 7 metadata
   dimensions.
2. Read only the shortlisted candidates' `preview.md` files, for
   title-slide previews.
3. Read exactly one full `design.md` — the template the user picked
   — before generating the full deck. Never bulk-read the other
   33 `design.md` files. Do not copy demo slide content or mimic
   the source template literally; treat `design.md` as a design
   recipe (fonts, palette, decorative vocabulary, spacing rhythm,
   component grammar) and translate viewport-fluid values into
   1920x1080 stage coordinates.

Two index records, adapted to frontcraft idiom as worked examples
(palette, type roles, and signature moves only — not the full
design documents):

**Signal (adapted).** Deep navy canvas `#1C2644` with bone paper
`#F0ECE3` and a single muted-gold accent `#C8A870`; institutional,
high formality, high density, mixed scheme. Type: Source Serif 4
headlines with roman/italic mixing (italics in gold), DM Sans body,
IBM Plex Mono for timestamps, kickers, and chrome. Dual surfaces —
navy and cream — used interchangeably, never blended in one slide
except in split layouts. Gold marks rules, italic emphasis, and
numerals, and appears nowhere else. Hairline 1 px borders separate
every region; no card chrome, no rounded panels. Best for investor
decks, board presentations, consulting deliverables, legal and
policy briefs. Avoid where the deck should feel fast or playful.

**Vellum (adapted).** A single monochromatic field of deep
periwinkle `#2A3870` on every slide, with warm chartreuse-yellow
type `#E8D85C` floating centred on it; scholarly, high formality,
low density, dark scheme. Type: italic Cormorant Garamond for every
headline, DM Sans body, Courier Prime mono for chrome labels and
the pin-note attribution in the bottom-left corner. Dusty teal
`#3A7878` is the second accent, used only for the large quote-mark
glyph, the pin-note text, kickers, the rule, and list counter
markers. No light theme, no inversion, no second background colour.
Best for research synthesis, white papers, academic and policy
briefs, long-form editorial. Avoid where the deck needs visual heat
or pop.

## 7. Deck structures (15)

Pick the structure before writing slides. Each structure carries a
slide count and an emotion arc; the arc decides which slides get
the visual emphasis, not the copy.

| Structure | Slides | Goal | Audience |
|---|---|---|---|
| YC Seed Deck | 10–12 | Raise seed funding | VCs |
| Guy Kawasaki | 10 | Pitch in 20 min | Investors |
| Series A | 12–15 | Raise Series A | Growth VCs |
| Product Demo | 5–8 | Demonstrate value | Prospects |
| Sales Pitch | 7–10 | Close deal | Qualified leads |
| Nancy Duarte Sparkline | Varies | Transform perspective | Any |
| Problem-Solution-Benefit | 3–5 | Quick persuasion | Time-pressed |
| QBR | 10–15 | Update stakeholders | Leadership |
| Team All-Hands | 8–12 | Align team | Employees |
| Conference Talk | 15–25 | Thought leadership | Attendees |
| Workshop | 20–40 | Teach skills | Learners |
| Case Study | 8–12 | Prove value | Prospects |
| Competitive Analysis | 6–10 | Strategic decisions | Internal |
| Board Meeting | 15–20 | Update board | Directors |
| Webinar | 20–30 | Generate leads | Registrants |

Outlines (the three most-used; the rest follow the same shape —
one line per slide, one emotion per slide):

**YC Seed Deck (10).** 1 Title/Hook, 2 Problem, 3 Solution,
4 Traction, 5 Market, 6 Product, 7 Business Model, 8 Team,
9 Financials, 10 The Ask. Emotion arc: curiosity → frustration →
hope → confidence → trust → urgency.

**Sales Pitch (9).** 1 Personalised Hook, 2 Their Problem,
3 Cost of Inaction, 4 Your Solution, 5 Proof/Case Studies,
6 Differentiators, 7 Pricing/ROI, 8 Objection Handling,
9 CTA + Next Steps. Emotion arc: connection → frustration → fear →
hope → trust → confidence → urgency.

**Product Demo (6).** 1 Hook/Problem, 2 Solution Overview,
3 Live Demo/Screenshots, 4 Key Features, 5 Benefits/Pricing,
6 CTA. Emotion arc: curiosity → frustration → hope → confidence →
urgency.

**Duarte Sparkline.** Alternate "What Is" (current pain) and "What
Could Be" (better future): What Is → What Could Be → What Is →
What Could Be → New Bliss. Pattern breaks at the 1/3 and 2/3
positions create engagement peaks.

Matching: raising money → YC Seed, Series A, Guy Kawasaki; selling
a product → Sales Pitch, Product Demo; internal update → QBR,
All-Hands, Board Meeting; public speaking → Conference Talk,
Workshop; proving value → Case Study, Competitive Analysis; lead
generation → Webinar.

## 8. Slide layouts (25)

Layout is chosen per slide, from the slide's goal — never the same
layout twice in a row. The numbers below are stage measurements;
the page breakpoints in `rules/design-tokens.md` §6.3 do not apply
inside the stage (see §2 and patterns/deck-stage.md §6).

| Layout | Use | Notes |
|---|---|---|
| Title Slide | Opening / first impression | Centred, display type, one line of chrome |
| Problem Statement | Establish pain point | One claim, one supporting line |
| Solution Overview | Introduce solution | One claim, one figure or diagram |
| Feature Grid | Show capabilities (3–6 cards) | See screening note below |
| Metrics Dashboard | Display KPIs (3–4 metrics) | See screening note below |
| Comparison Table | Compare options | Table, at most 5 rows x 4 columns |
| Timeline Flow | Show progression | Horizontal steps, one line each |
| Team Grid | Introduce people | Name + role + one fact each, no stock faces |
| Quote Testimonial | Customer endorsement | One real quote only (S20: full name, role, company, date, link, one specific fact) |
| Two Column Split | Compare / contrast | `grid 1fr 1fr, gap 48px` |
| Big Number Hero | Single powerful metric | One number + its source + its period (S07) |
| Product Screenshot | Show product UI | Screenshot at readable stage size + caption |
| Pricing Cards | Present tiers | One tier emphasised statically, never by hover scale |
| CTA Closing | Drive action | One action, named (S19) |
| Section Divider | Mark a new part | Display word + section number |
| Agenda | Outline the deck | Numbered list, at most 8 items |
| Chart Slide | One trend | Line/area chart (design-tokens §9); bars only for categorical comparison, 0-based axis (S21) |
| Before / After | Transformation | Two panels, same frame, same scale |
| Diagram | Structure or flow | Labelled boxes and arrows, no doodle (S22) |
| Checklist | Criteria or readiness | Check marks as SVG, never emoji (S02) |
| FAQ | Anticipated questions | Question + one-paragraph answer each |
| Roadmap | Plans over time | Quarters as columns, one line per item |
| Risks | What could go wrong | Risk + mitigation pairs |
| Appendix | Supporting detail | Reading-first density, clearly marked |
| Thank You / Contact | Close | One line + one contact, no repeated CTA |

Key CSS numbers (stage px, from the layout reference):

- Two-column split: `grid-template-columns: 1fr 1fr; gap: 48px`.
- Three-column feature grid: `gap: 24px`.
- Four-column metrics: `gap: 16px`.
- Slide padding at stage size: 60–80 px (one value per deck,
  recorded in the plan). Title type at stage size: 96–112 px
  display, 56–64 px slide title; body 28 px.

Screening notes (apply before any layout is used):

- **Feature Grid (3–6 cards)** collides with S03/S15 when every
  slide is the same card grid. At most one feature-grid slide per
  deck, and its cards differ in at least 2 of content type, length,
  layout — the same test as S15.
- **Metrics Dashboard:** a gradient number (120 px+ gradient fill)
  collides with S17 — numbers are a solid token. A number that
  counts up on entry is a counter on a hard-coded literal unless
  the value comes from the deck's data (S07).
- **Pricing Cards:** the "popular" tier is emphasised statically
  (a rule, a label, a border) — never by hover scale (S13). The
  1.05 static scale in the source is not taken as a hover effect;
  as a static emphasis it is still a layout shift, so prefer the
  border/label form.
- **Client logo wall:** a greyed logo strip collides with S16.
  Show at most one named customer case with a verifiable link, or
  no logo slide at all.
- **CTA Closing:** an `animate-pulse` CTA collides with S13 (no
  looping animation without a reduced-motion branch, and no pulse
  as the only feedback). A closing CTA is a solid button; its
  emphasis is copy, not motion.

## 9. Copywriting formulas

Use one formula per slide, chosen from the slide's job. The formula
is a drafting aid, not slide copy: never render the formula name on
a slide.

| Formula | Use | Shape |
|---|---|---|
| PAS (Problem–Agitate–Solution) | Problem slides, pain points | Problem → Agitate → Solution. "[Pain]? Every [time frame], [consequence]. [Solution] fixes this." |
| AIDA (Attention–Interest–Desire–Action) | CTAs, closing slides | Attention → Interest → Desire → Action. "[Bold statement]. [Benefit detail]. [Proof]. [CTA]." |
| FAB (Features–Advantages–Benefits) | Feature slides, product showcases | Feature → Advantage → Benefit. "[Feature] lets you [advantage], so you can [benefit]." |
| Cost of Inaction | Agitation slides, urgency | Status Quo → Loss → Time Decay. "Without [solution], you are losing [amount] every [timeframe]." |
| Before–After–Bridge | Transformation slides, case studies | Before → After → Bridge. "[Pain before]. [Desired state after]. [Your solution] is the bridge." |

Formula → slide type:

| Slide type | Primary formula | Emotion |
|---|---|---|
| Title / Hook | AIDA, Hook | curiosity |
| Problem | PAS, Agitate | frustration |
| Cost / Risk | Cost of Inaction | fear |
| Solution | FAB, Before–After–Bridge | hope |
| Features | FAB | confidence |
| Traction | Proof Stack | trust |
| Social Proof | Testimonial | trust |
| Pricing | Value Stack | confidence |
| CTA | AIDA, Urgency | urgency |

Headline patterns: "Stop [bad thing]"; "Get [desired result] in
[timeframe]"; "The [adjective] way to [action]"; "Why [audience]
choose [product]"; "[Number] ways to [achieve goal]". Contrast
patterns: "[Old way] is dead. Meet [new way]."; "Don't [bad
action]. Instead, [good action]."; "From [pain] to [benefit]."
Social proof patterns name a real, verifiable source — a number
with no source is deleted (S07, S20).

## 10. Deck motion (deck-scoped)

Motion in a deck is entrance motion on slide change, not feedback
motion on a page. The deck budget below replaces the page feedback
budget (`rules/design-tokens.md` §7) inside the stage only, and
only for slide entrances. It never licenses slow feedback motion on
a landing page or a dashboard.

Feeling → effect mapping:

| Feeling | Effect |
|---|---|
| Dramatic / cinematic | Slow fade-in 1–1.5 s + large scale 0.9 → 1 + parallax |
| Techy / futuristic | Neon glow / glitch / grid reveal — restated: a grid reveal and a mono accent, never a particle system or a glow behind text (D6, S18) |
| Professional / corporate | Restrained, fast 200–300 ms |
| Calm / minimal | Very slow, light fade-in |
| Editorial / magazine | Staggered text reveals |

Entrance classes (all triggered by `.visible` on the active slide):

```css
/* Fade + slide up (most versatile) */
.reveal { opacity: 0; transform: translateY(30px);
  transition: opacity 0.6s var(--ease-out-expo),
              transform 0.6s var(--ease-out-expo); }
.visible .reveal { opacity: 1; transform: translateY(0); }
/* Scale in: 0.9 -> 1, 0.6s */
/* Slide from left: translateX(-50px) -> 0, 0.6s */
/* Blur in: blur(10px) -> 0, 0.8s */
```

Stagger delays: 0.1 / 0.2 / 0.3 / 0.4 s (one per child, at most 4
revealed children per slide; the sequence lands within 1.0 s of
the slide change).

Background devices (at most one per deck, never behind body text):

- Gradient mesh: layered radial gradients positioned at 20%/80%
  and 80%/20% — restated as flat colour fields with a 1 px grid or
  a hairline; a radial wash behind text is S01/S18.
- SVG noise texture (inline SVG grain).
- 50 px grid lines at 1 px, `rgba(255,255,255,0.03)` on dark or
  the equivalent border-token line on light.

3D tilt (optional, one element per deck at most):
`perspective: 1000px`, `rotateY(x * 10deg)` / `rotateX(-y * 10deg)`
on pointer move, returning to 0 on leave. Never on text the reader
must read while it moves.

Reduced motion (mandatory, same floor as the page rule):
`animation-duration: 0.01ms`, `transition-duration: 0.2s` under
`prefers-reduced-motion: reduce` (see patterns/deck-stage.md §5).
Under reduced motion every entrance settles to its final state
immediately; the tilt and the stagger do nothing.

## 11. Phase 3: Generate the deck

Generate the full deck using content from Phase 1 and style from
Phase 2. Before generating, read `patterns/deck-stage.md` and the
example (`examples/presentation-deck/`).

- Apply the density choice throughout (§3). If the needs are
  mixed, choose the closer of the two modes instead of inventing a
  middle one.
- Never let high density become visual clutter. If a high-density
  slide starts to overflow, split it or redesign it into a clearer
  structure.
- If the user picked a bold template, read that one template's full
  `design.md` before generating (see §6.4). Preserve its fonts,
  palette, decorative vocabulary, spacing rhythm, and component
  grammar. Generate as a fixed 1920x1080 stage scaled uniformly,
  regardless of whether the source used a stage component or
  viewport-fluid CSS. Translate viewport-fluid values into
  1920x1080 stage coordinates; do not keep them as live reflow
  rules. Do not copy demo slide content.
- If the user picked the custom wildcard, treat that preview's CSS
  and layout as the design recipe and expand the same visual system
  across the full deck. Do not switch to a preset or bold template
  after the user has chosen the custom direction.
- The deck ships as a Vite + React + TypeScript app (the example's
  scaffold), or as a single self-contained HTML file when the
  recipient cannot run a build. Either way the stage contract is
  identical: fixed 1920x1080, `.active` / `.visible` switching,
  keyboard navigation, `?slide=` persistence, print one slide per
  page.
- After generating, verify content overflow and panel overlap in
  rendered browser screenshots. `scrollHeight` checks alone are
  not enough — grid panels can visually cover each other. See §13.

### 11.1 Deliberately not taken

- **Inline editing with localStorage** (hover hotzone + `E` key +
  `contenteditable` + autosave) is not part of a frontcraft deck.
  It is a post-draft affordance of the source skill, not a deck
  requirement, and it adds an editor surface the self-check cannot
  gate (unsaved state, editable copy that bypasses the density
  caps). The hover show/hide lesson is still recorded here because
  it is a real bug pattern: never use a CSS `~` sibling selector
  for hover show/hide — `pointer-events: none` on the hidden
  element breaks the hover chain, so the control disappears before
  it can be clicked. The fix is JavaScript with a 400 ms grace
  timeout (clear the timeout on re-enter, hide 400 ms after
  leave). Apply the same fix to any hover-revealed control in a
  deck, for example the controls overlay.
- **The 34 full design documents** are not copied into this repo.
  Only the index schema (§6.4) and two adapted sketches are kept
  here. A model that needs a third template reads its `preview.md`
  at selection time, not from a vendored copy.
- **Vercel deploy and Playwright PDF-export scripts** are not
  part of this skill. Sharing is print-to-PDF from the browser
  (one slide per page, see patterns/deck-stage.md §5) or the
  project's own hosting. A deploy that needs an account, a login,
  or a paid tier is the user's own action, not the deck's.
- **The source's single-file zero-dependency HTML shape** is not
  the frontcraft default: frontcraft decks ship on the repo's Vite
  + React + TypeScript + Tailwind v4 stack (the example), so they
  get type-checking, the token file, and the self-check gate. A
  single-file export is a delivery option, not the authoring
  shape.

## 12. Phase 4: PPT conversion

When converting PowerPoint files:

1. **Extract content** — run the extractor
   (`scripts/extract-pptx.py <input.pptx> <output_dir>` in the
   source skill; install `python-pptx` if needed). It extracts
   titles, body text, images, and speaker notes into JSON.
2. **Confirm with the user** — present extracted slide titles,
   content summaries, and image counts. Do not pick a style before
   the user confirms the extraction is complete.
3. **Style selection** — proceed to Phase 2 for style discovery.
4. **Generate HTML** — convert to the chosen style, preserving all
   text, images (from `assets/`), slide order, and speaker notes
   (as the notes JSON the stage controller reads).

## 13. Phase 5: Delivery and verification

1. **Clean up** — delete `.frontend-slides/slide-previews/` if it
   exists.
2. **Summarise** — tell the user: file location, style name, slide
   count; navigation (arrow keys, Space, swipe/tap, `R` for the
   first slide, digits 1–9 to jump); how to customise (token
   values for colours, the font link for typography, the `.reveal`
   class for animations).
3. **Verify (deck-specific, in addition to the self-check):**
   - Count elements on every slide against the §3 caps for the
     deck's density mode. A slide over its cap is split, not
     shrunk.
   - Screenshot at 1280x720 plus one phone viewport after every
     modification (Mode C rule 4). Check: stage stays 16:9, no
     text overflows its card, no panels overlap, no text below
     the §2.1 floor at stage size.
   - Keyboard walk: arrows / Space / PageUp / PageDown move one
     slide; `R` returns to slide 0; digits jump; focus stays
     visible on the controls; `?slide=` survives a reload.
   - Print check: print-to-PDF yields one slide per page at the
     design size, no chrome.
   - Run `skills/self-check/SKILL.md` with the deck adaptations
     recorded in the deck's CHECKS.md: check 9 is read as
     "1280x720 + one phone viewport, stage 16:9 at both"; check 6
     records the §10 deck entrance budget (0.6 s entrances, 0.2 s
     reduced-motion transitions) as the deliberate deck exception;
     check 11 applies to chart slides only (a deck with no chart
     slide records N/A with the reason).

## 14. Boundaries (deck vs page)

| Page rule | Inside the stage | Outside the stage |
|---|---|---|
| Responsive breakpoints (§6.3: 640/768/1024/1280/1536) | Do not apply. The stage never reflows; only the scale factor changes. | Apply normally to the controls overlay and any page around the deck. |
| Type ramp (§2: 12–64 px, max 3 sizes) | Replaced by the §2.1 stage scale (20–112 px authored, max 3 sizes per slide). | Applies. |
| Motion budgets (§7: feedback ≤ 0.5 s, stagger total ≤ 0.5 s) | Replaced by the §10 deck budget (entrances 0.6–1.5 s by feeling, stagger delays 0.1–0.4 s, sequence ≤ 1.0 s). | Applies. |
| L1–L8 layouts (patterns/layouts.md) | Do not apply. Deck layouts come from §8. | Apply to any landing/dashboard page. |
| Anti-slop S01–S28 | Apply in full, with the §6.3 / §8 screening notes. | Apply in full. |
| Max 1 hero effect (D6) | The deck's one background device (§10) is the deck's hero effect. | Applies. |

A deck that needs a responsive page around it (a landing page that
embeds a deck, a docs page that links one) builds the page with the
page skill and the deck with this skill, as two artefacts. The stage
CSS never leaks into the page stylesheet: stage classes live in the
deck's own stylesheet (or the deck app's `index.css`), scoped under
`.deck-stage` / `.deck-viewport` / `.slide`.

## Sources

- Fixed stage, density modes, Phase 0–5 flow, 3-preview style
  discovery, 12 presets, 34-template index schema, animation
  mapping, PPT extraction, image pipeline, and the inline-editing
  hover lesson: adapted from the Frontend Slides skill (MIT,
  studied 2026-12-06 in a separate research directory, never merged
  into this repo). Rewritten in frontcraft's own system — tokens,
  anti-slop rules, self-check gate — not copied. Licence recorded
  per D11 in the decision entry for this skill.
- 15 deck structures, emotion arcs, Duarte Sparkline, 25 layouts,
  copywriting formulas, and the formula-to-slide mapping: adapted
  from the UI/UX Pro Max slides skill (MIT, studied 2026-12-06 in a
  separate research directory, never merged into this repo).
  Rewritten the same way. Licence recorded per D11 in the decision
  entry for this skill.
