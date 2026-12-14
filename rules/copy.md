# Copy — the copy system

Normative. Every rule in this file is a checkable assertion: a number, a
word list, a count, or a grep. A page passes this spec only when every
assertion below holds. Adjectives do not pass. Copy is the positive
complement to `rules/anti-slop.md`: S07 bans fabricated numbers, S14 bans
filler copy, S20 bans fabricated testimonials — this file says what the
words must do instead. Where this file and a scenario skill disagree on
wording, this file wins on copy and the skill wins on layout.

CJK exception: on a Chinese, Japanese, or Korean page, `rules/cjk.md`
governs the copy. Its character budgets replace C01's word count and
C06's word budgets, its verb list and banned labels replace C04's,
and its ban lists and stock constructions replace C08's for CJK text
(K10–K12). C02, C03, C05, C07, and C09–C14 apply unchanged. Read
`rules/cjk.md` before writing CJK copy; do not translate the English
lists.

Conventions used in this file:

- **Rule ID:** `C01`–`C13`. Cite the ID in review comments (for example,
  `C04: button is not verb + object`).
- **Detect:** a command that can be run, or a count with a numeric
  threshold. If the test passes, the pattern is present.
- **Why:** one concrete mechanism. No taste claims.
- **Replacement:** exact wording, values, or counts.
- **Bad vs Good:** real copy that could ship. `Bad` is the banned form.
  `Good` is the replacement. Good examples use only facts a brief could
  give; they are illustrations of the move, never lines to paste into a
  real page (paste a Good line into a page whose brief lacks its facts
  and the line becomes an invented specific, C09).
- **Counts:** a page fails copy-lint (C14) on a FAIL threshold. A WARN
  threshold means fix it, or keep it and say why in the review note.
- **Scope:** page copy (headings, body, buttons, captions) and interface
  copy (labels, errors, empty states, confirmations, status lines).
  Microcopy carries the voice too (C10, C11): a hand-tuned hero over a
  stock form error fails C09 (microcopy left unwritten).

Sources (adapted, rewritten in frontcraft's own system — tokens, counts,
self-check gate — not copied; licences recorded in DECISIONS.md D20):
Taste Skill copy system (`copy.md`, `copy-voice.md`, `copy-registers.md`,
`copy-moves.md`, `copy-tells.md`); Jakub `better-writing` skill
(`SKILL.md`, `patterns.md`); Hallmark craft (`craft.md` §6–§8, gate 19).
Deliberately not taken from the sources: the source's no-caption house
rule (frontcraft requires a caption on the hero figure, S22, and on
every figure that carries a specification); the source's section-opening
moves (those belong to the section-opening rule, S04, not to copy
discipline); the source's `[metric]` placeholder convention (missing
facts use the one marked-slot mechanism, C12.3).

## How to use this file

1. Before a sentence, write the fact sheet (C10 §10.3) from the brief.
   An empty field stays empty: its section shrinks or goes. Never fill
   it with an invented fact.
2. Pick one register (C10 §10.1) and write the voice card (C10 §10.2)
   on the plan, never on the page.
3. Draft against the five rules (C01–C05) and the budgets (C06–C07).
4. Lint with C14 before the self-check gate. Fix every FAIL. Fix each
   WARN, or keep it on purpose and say why in the review note.

---

## C01 — The h1 names the category, in 2 to 8 words

**Detect:** read the page's `h1`. Count words. Check it names the
category (what it is) and, for a brand nobody knows, the buyer or the
place.

```bash
# Extract the h1 text and count words (must be 2-8; must contain a category noun)
grep -rhoE '<h1[^>]*>[^<]*</h1>' src/ | sed -E 's/<[^>]+>//g' | awk '{print NF": "$0}'
```

**Why:** a heading that does not name the category forces the reader to
infer what the page sells from the sub-line, the image, or the buttons.
A riddle, a command, a mood, or a brand line over a plain sub-line all
fail the same way: the most prominent words on the page carry no
information about the product.

