# Explainer — the one-page answer, and the viewer that carries it

Normative. This file is the canonical spec for turning an answer
with a conclusion and some structure into one page (the Explainer),
and for the interactive architecture viewer that page opens. It
adapts Archify (Apache-2.0, 104,294 stars) and Taste diagrams (MIT,
126,281 stars) into frontcraft's own system: only structure and
numbers are taken — Archify's CLI, finalize pipeline, JSON schema,
code analysis, PR review, and brand marks are not; Archify's visual
skin (all JetBrains Mono, dark #020617 canvas) is not; Taste
diagrams' runtime (`diagram.js`, presets file, icon resolver) is
not. What is taken is written here as rules a frontcraft page can
be checked against.

Source: DECISIONS.md D19. Citations in this file are plain text
("explainer-authoring", "authoring-contract") — no markdown links —
so the repo link check stays green before the shared-file merge
lands.

---

## 1. The Explainer one-page mode

An Explainer turns an answer with a conclusion and some structure —
an explanation, comparison, decision, diagnosis, review, or plan —
into one page. The page leads with the conclusion and shows the
reasoning in panels with diagrams, tables, steps, and short text.

### Structure (fixed order)

1. **Title.** One concise title; the page's subject, not its
   format.
2. **Conclusion, first.** The first paragraph after the title is the
   direct conclusion — one to three lines with the key cause,
   numbers, or recommendation. A reader who reads nothing else must
   still leave with the answer.
3. **Reasons, at most four.** A flat list immediately after the
   conclusion gives up to four reasons. No more: a fifth reason is a
   second page.
4. **Panels.** Each `##` heading starts a panel. A small answer gets
   a small page: the conclusion plus one or two panels. A
   how-it-works, diagnosis, or checklist question usually needs
   three to five. Stop once nothing is left to support the
   conclusion.
5. **Checklist, last, when the reader must act or verify.** One
   concrete check per item (`- [ ] item`). Readers tick items on the
   page.

### Panel titles and references

- Prefer a specific question as each panel title ("Why does the
  first visit take an extra round trip?"), not a topic noun.
- Refer to panels, diagrams, and examples by heading or visible
  label, not by layout position (`left`, `right`, `above`, `below`)
  — panels stack and reflow across screen widths.
- Give each layer one job: the diagram shows structure or sequence,
  steps explain what happens or what to check at each stage, tables
  compare parallel cases, prose explains why or states the boundary.
  Do not repeat the same sentence across prose, node labels, and
  step details.
- Keep one term per thing across the title, panels, diagram labels,
  and table headers, and prefer the reader's own term.

### Information shape → form

A diagram replaces the paragraph that would describe it. When the
answer involves relationships, a flow, an exchange over time, a
hierarchy, a history, or a data model, draw it. A typical page has
the conclusion, one diagram, and one or two tables or step lists.

| Shape of the information | Form |
|---|---|
| Messages between parties in order: protocols, request paths | Sequence diagram |
| A process with steps and branches: triage, rollout, approval | Workflow diagram |
| Parts of a system and how they connect | Architecture diagram |
| A hierarchy: directories, modules, taxonomies | Tree diagram |
| Events over time: incidents, releases | Timeline |
| Entities with fields and relationships | ER diagram |
| Options compared on several criteria | Table with `{good:…}`, `{caution:…}`, `{bad:…}` cells — mark only the cells that decide the comparison, usually one or two per row; a badge in every cell reads as noise |
| Ordered actions, checks, or stages | Numbered steps |
| Things the reader must do or verify | Task list (`- [ ] item`) |
| A warning, open question, or key caveat | Callout panel |
| A few labelled facts | Facts list (`label | value`) |
| Numbers compared across items or over time, shares of a whole, a 2×2 priority, flows of quantity | Chart (bar, line, pie, quadrant, Sankey — see patterns/diagrams.md §2) |
| One number against a limit | Metric panel (value, limit, unit, note) |
| Code that exists in a repository | Code excerpt with its source and line range |
| A change to code | Diff block |

Steps that walk through a diagram belong in the diagram's panel:
each step is titled with the label of the node it points at, so the
text and the diagram match at a glance, and the detail column says
what to do there.

**Per document: at most 4 native diagrams. Tables: 2–3 columns**
so phones and narrow windows show each row without horizontal
scrolling; split wider matrices into separate focused tables.

### Writing rules

- Write for a reader who will act on the page and may check it.
  Cover what the reader needs to act: the mechanism behind the
  conclusion, how to check it, and the cases where it does not hold.
  The next question a careful reader would ask gets a panel, a table
  row, or a line in scope.
- Lead with the concrete mechanism in plain reader terms before
  naming internal functions, flags, or sidecars: say what happens
  and why it matters first, then anchor the exact identifier in
  code formatting.
- Give results with their evidence: a number with its unit, a file
  position, a source. Keep page-wide conditions in scope. Put a
  local assumption, exception, or uncertainty next to the claim,
  chart, or example it qualifies.
- Cite a source for each claim the reader cannot check alone:
  protocol details, thresholds, benchmark figures, API behaviour.
  A rule of thumb without a source is labelled as one, or left out.
- **Recompute every derived number before delivery and show the
  arithmetic once** ("990 of 1000 requests at 80 ms → P99 = 80 ms;
  11 slow → P99 = 600 ms"). Totals in tables add up.
- Phrase an action as an imperative with its trigger in front: "If
  the migration reports a schema mismatch, roll it back before
  retrying."
- English: short sentences (under about 25 words), common words,
  active voice with a named actor. Chinese: short sentences, each
  under about 50 characters; prefer "who does what, with what
  result"; numbers carry their boundary ("more than 3 times", "no
  more than 1 second"); verifiable results instead of set phrases.

---

## 2. Viewer behaviour — the interactive architecture figure

The Explainer's diagrams open in a viewer. The viewer is a reading
tool, not a second diagram: it never changes authored geometry.

### Still is the default

- The viewer starts in **Still** when the reader has no saved
  preference. Choosing Live starts continuous flow and saves that
  preference; choosing Still stops it and clears the saved Live
  preference. Existing saved Still preferences remain Still.
- **Live:** every edge runs a small light show on one shared cycle —
  a comet (glow, halo, tail, head, plus a dimmer echo on every edge)
  cascades downstream, leaves a soft wake, and lands as a ripple on
  the target node, while nodes enter once and then glow on the same
  cycle with authored-step staggering. Phases follow the authored
  step order. The flow rides a viewer overlay; the original line
  styles and arrowheads remain intact.
- **Reduced motion, page hiding, print, and canonical export
  preserve complete static meaning.** Reduced motion shows the
  complete static frame and hides the Live control. A diagram
  without connections keeps its bounded node entrance rather than
  inventing a flow.

### Node explanation on hover and focus

- A node may carry a plain-text `explanation` of 1–1200 characters.
  Hovering or focusing the node shows it; the explanation is prose
  outside the canonical SVG and does not enter visual exports.
- Omit the explanation when the existing label, sublabel, and
  sources are sufficient. A node that needs a paragraph to be
  understood is a node whose label is wrong — fix the label first.
- Keyboard: the explanation opens on focus exactly as on hover; it
  closes on Escape and on moving focus away. Never move focus as the
  figure changes.

### Cross-diagram drill-down

- A node may link to a detail diagram. Targets are same-directory
  `filename.html` only (optional `?` / `#`). No `../`, `/`, or
  schemes. One child: the node carries a corner mark; click follows
  the link; Alt-click focuses the explanation instead. Several
  children: the explanation panel lists every target; click focuses;
  Ctrl-click / double-click opens the first entry.
- A child diagram may set a parent link back. The header Back
  control appears when a parent link or a `?from=` URL is present.
- In a frontcraft example (a single-page app, not separate HTML
  files), drill-down is realised as an in-app detail view with the
  same contract: one child per node, a visible Back control that
  returns to the overview, and the same node labels in both views.

### Readability floor

- At 1440px, ordinary context text in the viewer aims for ≥ 7.5px
  projected size; **6px projected text is the failure floor** — a
  label that renders below 6px fails, however the layout was
  produced. Do not shrink nodes, labels, or the main panel to make
  a measurement pass; repair the composition instead (remove
  genuinely redundant content, compact spacing, split the diagram).
- The viewer must not introduce an internal diagram scroller or
  hide overflow to pass a width check.

### Exploration (available, never required)

- A guide lists current actions and shortcuts; it never opens
  automatically.
- A node finder searches labels and stable IDs. A semantic lens
  summarises selected node/relationship kinds without changing
  authored geometry. A passport opens on focus, shows authored
  upstream/downstream facts, offers a copyable deep link, closes on
  outside activation and Escape, and never enters canonical export.
- A route probe resolves exactly two endpoints over authored
  directed relationships. It never infers a route from geometry.

---

## 3. Layout geometry — the numbers

These numbers are the executable geometry for architecture and
concept figures. They are budgets, not suggestions: a layout that
violates one is repaired by moving nodes, not by shrinking type.

### Architecture canvas and fan-out

- **Canvas:** keep an architecture canvas within 1240px wide, or
  1790px when it is at least 1.55 times as wide as tall; past that,
  its 8px relationship labels drop below the desktop floor (§2).
- **Fan-out:** a side with k relationships needs at least
  `32 + 14 × (k − 1)` px (four need 74px). Spread a hub's
  counterparts over two or three sides, or enlarge the hub. Centre a
  parent on its children; align a child with its only parent.
- **Main path first:** the reader's main journey, neighbours
  adjacent in reading order. A branch or store sits directly above
  or below the node that owns it, centred on that node, so the edge
  is one straight segment. A return runs through the empty corridor
  on the side with no branches or stores. A second entrance into a
  node reaches it from another side, usually directly below or
  above it. Start the main actor and its first connected step
  together near the canvas origin (about [40, 40], not [200, 200]).
- **Boundary frames** are the padded box around all of their
  members: place members as one compact axis-aligned cluster (no
  empty bay that lets a non-member sit inside the padded frame) and
  keep every non-member — especially an external actor — outside
  that box.

### Label gap budgets

- **Relationship label:** require `clear gap > label mask width +
  8px` breathing room, where `label mask width ≈ 6.5px × ASCII units
  + 13px` (CJK characters count as two units). Budget every labelled
  edge between side-by-side boxes at `6.5px × ASCII units + 21px` of
  clear gap, using its own label length, not a row-wide fixed gap.
  If the gap is too small, move the label, adjust the route or
  spacing, then shorten the wording while preserving meaning.
  Deleting a meaningful label is not a spacing repair.
- **Sublabels:** size for their preferred 9px text at `5.4px × text
  units + 8px`, CJK counting twice. In frontcraft output the 9px
  renders at the 12px floor (patterns/diagrams.md §5) — the budget
  formula still governs the box width.
- **Spacing means clear gap, not centre distance.** A 200px centre
  distance between 165px-wide nodes leaves only 35px of clear gap.

### Route rhythm and compactness

- Every non-zero segment ≥ 8px; every interior segment ≥ 16px.
  When spread ports are nearly parallel, use a 24px endpoint stub
  and a 16px outside bridge instead of manufacturing a tiny dogleg.
- An explicit route fails when its orthogonal length is ≥ 2.5× an
  obstacle-aware legal route **and** adds ≥ 200px **and** sends a
  control point ≥ 96px beyond the content envelope. Remove an
  unnecessary via point or move the corridor inward instead of
  enlarging the canvas. Related relationships that overlap on the
  same outer corridor by ≥ 32px are an intentional bus and remain
  valid.
- Unrelated collinear overlap of ≥ 8px fails. An edge crossing an
  unrelated opaque node is always a hard failure.
- Automatic port spread is deterministic and symmetric with a 16px
  corner gutter. It does not apply to sequence messages, single
  relationships, or explicit routes.

### Sequence spacing

- Messages without notes: 28px basic spacing. A note extends below
  its message; allow at least **44px for one rendered line, 55px
  for two, 66px for three** before the next message sharing that
  space (a three-line note at y=200 needs the next message at y=266
  or later). Leave more room for longer notes — wrapping depends on
  the final lane width — and preserve every note's meaning rather
  than deleting it.

### Workflow, dataflow, class

- **Workflow:** a node starts at 92px wide and grows to fit its
  label, sublabel, and tag, up to 200px. Nodes widen to fit their
  labels — write each node label as a natural, scannable phrase (up
  to about 10 Chinese characters or 4 English words) and let steps
  carry the detail. A node label ending in `?` is drawn as a
  decision; label its outgoing edges with the answers.
- **Dataflow:** assign each node to one of 2–5 stages. Adjacent
  stage centres sit 215px apart; default nodes are 112px wide,
  leaving about 100px between them — so keep a flow label within
  about 17 text units (CJK counting two) and move further detail
  into a card. Every flow carries a non-empty label.
- **Class:** keep the grid to three columns, or four only while
  types stay near the 180px default width; long members grow a type
  toward `typeMaxW` (300px). Every extra column widens the canvas
  and shrinks all text toward the readability floor — add rows
  instead.

---

## 4. Taste diagrams — presets and layouts

Taste diagrams are node-and-line figures for a card panel (about
560 × 340) or a section (1200 × 560), drawn from a small JSON spec.
frontcraft takes the layout grammar and the label discipline — not
the runtime, the preset file, or the icon resolver.

### When a diagram, when a UI fragment

- A diagram when the point is how things connect: the tools a
  system reads from, one input split into parallel jobs, many
  sources into one place, two systems in sync, steps in order,
  regions.
- A UI fragment when the point is what the user sees or does: a
  drafted reply, a calendar, a dashboard. Never a diagram of a
  screen.
- One diagram a section, two a page at most (tech pages); a product
  or service page takes one, held still. A place page has none.

### The layouts

The source table lists nine rows; `fanin` and `bowtie` share one
row as a single family (many into one, and out to many).

| Layout | Shows |
|---|---|
| `hub` | A centre and its tools; with children, a mind map; with `"shape": "radial"`, a web |
| `ring` | Logos or regions on an orbit |
| `tree` | One thing branching out |
| `lanes` | One input, a core, parallel lanes (three threads) |
| `fanin` / `bowtie` | Many into one; and out to many |
| `sync` | Two systems, records crossing |
| `timeline` | Steps done in turn |
| `grid` | Files into a pipeline |
| `free` | Own nodes and edges |

(The source lists nine layout rows; fanin and bowtie are one
family with two shapes. The brief counts eight layouts; the table
keeps all nine rows and the count discrepancy is recorded in
DECISIONS.md D19 for the coordinator.)

### The 27 presets — the idea, not the file

The source ships 27 ready specs (hub-tools, hub-branches, hub-web,
hub-stack, hub-stores, ring-apps, ring-regions, ring-edge,
ring-servers, tree-orders, tree-release, lanes-agent, lanes-media,
lanes-deploy, lanes-render, lanes-matchmaking, fanin-warehouse,
fanin-telemetry, bowtie-events, bowtie-model, sync-crm, sync-saves,
timeline-onboarding, timeline-season, grid-documents, grid-assets,
free-approval), each tagged with the page kinds it suits
(software, tech, gaming, product, service). frontcraft does not ship
the preset file: a new diagram is a layout from §4 plus the client's
own words. Filter by kind — gaming and tech pages take the tech and
gaming presets with pulses; a product or service page takes at most
one, held still.

### Labels, plain

- A tool by its name (Gmail, Zendesk), a step by its result (Reply
  drafted, Label printed), a place by its city. **One to three
  words.**
- Real-looking numbers in `meta` (2,481, 14 ms) — real numbers from
  the subject, never invented.
- No jargon nodes ("Orchestration layer", "AI engine"): the core is
  called what the product calls it.
- Up to 8 spokes, up to 12 nodes in a card. Crowded means it should
  be a list.
- No caption under the diagram. The card title says what it shows;
  the spec's `alt` says it for screen readers.
- Tool marks in their own colours, never a letter in a circle. A
  core without an icon is a pill with its name.

### Motion — one cycle of 2.5–4s

- A diagram card's pulse is its own loop (not one per card group).
  The program is laid out as a ripple: each spoke, branch, or route
  starts a beat after the one before it (0.24–0.5s stagger), and the
  whole program is fitted to **one cycle of 3.2s** (`cycle` 2.5–4s).
  It repeats.
- It restarts from its first beat when the pointer enters the card
  (mouse and pen) or focus moves into it by keyboard.
- It runs only on screen. Below 640px and under reduced motion it
  holds one still — the busiest moment. A loop that runs gets the
  pause control.
- The light is a gradient comet with a glow and a bright head. The
  accent is only the light and what it reaches; lines are hairlines;
  the core is an ink tile. The card never moves, nothing starts on
  scroll.
- Below the hero, two loops never share a screen: beside a looping
  fragment, one of the two holds.
- On a product or service page (the one still diagram), set ground
  `none` and pulse `none`: pattern, glow, and pulses are tech only.
- Grounds vary by default (`rings` round a hub, `none` under an
  orbit, a timeline, or a sync, `dots` for flows; the diagram that
  leads a section adds `glow`).
- Lines: hub spokes are straight rays from the core's rim; flows
  bend in rounded elbows.

---

## 5. Checklist (run before handover)

- [ ] The page leads with the conclusion; reasons are ≤ 4; panels
  are each a `##` heading; a checklist panel closes the page when
  the reader must act (§1).
- [ ] Every panel's form matches the shape of its information (§1
  table); at most 4 native diagrams per document; tables are 2–3
  columns.
- [ ] Every derived number is recomputed and its arithmetic shown
  once; totals in tables add up; every claim the reader cannot check
  alone carries a source (§1).
- [ ] Viewer starts in Still; Live is reader-chosen and saved;
  reduced motion / print / export show the complete static meaning
  (§2).
- [ ] Node explanations are 1–1200 characters, open on hover and on
  focus, close on Escape (§2).
- [ ] Drill-down targets are same-directory files (or the in-app
  equivalent); a Back control returns to the overview (§2).
- [ ] No projected text below 6px at 1440px; ordinary context text
  aims ≥ 7.5px (§2).
- [ ] Geometry budgets hold: canvas ≤ 1240px (1790px at aspect
  ≥ 1.55); fan-out `32 + 14 × (k − 1)`; label gap `6.5px × units +
  21px`; route segments ≥ 8px / interior ≥ 16px; detour rule
  (2.5×, +200px, +96px); sequence note gaps 44/55/66px; workflow
  nodes 92–200px; dataflow stages 215px / nodes 112px / labels
  ≤ 17 units; class grid 3 columns (4 only near 180px, typeMaxW
  300px) (§3).
- [ ] Taste layouts: one diagram per section, two per page at most;
  labels 1–3 words, ≤ 8 spokes, ≤ 12 nodes, no jargon nodes; motion
  one 2.5–4s cycle, still below 640px and under reduced motion, with
  a pause control (§4).
- [ ] Chart rules from patterns/diagrams.md hold for every chart on
  the page (budgets, connectors, honesty rules, contrast).