**Replacement:** the h1 is 2 to 8 words and names the category, plus the
buyer or the place when the brand is unknown: "Payroll app for
restaurant teams" (5 words), "Bakery on Mill Street, Leith" (5 words),
"Standing desk for small flats" (5 words). A place: what and where in
40 characters at most. A game: its name and genre ("Kelpmoor, a co-op
sailing game"), or its wordmark over an h1 naming the genre; the launch
date or status the brief gives is the hard fact. Never a riddle, a
command, a mood, or a brand line over a plain sub-line. One brand line
a page at most, never the h1: it is the page's one figure of speech or
pun, with a fact in the line under it (C07).

**Bad vs Good:**

```text
Bad — C01: riddle, no category
  "Every shift, sorted"

Good — C01: category first, then the buyer
  "Shift planning for restaurant teams"
```

```text
Bad — C01: command as the h1
  "Come climb"

Good — C01: category + place + hard fact in the line under it
  "Climbing gym in Leipzig-Plagwitz"
  "Day pass 14 euro, shoes included."
```

---

## C02 — The first screen holds one hard fact

**Detect:** read the hero at 1440 px. Find one number, place, price, or
date that comes from the brief. Count: 0 hard facts on the first screen
is a failure; 2 or more competing facts is a failure (pick one).

**Why:** the first screen is read in about 5 seconds. A screen with no
number, place, price, or date gives the reader nothing to hold on to,
so the hero is a mood statement, not a claim. Two hard facts compete
and neither lands.

**Replacement:** exactly 1 hard fact on the first screen: a number
("180 routes"), a place ("on Mill Street"), a price ("Day pass 14
euro"), or a date ("Roasted on Monday"). The fact sits in the h1, the
sub-line, or the hero figure's caption — once, worded the same way
everywhere it repeats (C13 §13.4, each fact once).

**Bad vs Good:**

```text
Bad — C02: no fact, only adjectives
  "The platform for modern teams. Ship faster, work smarter, go further."

Good — C02: one fact, in the sub-line
  "Deploys finish in under 60 seconds on the standard plan."
```

---

## C03 — Every heading has a noun that names a thing

**Detect:** read every `h1`–`h3`. Each must contain a noun naming the
product, a part of it, the place, a section noun (prices, rooms, menu,
opening hours, questions, getting here, visit), or a digit. Grep for
headings that are a bare command, a question (outside the FAQ), or a
colon heading.

```bash
# Headings that are questions outside an FAQ file, or carry a colon, are suspects — read each one
grep -rhoE '<h[123][^>]*>[^<]*\?[^<]*</h[123]>' src/
grep -rhoE '<h[123][^>]*>[^<:]*:[^<]*</h[123]>' src/
```

**Why:** a heading with no noun names nothing, so the reader cannot
tell sections apart by reading the headings alone. "Get started" as a
section heading could head any section on any page; "Rooms and prices"
can head only one.

**Replacement:** every heading names a thing. Forms that pass: a noun
phrase ("Rooms and prices", "Works with your tools"), "we do X for Y",
a verb with the thing it acts on ("Send invoices from the van"), a
short plain claim with its noun ("Pays staff on the same day"), a
figure from the brief ("212 routes, reset every Tuesday"). Never a bare
command ("Get started", "Come climb"), never a question (FAQ entries
may be questions), never a colon heading, never a line that only makes
sense after the page ("Continuity slips", "It reads everything you
decide"). A heading with a grey second half is two sentences: the first
ends with a full stop before the muted span ("Rooms and prices. <span
class=\"muted\">Breakfast included.</span>"), never two phrases that
run into one.

**Bad vs Good:**

```text
Bad — C03: bare command, no noun
  "Get started"

Good — C03: verb + the thing it acts on
  "Send invoices from the van"
```

```text
Bad — C03: heading that only makes sense after the page
  "Continuity slips"

Good — C03: the section's content, named
  "Rooms and prices"
```

---

## C04 — Buttons are a verb plus what the visitor gets, 1 to 5 words

**Detect:** list every button and link-button label on the page. Each
must start with a verb from the allowlist below and name its object,
in 1 to 5 words. Grep for the banned labels.

```bash
# Banned button labels — 0 matches required
grep -rniE '>(Learn more|Read more|Discover|Explore|More|Click here|OK!|Let.s go!|Yes|No)<\/' src/ --include='*.tsx'
# Every button label must start with an allowlisted verb (read the list and check each one)
grep -rhoE '<(button|a)[^>]*>[^<]{1,60}</(button|a)>' src/ --include='*.tsx' | head -40
```

**Why:** a button label is the action's name. "Learn more" names no
action and no object, so two "Learn more" buttons on one page are
indistinguishable — including to a screen-reader user navigating by the
page's link list. A verb plus an object ("Book a room", "Order a cake",
"Start a free trial") says what happens next and what the visitor gets.

**Replacement:** a button label is 1 to 5 words, starting with one of
these verbs: book, buy, order, pre-order, reserve, try, start, get,
download, compare, see, watch, read, find, join, subscribe, sign up,
contact, configure, add, send, email, request. That list is for page
actions — the offers a visitor chooses between. Interface actions
inside a product use the plain verb of the operation instead (C11):
save, delete, create, cancel, edit, remove, archive, discard, undo,
confirm. "Save draft", "Delete project", "Cancel" are correct labels;
forcing them through the page-action list produces "Get rid of
project", which is worse. A bare noun is allowed
only where the link opens that thing ("Pricing", "Rooms"). Never
"Learn more", "Read more", "Discover", "Explore", "More", or "Click
here". A bare "Learn more" is fixed by suffixing the destination
("Learn more about exports") — but a verb + object ("Read the export
guide") is preferred. An icon-only button's accessible name follows the
same rule: it names the action ("Delete project"), never the glyph
("Trash icon"). A button label starts with a verb naming the action:
"Send", "Save draft", "Delete project". Never "OK!" or "Let's go!".

**Bad vs Good:**

```tsx
// Bad — C04: no verb, no object
<button>Learn more</button>
<button>OK!</button>

// Good — C04: verb + object, 1-5 words
<button>Book a room</button>
<button>Start a free trial</button>
<button>Delete project</button>
```

```text
Bad — C04: link text that means nothing out of context
  "Click here to read the billing docs."

Good — C04: link text names its destination
  "Read the billing docs"
```

---

## C05 — Few actions, each with one wording

**Detect:** count distinct button labels per page, count occurrences of
the main action's label per screen, count actions in the hero.

```bash
# Distinct button labels per page — must be <= 10
grep -rhoE '<(button|a)[^>]*>[^<]{1,60}</(button|a)>' src/ --include='*.tsx' | sort -u | wc -l
# Occurrences of the main action label on one screen — must be <= 2
grep -rnoE 'Start free trial' src/ --include='*.tsx' | wc -l
```

**Why:** every distinct label is a distinct action the reader must
learn. Eleven labels mean eleven actions; the reader learns none. A
main action worded three ways ("Start free", "Try it free", "Get
started") reads as three different offers, so the reader cannot tell
whether they lead to the same place.

**Replacement:** at most 10 different button labels per page. At most 2
actions in the hero (1 on a place). The main action names the
transaction ("Book a room", "Order a cake", "Start a free trial"; on a
place the brief's order or booking, else "Get directions", never a side
event) and reads the same in the nav, the hero, the close, and the phone
bar — and nowhere else (content sections name their own next step or
end without a button; `rules/anti-slop.md` S19). One screen shows it at most twice: the nav's
button and the hero's on a desktop, the hero's on a phone. A third copy
on one screen is a FAIL. A low-pressure exit for browsers is allowed
where the register fits ("See the rooms first"). The close restates the
hero's promise with one fact from the brief, and the main action word
for word. A multi-step flow uses one vocabulary throughout: "Get
started" to enter, either "Continue" or "Next" to advance, "Done" to
finish — never both "Continue" and "Next" in one flow.

**Bad vs Good:**

```text
Bad — C05: the same action in three wordings, three screens
  Nav: "Get started" — Hero: "Try it free" — Close: "Start now"

Good — C05: one wording, everywhere
  Nav, hero, close: "Start a free trial"
```

---

## C06 — Word budgets (recommended values, not hard caps)

**Detect:** count words per screen at 1440 px (headings, lines, card
titles and bodies, buttons, labels — outside UI mocks, diagrams, and
code), and count total visible words per page. A screen is one viewport
height at 1440 px.

```bash
# Rough word count of the page's rendered copy (strip tags, count words)
# Run against the built page's text, not the source: paste the visible copy into a counter.
# Per-screen counts are read from the 1440 px screenshots, one viewport at a time.
```

**Why:** words per screen is the density the reader feels. A screen at
117 words read as wordy in testing against an 80-word screen of the
same page; a page over 900 visible words stops being a page and becomes
a document the reader will not finish. Budgets are recommended values:
over budget is a WARN to justify in the review note, not a gate FAIL.
The FAILs in this file are the invented, the unsourced, and the
over-budget devices (C07, C14) — not the word count itself.

**Replacement:** recommended budgets, per screen at 1440 px:

| Page kind | Words per screen | Notes |
|---|---|---|
| Product | 47 | headings, lines, card titles and bodies, buttons, labels |
| Place | 44 | the fact with today's hours, 80 characters at most, in the sub-line |
| Service | 34 | the mechanism in verb-led steps carries the rest |
| Tech (software, gaming, hardware) | 60–80 | counted outside UI mocks, diagrams, and code |

Per-element budgets:

| Element | Budget |
|---|---|
| Hero sub-line (software, product, service) | 15–30 words, one line to two sentences: how it works and the main benefit |
| Hero sub-line (place) | the fact, 80 characters at most, with today's hours |
| Subhead (Hallmark) | what it is, for whom, and the one difference, in 12 words or fewer |
| Section heading | 1–6 words, at most two lines |
| Under a heading | one line to two sentences, 10–40 words |
| Card body | 1–2 sentences, 25 words at most, in the buyer's words with one concrete detail |
| Paragraph | 2 short sentences; no paragraph over 5 lines at 1440 px |
| List | 4 items of a 3-word label and a 10-word line (5 items for steps that cannot merge; past that, a table) |
| Table | 5 rows (a set the brief gave keeps its true count) |
| Whole page | 450 visible words recommended; 900 visible words is the outer recommended ceiling — 451–900 is WARN (justify in the review note), over 900 is a rewrite signal |

Cut in this order when a tech screen runs over 80 words: a second
sentence under a heading; card bodies to one sentence of 12–18 words;
a fourth card; a list a fragment already shows. The UI says the rest.
Long copy goes to sub-pages. Numbers sit in sentences with their unit
("4.5 hours a week"), uneven where real (212, 38%). A real claim from
the brief that needs a source gets a numbered footnote near the footer
(13 px and up). Pictures stand beside short copy, never in place of
it, and words never stand where a photograph fits. Every word is live
text.

**Bad vs Good:**

```text
Bad — C06: hero sub-line at 48 words, three claims, no mechanism
  "Our platform helps modern teams ship faster with powerful tools,
  seamless workflows, and best-in-class collaboration for everyone."

Good — C06: sub-line at 19 words, mechanism + benefit
  "Forward the invoice. The app reads the total and the due date.
  It pays on the day you choose."
```

---

## C07 — Device budget, per page

**Detect:** count each device across the whole page. A device is a
repeatable move, not a word: count occurrences, not pages.

**Why:** none of these devices is banned; each works once. The problem
is using them by default: the same device in every section is the
signature of copy written to a template. Professional copy uses each
device once, where it lands hardest, and leaves the rest of the page
plain.

**Replacement:** budgets per page. Over budget is WARN. At or above the
FAIL count is FAIL (a tic). FAIL count = 2 × budget + 1, counting from
the budget in the table (virtue words use the effective budget of 2,
see the row note).

| Device | Budget | WARN at | FAIL at | Note |
|---|---|---|---|---|
| Heading in two fragments ("X. Y.") | 1 | 2 | 3 | spend it where it lands hardest |
| Number-pair heading ("Four X, one Y") | 0–1 | 2 | 3 | the most repeated habit; 0 is the safer default |
| Contrast frames ("X, not Y", "isn't", "rather than", "instead of", "without the") | 2 in all | 3–4 | 5 | count all five forms together; banning one form moves the writer to the next |
| Negation run ("No X. No Y.") | 1 | 2 | 3 | only when each item is a refusal a buyer can check |
| Virtue words about ourselves | 0 (lint allows 2) | 3–4 | 5 | literal uses ("a quiet room", "calm water", "genuine parts") are not counted; the effective budget is 2 |
| Dry closing line on a paragraph | 2, never in a row | 3–4 | 5 | most paragraphs end on information |
| Pun on the name or its metaphor | 1, never the h1 | 2 | 3 | it is the page's one brand line (C01) |
| Sign-off line in the footer | 0 | 1 | 2 | the footer holds facts (C13) |
| Strip of figures | facts from the brief only | any invented figure | — | an invented figure is a FAIL under S07, not a WARN |
| Lists of three | when there are three things | — | — | never in consecutive sentences |
| Step numbers on cards | only where the order is the content | — | — | none on features that read in any order |
| Eyebrow labels | 1 | 2 | 3 | a heading that names the thing needs none; S04 caps ALL-CAPS labels at 1 per page, hero only, and that cap is hard — this budget counts eyebrow-style labels in any case |
| Testimonials | the brief's only | — | — | any invented testimonial is a FAIL under S20 |
| Response-time promise | 1, from the brief | 2 | 3 | the same words wherever it repeats |
| "Since [year]" | 1, from the brief | 2 | 3 | — |

**Bad vs Good:**

```text
Bad — C07: three contrast frames and two dry closers on one page
  "Freshness isn't a slogan here." / "Built for speed, rather than
  for show." / "No forms, no waiting, no fuss." / "They hold spoons now."

Good — C07: one contrast frame, spent where it lands hardest; the rest is plain
  "Sourdough at four, gone by ten."
```

---

## C08 — First-generation tells: ban words, stock lines, residue

**Detect:** grep the page copy (source and rendered text) for each list
below. One match is a FAIL, unless the exception beside the word
applies. Literal uses stay: a climbing harness, bespoke tailoring, a
seamless knit, an elevated terrace, a game's realm. A client's own name
stays where the logo, the title before its ":", or the site name writes
it (one WARN, kept when the brief gives the name).

```bash
# Ban words — 0 matches required (word-boundary grep; check each match for the literal-use exception)
grep -rniE '\b(delve|tapestry|testament to|realm|embark|beacon|multifaceted|paradigm|myriad|plethora|meticulous|intricate|interplay|garner|boasts|elevate|unlock|unleash|empower|harness|supercharge|turbocharge|seamless|effortless|cutting-edge|revolutionary|transformative|holistic|next-level|next-generation|world-class|best-in-class|game-changer|game-changing|state-of-the-art|bespoke|synergy|leverage|reimagine|powerful|robust|nestled|unparalleled|unrivalled|industry-leading|mission-critical|future-proof)\b' src/ --include='*.tsx'
# Stock lines — 0 matches required
grep -rniE "(in today.s fast-paced world|unlock the power of|the future of .* is here|say goodbye to|whether you.re .* or|join thousands of|trusted by teams worldwide|imagine a world where|ready to transform your|look no further|one-stop shop|made simple|at your fingertips|in just a few clicks|it.s not just a|not only .* but also|here.s the thing|let that sink in)" src/ --include='*.tsx'
```

**Why:** each ban word stands in for a fact: "seamless" for the setup
steps, "robust" for the failure case, "powerful" for the figure. Each
stock line fits any business, so it says nothing about this one. A page
with three ban words reads as written to a template before the first
sentence is finished.

**Replacement:** 47 ban words and phrases (44 from the first-generation
list, plus 3 from the Hallmark gate: industry-leading, mission-critical,
future-proof):

delve, tapestry, testament to, realm, embark, beacon, multifaceted,
paradigm, myriad, plethora, meticulous, intricate, interplay, garner,
boasts (for "has"), elevate, unlock, unleash, empower, harness,
supercharge, turbocharge, seamless, effortless, cutting-edge,
revolutionary, transformative, holistic, next-level, next-generation,
world-class, best-in-class, game-changer, game-changing,
state-of-the-art, bespoke, synergy, leverage, reimagine, powerful,
robust, nestled, unparalleled, unrivalled, industry-leading,
mission-critical, future-proof.

18 stock lines, all banned:

"In today's fast-paced world", "Unlock the power of", "The future of X
is here", "Say goodbye to", "Whether you're A or B", "Join thousands
of", "Trusted by teams worldwide", "Imagine a world where", "Ready to
transform your X?", "Look no further", "one-stop shop", "X made
simple", "at your fingertips", "in just a few clicks", "It's not just
a X, it's a Y", "Not only X but also Y", "Here's the thing", "Let that
sink in".

Residue (banned, 0 matches): chatbot lines ("Certainly!", "I hope this
helps"), a bracketed name ("[Company Name]"), Latin filler copy, a
template token (`{{tokens}}`), markdown asterisks or `##` on the
rendered page, a `[NEED]` left in. The strongest single tell is a
conversation or a template pasted into the page.

Shapes (banned): the -ing rider tacked onto a fact (", ensuring a
smooth start"); the question answered at once ("The result? Three
hours back.") and the colon reveal ("One thing changed: X"); "serves
as", "stands as", "plays a key role" where "is" or "has" would do.

Punctuation (banned in shipped page copy): em dashes and en dashes
everywhere (use a comma, a colon, a full stop, or parentheses instead);
exclamation marks in body copy; emoji as bullets; an arrow after each
link's words, whatever the link. Dead metaphors (banned): landscape,
ecosystem, journey (unless it is travel), "in the X space", hub, "the
world of", "where X meets Y", "in the heart of". Name the street or the
thing.

Also banned in shipped page copy: a colon title ("Focus: the app
for"), "Click here", "Enter your email below", a version string in
marketing copy, "quietly trusted by", filler openers ("Built for the
modern team", "In today's landscape"), a stock second action beside the
primary ("Learn more", "Get started", "Book a demo"), a stock footer
line ("All rights reserved" — WARN, not FAIL). Placeholder names (Jane
Doe) and startup-cliché names (Acme, Nexus) are banned as invented
stand-ins; person names come only from the brief (C09).

**Bad vs Good:**

```text
Bad — C08: three ban words, one stock line, no fact
  "Unlock the power of our seamless, world-class platform.
  Say goodbye to slow deploys."

Good — C08: the fact the ban words stood in for
  "Deploys finish in under 60 seconds on the standard plan.
  Source: deploy log, November 2025."
```

---

## C09 — Second-generation tells: the devices that look like good copy

**Detect:** count each device per C07. Grep the cast and company names.
Read the page for the uncountable tells (house voice, invented
specifics, perfect evenness, microcopy left unwritten, process talk,
stale year).

```bash
# Default cast — 0 matches required (person names come only from the brief)
grep -rniE '\b(Priya|Okafor|Marcus|Dana|Aisha|Lena M\.|Tomas|Nora|Maya|Mara|Theo|Isla|Ines|Jess|Sarah J\.|Elara)\b' src/ --include='*.tsx'
# Default company names — 0 matches required (a coined brand is none of these)
grep -rniE '\b(Fieldnote|Kestrel|Halcyon|Brightloop|Acme|Northwind|Lumen|Nimbus|Apex|Zenith|Vertex)\b' src/ --include='*.tsx'
# Process talk — 0 matches required
grep -rniE '(this section shows|below, you.ll find|here are [0-9]+ reasons|we.ve added)' src/ --include='*.tsx'
# Stale year in the copyright line — the year must be the current year
grep -rniE '© ?20[12][0-9]' src/ --include='*.tsx'
```

**Why:** these look like good copy, which is why they survive review.
The cause underneath is missing input: with no facts, a writer fills
a template with plausible inventions. The fix is facts and decisions,
never synonyms — a word swapped for its synonym is the next tell.

**Replacement:** each tell and its fix:

| Tell | Fix |
|---|---|
| The house voice (warm, wry, modest, a little literary, for every client) | a register from C10, chosen per client |
| Invented specifics ("6:12 a.m., from the window of Room 9", "Batch No. 047", "38% fewer re-runs") | the brief's details only; without them, a plainer line |
| The strip of figures (3–4 figures over one-word labels under the hero or the story) | each number in the sentence it proves; a strip only of plain facts the brief gives (a price, the hours, a count) |
| Two-fragment headings | the other heading shapes: a name with a claim under it, a verb and the thing, a plain sentence (C03) |
| Number-pair headings | say what the section holds |
| Contrast frames and substitutes | state the positive fact alone; a buyer's question in the FAQ is not the device |
| Negation runs | keep one only when each item is a refusal the buyer can check |
| Virtue words (honest, calm, quiet, actually, genuinely, truly, simply, thoughtful, carefully, intentional, steady, dependable) | show it with an admission or a fact; a page never calls itself honest |
| The dry closer ("They hold spoons now.") | end on information; the humour moves to the microcopy |
| The footer sign-off ("Made in Rotterdam, fired at 1,260 degrees.") | the legal row of C13, nothing else |
| The name's metaphor run into the ground (a brand called Kiln that "fires" every section) | once, or never |
| The origin template ("In [year], [two first names] found [an old hardware store] and kept [one original detail].") | the brief's real story; with none, no story section |
| Polished testimonials (always three, each a small story with a number and a punchline) | none unless the brief gives them, word for word (S20) |
| The default cast (17 names) and default companies (11 names) | person names only from the brief; a mock's names fit its town and generation; a coined brand is none of the 11 |
| The section template (eyebrow, claim heading, short lede, 3–4 cards, every section; "Kind words" over the quotes; step numbers on parallel features; "Most popular" on the middle plan) | shape from the reader's questions (C10 §10.4) |
| Response-time promises ("Within two working days") | one, from the brief, worded the same wherever it repeats |
| "Since [year]" | once, where it matters, from the brief |
| Proof figures ("3x faster", "10,000+ teams", "98% satisfied") | only figures the brief gives, with their unit, in a sentence (S07) |
| Perfect evenness (every card the same length, every paragraph the same arc) | spend words where the brief knows most; one section may run long, one may be two lines |
| Microcopy left unwritten | write errors, empty states, and confirmations in the register (C11) |
| Process talk ("This section shows", "Below, you'll find", "Here are 3 reasons", "We've added") | the page never talks about itself or about how it was built |
| The stale year | the copyright line carries the current year |

Default cast (17 names, all banned as invented attributions): Priya
(Raman, Shah, Nair), Daniel or Amara Okafor, Marcus, Dana, Aisha, Lena
M., Tomas, Nora, Maya, Mara and Theo, Isla, Ines, Jess, Sarah J.,
Elara. Default companies (11 names, all banned as coined brands):
Fieldnote, Kestrel, Halcyon, Brightloop, Acme, Northwind, Lumen,
Nimbus, Apex, Zenith, Vertex.

Over-correction — what the rules themselves produce, and the counter:

| Rule applied | Habit it breeds | Counter |
|---|---|---|
| No em dashes | comma splices, full stops only | colons, brackets, semicolons where natural |
| No "not X but Y" | "rather than", "instead of", "without the" | count them together; state the positive |
| No hype words | calm vocabulary: quietly, steady, honest, practical | a fact in place of any adjective |
| Avoid threes | everything in pairs | list as many items as there are |
| Be specific | invented numbers and anecdotes | the fact sheet, or a plainer line |
| Short, punchy sentences | a drumbeat of fragments | one sentence a section may run long |
| End strong | a moral or a quip on every paragraph | end on information |
| Add personality | a joke in every section | a humour budget, spent in the microcopy |
| Vary section length | one huge and one tiny section on every page | length follows the material |
| One rule pack on every page | a new uniform house style | the sameness check across pages (C14) |

Not tells (leave them alone): perfect grammar; plain "is" and "has";
"In order to"; a transition word on its own; title case when it is the
client's house style; one "no card needed" when it is true; a narrow
superlative the brief can prove; a refrain repeated on purpose; a list
of three when there are three things; copy the client wrote themselves
(when the lint flags a word of it, the gate takes a waiver for that one
hit with the brief as the reason); selling on a sales page —
persuasion is the genre, and the test is whether it stands on facts.

**Bad vs Good:**

```text
Bad — C09: invented specific + strip of figures + polished quote
  "Batch No. 047, pulled at 6:12 a.m. — 38% fewer re-runs.
   10,000+ teams. 98% satisfied. 'Game changer!' — Sarah J., CEO"

Good — C09: the brief's numbers, in sentences, no strip, no quote
  "Roast 04, roasted 2026-12-01, 12 kg batch."
```

---

## C10 — Voice: registers, voice card, fact sheet

### 10.1 Twelve registers (plus the default to avoid)

**Detect:** read the voice card on the plan (C10 §10.2). It names one
register by number. A page with no voice card, or a card naming the
default, fails this section.

**Why:** one voice for every client is the meta tell: a CI tool and a
yoga studio sound alike. A register is chosen by the buyer, the price,
and the client's real character — never by habit.

**Replacement:** pick one register per client; borrow a single move from
a second at most. The register never bends C01–C05: the h1 still names
the category, every heading still has its noun, every button is still a
verb and an object. Voice lives in which facts are picked, the sentence
shapes, the admission, and the microcopy.

| # | Register | Sounds like | Fits | Fails when |
|---|---|---|---|---|
| 0 | The default (avoid) | Warm, wry, modest, a little literary, mildly against big companies; paragraphs end on a deadpan twist; sincerity from honest, calm, quiet, actually; a strip of figures, three polished quotes, a pun in the footer | only when the client asks for it, and then within the device budget (C07) | used by habit — it is what every model writes now |
| 1 | Facts only | "Kessler Partners advises family firms on succession. Founded 1994, nine partners, offices in Basel and Freiburg." | strong track record, professional services, B2B infrastructure, clubs, consultants | the facts are weak — then it reads as an empty CV |
| 2 | Technical-dry, with proof | "Every pull request gets its own database, seeded from last night's backup. Branch in 4 seconds; delete it on merge." | developer tools, infrastructure, APIs, technical software | a spec dump with no pain named, or abstractions ("power and alignment") |
| 3 | Founder's letter | "We ran a print shop for eleven years and lost a day a week to quotes. So we built the quoting tool we wanted, and now 300 shops use it." | products with a stance, small software companies, anything founder-led and against the way things are done | the stance is put on, or the founder has no real argument |
| 4 | Self-aware-playful | "Hot sauce from one farm in Kent. Medium is hot. Hot is a mistake you make once." | drinks, snacks, small consumer goods, small studios, playful apps | jokes are random, aimed at the customer, or put on a serious purchase (money, health) |
| 5 | Literary-formal | "A balm for hands worn by cold water and rope. Citrus, cedar, a little smoke. 75 ml, 34 euro." | skincare, fragrance, design objects, high-end retail | ornate without being exact ("a luxurious ritual of the senses") |
| 6 | Proper nouns and restraint | "The old customs house above the harbour, built 1871. Eight rooms face the strait; the ferry to the island leaves below the terrace at 7:40." | luxury hotels, heritage houses, architecture practices, galleries | no real place or history in the brief to name |
| 7 | Sensory facts, second person, present tense | "You order at the counter beside the roaster. The cardamom buns come out at 8:00 and again at 11:00." | cafes, food, bars, fitness, yoga, spas, anything consumed with the body | every section turns sensory; prices and booking stay plain |
| 8 | Historical scene | "In 1958 the tram stopped outside, and the bakery opened at five for the drivers. It still does." | restaurants, family firms, anything with a real lineage in the brief | the history is invented or generic ("rooted in tradition") |
| 9 | Plain-spoken activist | "Every jacket we sell, we take back. In 2025 that was 3,140 jackets, and 2,200 went back on sale." | mission-led consumer brands, non-profits, firms with real impact figures in the brief | the mission is a paragraph of abstract nouns |
| 10 | Refusal and narrowness | "We repair bicycles. Not e-bikes, not scooters. Bicycles, in two days, at the bench you can see from the street." | makers, small batches, specialists, single-product companies | the refusal is invented to sound focused (it spends the page's negation run) |
| 11 | Product as hero | "The X2 runs 140 minutes on a charge and climbs a 2 cm sill. It maps the flat on the first run." | hardware, physical products, apps with one strong feature | a play on words has no fact under it |
| 12 | Hurried-conversational | "Packaging for small food brands, by three people in one studio in Bristol (the one who answers the phone also draws the box)." | small studios, freelancers, portfolios, direct-to-consumer brands with a founder | chummy ("We get it.") or jokes replacing the information |

Matching voice to the trade (starting points only — the brief
overrides the table): cafe/roastery/bakery → 7, 8, 4; developer tool →
2, 3; software for small businesses → 3, 11; product with one strong
feature → 11, 2; agency/studio → 1, 12, 4; portfolio → 12, 1; luxury
hotel → 6; guesthouse → 12, 7, 6; fitness/yoga → 7, 10; architecture
→ 6, 1; course/teaching → 3, 7; skincare/beauty → 5, 10; finance → 1,
3; hardware/appliances → 11, 2; game → the game's own world and tone,
12 for the studio; drinks/snacks → 4, 9; repair shop/trade → 10, 1;
wedding/events/photography → 7, 12.

### 10.2 The voice card

**Detect:** the plan carries the card below, filled in. A card that
names register 0 without the client asking for it fails.

```text
Voice: technical-dry (register 2)
Pairs: exact, not cold; sure, not loud; dry only in the empty state
Person: "you" for what the buyer gets, "we" for the work; the product is the subject in feature lines
Sentences: mostly 8 to 16 words; one long one a section, where it explains
Humour: none in the hero, the prices or the FAQ
House words: the brief's own nouns (shifts, rota, cover), the same word every time
Never: virtue words about ourselves, a pun on the name, a strip of claims
```

**Replacement:** copy the client's own voice first — a writing sample,
an old site, or the brief's wording overrides the register menu (never
C01–C05 or the integrity rules). Test the register on nine other trades:
picture this voice on nine businesses in nine other trades; if it suits
any of them, push it further toward this client. Voice holds, tone
moves: the hero and the story carry the most voice; prices, the FAQ,
booking, and forms go plain (readers there are anxious); errors and
confirmations are short and kind. When the brief does not settle the
register, take the one least like the last page this session wrote.

### 10.3 The fact sheet, from the brief (11 fields)

**Detect:** the plan carries one line per field below, word for word
from the brief where possible. An empty field is marked empty — never
filled with an invention.

| Field | What it holds | Where it goes |
|---|---|---|
| What it is | One plain sentence, no adjective | the h1 and the sub-line |
| For whom, and not for whom | The best-fit buyer; who should look elsewhere | the h1 or sub-line, one line in the FAQ |
| What they do today instead | A spreadsheet, the big rival, the bakery across town, nothing | the pain line, the comparison |
| The true difference | What is true here and not elsewhere, with its proof | the claims worth a heading |
| Customer words | Phrases from reviews, emails, the brief's own quotes | the pain line, headings |
| Numbers | Each with where it came from | sentences, the facts strip |
| People | Names and roles the brief gives | the about block, a quote |
| Odd true details | History, an object, a ritual, a house word, the awkward bit | the texture that would otherwise be invented |
| A limit | What it does not do, who it is wrong for, what is closed | one admission a page |
| An enemy | A habit or a category ("re-typing invoices"), never the reader | the pain line, one section |
| The offer | Price, trial, booking terms, the one action | buttons, the close |

**Replacement:** nothing is invented beyond what C13 allows (a coined
name; on a place, plausible hours and prices). An empty field stays
empty: its section shrinks or goes, and the review note lists what the
client must supply. Never a bracketed gap or a "coming soon" on the
page. A limit and an enemy come from the brief or from plain facts of
the trade ("closed Mondays", "Mac only", "no lift; rooms on three
floors" when the brief says so). An invented flaw is still an
invention. Drafting rules: facts where adjectives want to go ("Fast"
is followed within the sentence by the figure or the mechanism;
adjectives that stay are physical or measurable: wood-fired, 58 mm,
ground-floor); proper nouns over categories (the tools by name, the
street, the river, the bus line); the mechanism in verb-led steps; the
pain in the customer's words, before the product, when the brief gives
them; one admission a page, said plainly, from the brief; proof beside
its claim, from named outsiders the brief gives (no proof: a strip of
plain facts from the brief, or nothing); numbers in sentences, with
their unit, uneven where real; a true risk reversal beside the button
("Free for 14 days, no card"), only when the brief gives it; repeat
the product's name rather than cycling through "the platform, the
tool, the solution"; sentence length follows meaning (a short sentence
lands a point; a long one carries an explanation).

### 10.4 Shape from the reader's questions

**Detect:** read the section list. Each section answers one of the
reader's questions in order: what is this, is it for me, why believe
you, how does it work, what does it cost, what if it goes wrong, what
do I do now. A section with no true material from the fact sheet is
deleted.

**Replacement:** a section exists only if the brief has true material
for it. Five full sections beat eight padded ones. Counts follow the
content: four real features are four cards, one quote is one quote, two
plans are two plans. Zero testimonials is a normal page. Find the
organising idea when the brief has one: the menu as the page, a
timetable, a founder's letter, one object carried through every
section. Let it break the template once. Not the skeleton: eyebrow,
claim heading, two-line lede, three cards, figures, in every section.
Vary what goes in the sections: a list, a table, a short letter, one
longer paragraph (five lines at most, C06), a heading with one line
under it. How much the reader already knows sets the start: they do
not know they have the problem → open the sub-line on a moment they
recognise; they know the problem → name it in the customer's words,
then the product; they are comparing → lead with the mechanism, what
this does differently; they know the client → the product, the offer,
the price, the action.

---

## C11 — Interface copy: labels, errors, confirmations, states

**Detect:** grep the source for each detection pattern in the table at
the end of this section. Each pattern is a FAIL until fixed.

**Why:** interface copy is read by a tired reader mid-task, often in a
failure state. A clever label, a blaming error, or a confirmation that
says nothing ("Are you sure?") leaves the reader without a way
forward — and a stock form error under a hand-tuned hero gives the
whole page away.

### 11.1 One voice, one vocabulary

The product has one voice and its existing copy establishes it. Before
writing or reviewing, inventory the existing strings: list the noun
used for each object and the verb used for each action ("project" or
"workspace", "Delete" or "Remove"), and note the case used per element
type. New copy uses the terms on that list. A synonym is a finding only
where the same thing is named two ways: if it is "Archive" in the
menu, it is not "Move to storage" in the toast. A multi-step flow uses
one vocabulary throughout (C05). Tone flexes with the stakes:

| Context | Tone |
|---|---|
| Success, onboarding, empty states | Warm, can be light |
| Routine actions, settings | Neutral, minimal |
| Errors, destructive confirmations | Calm, plain, zero playfulness |
| Data loss, security | Serious, explicit |

Address the reader directly: in instructional copy, write "you", not
"the user". In errors, "we" reads as deflection — prefer "Unable to
load content. Check your connection and try again." Use possessives
sparingly: "Favorites" beats "Your favorites". Never mix perspectives
in one flow ("My account" beside "Your settings"). Plain words over
clever ones: words a tired reader gets on the first pass; delete every
word that does no work; no idioms, no colloquialisms, no humour that
will not translate. Match the input device: "tap" on touch, "click"
with a pointer, "select" when both are possible. Skip unnecessary
gender: "Subscribers can post recipes", not "each subscriber can post
his or her recipes".

### 11.2 Buttons, links, and case

Verb-first buttons (C04): a button label starts with a verb naming the
action ("Send", "Save draft", "Delete project"). Never "OK!" or "Let's
go!". An icon-only button's accessible name follows the same rule: it
names the action ("Delete project"), never the glyph ("Trash icon").
Links describe their destination: link text makes sense out of
context, because screen-reader users navigate by a list of the page's
links — "Read the billing docs", never "Click here". A bare "Learn
more" breaks down as soon as two appear on one page; suffix each one
("Learn more about exports") or, better, rewrite as verb + object.
One capitalisation policy: pick title case or sentence case per
element type, then apply it to every instance of that type. Sentence
case is the default where the project has no policy. "Save Changes"
beside "Discard changes" reads as sloppiness. Build strings whole:
never assemble a sentence from fragments around a variable ("You have
" + n + " new messages"), because word order changes per language.
Write one message with placeholders, and use the locale's plural rules
rather than `n === 1 ? "" : "s"` — many languages have more than two
plural forms. Format numbers, dates, and lists through `Intl`
(`Intl.NumberFormat`, `Intl.DateTimeFormat` with the user's locale);
never build a date from `getMonth()` and never call
`toLocaleDateString()` with no locale.

**Bad vs Good:**

```text
Bad — C11.2: two names for one thing, two cases for one element type
  Menu: "Archive" — Toast: "Moved to storage" — Buttons: "Save Changes" / "Discard changes"

Good — C11.2: one term, one case
  Menu: "Archive" — Toast: "Project archived. Undo" — Buttons: "Save changes" / "Discard changes"
```

### 11.3 Errors say how to fix, next to where it broke

An error is an instruction, and it belongs beside the field that
failed. No blame, no "Oops", no exclamation marks. Phrase hints
positively ("Use at least 8 characters", not "Don't use fewer than 8
characters"). Show a known requirement as helper text before input,
not only in the error. When the same error keeps firing, redesign the
interaction so it cannot happen. A form label says what goes in
("Arrival", "Guests"), never a question and never a placeholder value
in its place. An error names the field and what to type.

| Bad | Good |
|---|---|
| That password is too short | Choose a password with at least 8 characters |
| Invalid date | Enter a date as DD/MM/YYYY |
| Oops! Something went wrong. | Unable to save. Check your connection and try again. |

What happened, why if known, what to do — in that order. Cut
"successfully" ("Changes saved", not "Changes saved successfully").
Cut "Please" in a routine instruction. Status copy keeps the
in-progress and done strings parallel, so "Saving changes…" resolves
to "Changes saved":

| State | Pattern | Example |
|---|---|---|
| In progress | Verb in -ing plus the object | "Saving changes…", "Loading invoices…" |
| Done | Object plus past-tense verb, no "successfully" | "Changes saved", "Invite sent to sam@example.com" |
| Failed | What didn't happen, then the next step | "Changes not saved. Check your connection and try again." |
| Unavailable | Why, and what unlocks it, beside the control | "Add a payment method to publish" |
| Partial | Counts for both outcomes | "9 of 12 files uploaded. Retry 3 failed files" |

### 11.4 Undo beats confirmation

Prefer undo when the action can be reversed and people perform it
often (archiving, moving, deleting into a trash). Act at once and offer
undo in the result: "Project archived. Undo". Confirm before acting
when the action cannot be reversed, affects other people, or destroys
many items at once. The confirmation repeats the consequence, so the
dialog is answerable without reading the body:

- The title names the action and the object, "Delete 'Q3 report'?",
  never "Are you sure?".
- The body says what is lost and what cannot be recovered, with counts
  where they apply ("This permanently deletes the report and its 4
  comments." / "The 8 members of Design lose access.").
- The buttons are verb plus object, `Delete project` and `Cancel`,
  never `Yes` and `No`.
- For an account, a workspace, or a repository, ask the person to type
  the object's name ("Type 'acme-web' to confirm"); the button stays
  disabled until it matches.

| Situation | Copy |
|---|---|
| Reversible, frequent action | Toast: "Project archived" with an `Undo` action |
| Irreversible, one item | Title: "Delete 'Q3 report'?" Body: "This permanently deletes the report and its 4 comments." Buttons: `Delete report`, `Cancel` |
| Irreversible, many items | Title: "Delete 12 files?" Body: "You can't undo this." Buttons: `Delete 12 files`, `Cancel` |
| Affects other people | Body names who: "The 8 members of Design lose access." |
| Account, workspace, or repository | Field label: "Type 'acme-web' to confirm". The button stays disabled until it matches |

### 11.5 Toggles, empty states, placeholders

Settings describe the ON state: label a toggle for what happens when
it is on. "Send read receipts" lets users infer the off state; "Don't
send read receipts" turns the toggle into a double negative. Link
straight to a referenced setting rather than describing the path to it:
a "Notification settings" link, not "Go to Settings > Notifications >
Email". An empty state says what this place is and how to fill it, and
offers one clear next action:

```html
<!-- Bad: a shrug -->
<p>No results.</p>

<!-- Good: orientation plus a next step -->
<p class="font-medium">No projects yet</p>
<p class="text-sm text-zinc-500">Projects keep your tasks and files together.</p>
<button class="mt-4">Create a project</button>
```

A filtered empty state names the query and offers an exit: "No results
for 'quarterly'. Clear filters". Never park persistent information in
an empty state — it disappears the moment content exists. A
placeholder value shows a realistic example in the format the field
accepts (`name@example.com`, `DD/MM/YYYY`), never an instruction, and
never the field's own name as its value. Whether the field also needs a
visible label is an accessibility rule, not a copy rule — but a
placeholder value is never a substitute for a label. Microcopy carries
the voice too: form error ("Mondays we are closed: choose a day from
Tuesday to Sunday."), sent message ("Your table request is in. We
answer before noon the next day." — the time from the brief), empty
state ("No notes yet. Your first meeting lands here when it ends."),
404 ("This page moved. The menu and the hours are one click up."),
newsletter confirmation ("Subscribed. The next letter goes out on the
first Sunday of the month." — the rhythm from the brief), field hint
("Only for this booking." — and only what the brief promises).

**Bad vs Good:**

```text
Bad — C11.5: toggle as a double negative, empty state as a shrug
  Toggle: "Don't send read receipts" — Empty state: "No results."

Good — C11.5: toggle names the ON state, empty state points forward
  Toggle: "Send read receipts" — Empty state: "No projects yet.
  Projects keep your tasks and files together." + button "Create a project"
```

### 11.6 Detection table (run before handover)

| Detection pattern | Fix |
|---|---|
| `Click here`, a link reading `here`, or two identical `Learn more` links | Name the destination |
| `Oops`, `Something went wrong`, or `!` in an error string | Say what failed and the next step |
| `" + n + "`, a template literal holding a sentence fragment, or `=== 1 ? "" : "s"` | One message with a plural argument |
| `>OK<`, `>Yes<`, or `>No<` on a dialog button | Verb plus object |
| `Are you sure` | Name the action and the object |
| `successfully` | Cut it: "Changes saved" |
| `Please` in a routine instruction | Cut it |
| A toggle label starting `Don't`, `Disable`, or `Hide` | Describe the ON state |
| `aria-label="Trash"`, `"Close icon"`, or `"X"` | Name the action: "Delete project", "Close dialog" |
| `toLocaleDateString()` with no locale, or a date built from `getMonth()` | `Intl.DateTimeFormat` with the user's locale |
| `Save Changes` beside `Discard changes` | One case per element type |

---

## C12 — Headline test, budgets, missing facts, forms

### 12.1 The three-question test (every headline, every line)

**Detect:** read each headline and sub-line aloud, then ask the three
questions. A line that fails any one of them is rewritten from the
fact sheet (C10 §10.3).

1. Can the reader picture it?
2. Could it be proven false?
3. Could only this business say it?

**Why:** the three questions are the falsifiability test for copy. A
line that cannot be pictured is an abstraction; a line that cannot be
proven false is a claim with no content; a line any competitor could
say is a template line. Specific beats clever: the place, the hour, the
material, the result ("Sourdough at four, gone by ten"). A pun is a
second-draft move, once a page at most (C07).

**Replacement:** the swap test first — a head that would work on a
competitor's page is rewritten with a noun only this brief has
("Software that works for you" fits anyone; "Invoices that chase
themselves" fits one product). Then the three questions. Section heads
say what the visitor will see or get ("Three loaves a morning"), never
a category label ("Features", "Our story", "Why us"); a staged shape's
one-word stage names are the exception. Rhythm: a short line beside a
longer one; verbs over adjectives; one idea a sentence; no triads of
adjectives ("fast, simple, powerful"). Punctuation in shipped copy:
curly quotes, a true ellipsis, a true apostrophe, no `--` and no em or
en dash (a comma, a colon, a full stop, or parentheses instead), a
non-breaking space before units and inside unit pairs ("10 MB"). A full
stop on every standalone sentence, none on list items. (The em/en dash
ban applies to shipped page copy; this rule file itself uses the
em dash in prose, which is documentation, not shipped copy.)

**Bad vs Good:**

```text
Bad — C12.1: fails all three questions
  "Software that works for you"

Good — C12.1: pictured, falsifiable, only this business
  "Invoices that chase themselves"
```

### 12.2 Budgets (Hallmark, reconciled with C06)

**Detect:** count words in each headline, each section head, each
paragraph, each list, each table, and the whole page's visible words.

**Why:** the budgets are the same mechanism as C06 at a tighter grain:
a headline over 7 words is a sentence wearing a headline's clothes,
and a paragraph over 2 sentences is a section that has not decided
what it wants to say.

**Replacement:** headlines 7 words or fewer (the h1 rule C01 allows 8
only when the category plus buyer or place needs the 8th word);
section heads 6 words or fewer; section intros one line; paragraphs 2
short sentences; lists 4 items of a 3-word label and a 10-word line
(5 for steps that cannot merge; past that, a table); tables 5 rows; a
set the brief gave keeps its true count; 450 visible words a page at
most as the recommended target, 900 as the outer recommended ceiling
(C06). Read only the headings and the hero: if they tell the story, the
rest is the right length.

### 12.3 Missing facts are slots, never inventions

**Detect:** grep for a missing fact rendered as a value. A fact the
brief does not give must appear as a marked slot or not at all.

```bash
# A missing fact rendered as an invented value has no grep — read the page against the fact sheet (C10 §10.3)
# Slots are marked: at most 2 per page
grep -rnoE 'data-fill="[^"]*"' src/ --include='*.tsx' | wc -l
# A form with no endpoint must carry an empty data-endpoint
grep -rnE '<form[^>]*>' src/ --include='*.tsx' | grep -v 'data-endpoint'
```

**Why:** an invented venue, date, or price is a fabricated fact
rendered as a real one (S07 by another name). A slot is honest: it
reads as a blank to fill, never as a link or selected text.

**Replacement:** a missing fact (a venue, a date, a price) is a text
slot, never an invented value: a span in the muted colour inside a
dashed outline, so it reads as a blank to fill — at most 2 a page,
each written into the handoff. When the brief gives fewer facts than
the page needs (hours, an address, dates, prices), slot the 2 a visitor
needs to act and let the rest wait in the handoff. Only a fact the page
cannot do without takes a slot: a row, a column, or a line that would
hold nothing but a missing fact is cut, never announced. A section the
brief named but gave nothing for is its heading, one line on what will
go there, and one text slot — or it merges into a neighbour; never a
block of pending rows. A link whose URL the brief does not give points
at the section of this page that does the most of it; the handoff names
the URL it needs. Never an invented route. A form whose endpoint the
brief does not give carries an empty `data-endpoint`, says plainly that
nothing was sent, and never prints a success state.

**Bad vs Good:**

```tsx
// Bad — C12.3: invented venue and a fake success state
<p>Doors open at The Grand Hall, 7 p.m.</p>
<form onSubmit={showSuccess}><button>Send</button></form>
{/* showSuccess prints "Message sent!" with nowhere to send it to */}

// Good — C12.3: a marked slot, and a form that says plainly nothing was sent
<p>Doors open at <span className="fill" data-fill="venue">Venue to be announced</span>, 7 p.m.</p>
<form data-endpoint=""><p>Nothing was sent — this form has no endpoint yet.</p><button>Send</button></form>
```

---

## C13 — Contact rules: address, phone, email, maps, names

**Detect:** read the contact block, the footer, and every map or mail
link. Each item below is a FAIL until it matches.

**Why:** contact details are facts about the real world. A house
number, a postcode, or map coordinates the brief never gave pin a real
door that is not the client's; a printed email address is harvested;
an invented street is an invented fact. The rules below are the only
contact shapes the page may print.

### 13.1 Address: a street and a district only

Print the street and the district only ("Elmgatan, Malmö-Möllevången").
Never a house number, a postcode, or map coordinates. One street
address a page (the visit block and the footer, at 390 px too), never
readable only on a sign in a photograph. Several shops: each name, then
its street. A studio by appointment says so. A brief with no street:
print the district only ("Eimsbüttel, Hamburg"), the town when no
district is named, and never an invented street or number; the missing
street goes in the review note as the client's to supply.

### 13.2 Phone: none, unless the brief gives one

No number, no `tel:` link, no Call button. A "Request a call" form may
stand in.

### 13.3 Email and web: `.example`, never printed

A form (it posts to the client's form address when the brief gives one,
else its `mailto:` on `.example` stands in and the review note lists
it), or a button ("Email us") whose `mailto:` is on `.example`
(`hello@brand.example`). Never print an email address, a domain, or a
social handle, not even a `.example` one. Social links stay empty
unless the brief gives the accounts. Sample data inside a built product
uses `example.com`, the brief's field names, and values that read as
samples (round amounts), never a figure a visitor could take as a
claim.

### 13.4 Maps: a search link, never a loaded map

No map loads with the page. Get directions opens
`https://www.openstreetmap.org/search?query=<street>+<district>`, with
no coordinates and no route; on the phone the address opens the same
search. No street given: the link says "See the area" and opens
`?query=<district>+<town>`; only a town: no map link and no directions
button at all, since a search for a whole city shows nobody the door.
A map is drawn only for a street the brief gives (the pin on the street
line, never a building); a builder's real street never gets a real map,
since it pins a stranger's door. Never an iframe.

### 13.5 Each fact once; the footer holds facts only

An opening time, a price, or an address has one value and one wording,
repeated word for word only where it belongs (the hero, the visit
panel, the phone sheet, the close, the footer); never two hours for one
day. Prices, address, hours, and dates come from the brief; the review
note lists any that were assumed. Only two things may be assumed when
the brief lacks them: a coined brand name (§13.6), and on a place
plausible hours and prices for the trade, uneven and in the local
currency (3.60, not 4.00). Nothing else is invented: a product or
service with no price in the brief says "Price on request" or shows
none. Each assumed price, hour, date, or place carries `data-assumed`
on its own element; assumed hours never drive an open-now line. The
footer holds facts only: the legal row (the brand, the current year,
Privacy, Terms, the credits line), the street and district, the hours
on a place. No sign-off, no pun built on the name. Credits: one short
line at the end of the footer naming only the sources used, never the
photographers ("Photographs via Unsplash and Wikimedia Commons", 110
characters at most, one line from 1024 px), that links or opens the
credits list. Paste the line and the list exactly as printed; never
write a credit link per photograph into the footer. Map data credits
join it. A page that shows real logos adds "Product names and logos
are trademarks of their owners". No imprint page and no company
details: no register number, VAT or tax id, company number, managing
director, or court. An Imprint link only when the brief gives the
company's own details. A newsletter is asked once, in or just above
the footer, "Subscribe" or "Sign up", an email field only; never in a
modal, never twice. Links go where their label says: a part of the
page (`#rooms`) or a page that exists; never "here", never two
different labels to one target, never a link to a closed answer.

### 13.6 Coined brand names are verified, then recorded

Names are coined, not dictionary words and not a business that exists,
unless the brief gives the name — and never one that keeps being coined
(C09: Fieldnote, Kestrel, Halcyon, Brightloop, Acme, Northwind, Lumen,
Nimbus, Apex, Zenith, Vertex). Person names come only from the brief.
Search a coined name with its trade ("name coffee") and as a domain; if
a business of that trade or a famous person has that exact name in the
first 10 results, coin another. Write each query and result in
`names.json` beside the page (`"searched": false` with no search tool).

**Bad vs Good:**

```text
Bad — C13: invented street, printed email, loaded map, footer sign-off
  "Visit us at 14 Oak Lane, 90210 — hello@realbrand.com. [embedded map]"
  Footer: "Made with care in Portland since 2019."

Good — C13: street + district, .example mailto behind a button, search link
  "Visit us on Elmgatan, Malmö-Möllevången."
  Button: "Email us" (mailto: hello@brand.example)
  Link: "Get directions" → openstreetmap.org search for the street + district
  Footer: brand, 2026, Privacy, Terms, credits line. Nothing else.
```

---

## C14 — Copy-lint: the check before the gate

**Detect:** run the counts below over the rendered page (not the
source: the rendered text is what the reader sees). Fix every FAIL.
Fix each WARN, or keep it on purpose and say why in the review note.

**Why:** copy fails are countable — ban words, stock lines, device
counts, residue — so they are checked by counting, not by taste. The
checks a count cannot catch (the rival's name, the read-aloud, the
sameness across pages, over-correction) are manual steps in the same
list, in the same order, every time.

**Replacement:** run in order:

1. **Lint the countable tells.** Ban words (C08: 0 matches; CJK
   pages: `rules/cjk.md` K10 tier 1, 0 matches, tier 2 WARN each),
   stock lines (C08: 0 matches; CJK: K10 constructions), residue
   (C08: 0 matches), device counts
   (C07: over budget WARN, at or above the FAIL count FAIL), default
   cast and company names (C09: 0 matches), process talk (C09: 0
   matches), stale year (C09: the copyright year is the current year).
   A strip of figures, a default-cast name, a footer sign-off, a
   response-time promise worded twice, proof figures, exclamation
   marks, puffery, and a stale year are WARNs: fix or keep with a
   reason in the review note.
2. **A rival's name.** Put a rival's name, or the same trade in
   another town, into the h1, the sub-line, and each heading. A line
   that still reads true says nothing about this client: rewrite it
   from the fact sheet (C10 §10.3).
3. **Sameness across pages.** When the session built other pages,
   read their first headings side by side, and the heading phrases
   they share. A shared cadence or joke is a tic: break it.
4. **Read it aloud, as the client.** Cut every sentence they would not
   say about themselves. Then read each line aloud to a customer: is
   it clear what the product does? If not, rewrite it.
5. **Over-correction.** After the fixes, look for the habit that
   replaced the one removed (C09 table): "rather than" multiplying,
   every sentence a fragment, everything in pairs, a joke deleted and
   nothing in its place. A rule that made a sentence worse is broken
   on purpose.
6. **A fresh reader,** when the run can spare one: give it only the
   page's text and ask what this is, who it is for, why this over the
   alternative, what it costs, what would make it hesitate, and which
   three lines sound like any other website. Fix what it finds. Never
   iterate to beat a detector.

The review note carries the voice card in one line, every assumed price
or hour (C13 §13.5), and what the client must supply. The self-check
gate runs this lint again as its copy check: its FAILs block like the
gate's own checks, its WARNs do not.

---

## Checklist (run before handover)

- [ ] C01: the h1 names the category in 2–8 words; a brand line, if any, is not the h1.
- [ ] C02: exactly 1 hard fact on the first screen (a number, a place, a price, or a date).
- [ ] C03: every heading has a noun that names a thing; 0 bare commands, 0 questions outside the FAQ, 0 colon headings.
- [ ] C04: every button is a verb + object, 1–5 words, starting with an allowlisted verb; 0 banned labels.
- [ ] C05: ≤ 10 distinct button labels per page; the main action reads the same everywhere and appears ≤ 2 times per screen; ≤ 2 actions in the hero.
- [ ] C06: word budgets hold as recommended values (product 47 / place 44 / service 34 / tech 60–80 per screen; 450 visible words recommended, 900 outer ceiling); hero sub-line 15–30 words (place: 80 characters); section headings 1–6 words; card bodies ≤ 25 words; no paragraph over 5 lines at 1440 px.
- [ ] C07: every device at or under its budget, or WARN/FAIL recorded with a reason.
- [ ] C08: 0 ban words (47), 0 stock lines (18), 0 residue, 0 banned shapes, 0 em/en dashes and 0 exclamation marks in shipped page copy, 0 dead metaphors.
- [ ] C09: 0 default-cast names, 0 default company names, 0 process talk, current year in the copyright line; over-correction checked.
- [ ] C10: the fact sheet (11 fields) is on the plan with empty fields marked empty; the voice card names one register (not the default unless the client asked for it); every section answers a reader's question.
- [ ] C11: errors name the field and the fix beside it; confirmations name the action and the object; undo offered for reversible actions; toggles describe the ON state; empty states point forward; placeholder values are format examples only; one term, one word; one case per element type.
- [ ] C12: every headline passes the three-question test; headline ≤ 7 words (h1: C01); section heads ≤ 6 words; paragraphs ≤ 2 short sentences; lists ≤ 4 items; tables ≤ 5 rows; missing facts are slots (≤ 2 per page) or cut; a form with no endpoint carries an empty `data-endpoint` and says plainly nothing was sent.
- [ ] C13: address is street + district only; no phone unless the brief gives one; email behind a `.example` mailto, never printed; maps are OpenStreetMap search links, no iframe, no loaded map; each fact once; footer holds facts only; the coined name is searched and recorded in `names.json`.
- [ ] C14: the lint ran in order; 0 FAILs; every WARN is fixed or recorded with a reason in the review note.
- [ ] CJK pages: `rules/cjk.md` K10–K12 hold instead of C01/C04/C06/C08 counts and lists — 0 tier-1 terms, 0 stock constructions, buttons verb + object in 2–6 characters, character budgets met or WARN recorded.
