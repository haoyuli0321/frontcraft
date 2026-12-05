---
name: website-rebuild
description: Use when rebuilding an existing website as clean, editable code — map the source to local routes, observe it at desktop and mobile widths, rebuild it with real content and assets, then compare source and rebuild side by side at matched sizes and states until every remaining gap is named.
---

# Website Rebuild

Rebuild an existing website as code you own and can edit: same routes,
same content, same behaviour — no invented copy, no invented numbers, no
decorative substitution. The source's own design is the specification.
This skill does not design a new page; it reproduces a page that already
exists, faithfully, and proves the reproduction by comparison.

Method adapted from
[JCodesMore/ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template)
(MIT, Copyright (c) 2025 JCodesMore). The four-step flow, the inspection
checklists, and the motion-driver table are rewritten here in frontcraft's
own system (tokens, anti-slop rules, self-check gate). No text is copied
from the source; its `scripts/` directory is empty and its `src/` is a
minimal scaffold, so there is no tooling or component code to borrow —
the asset is the method.

## Scenario

Someone owns a live website and needs it as editable code: a platform
migration (their WordPress / Webflow / Squarespace site rebuilt on a
modern stack), a lost-source recovery (their site is live but the repo
is gone), or a study of how a production site achieves a layout,
animation, or responsive behaviour. The rebuild is judged against the
source, not against taste: same routes, same text, same assets, same
states, same behaviour — and every difference that remains is written
down precisely.

If the brief describes a new page with no source to reproduce, stop and
load `landing-page` or `saas-dashboard` instead. If the brief describes
motion only, load `micro-interactions`.

## Inputs — know these before step 0

1. **Source URL(s).** Every URL in scope, named. A URL outside the list
   is not rebuilt; a URL on the list with no local route at the end is
   a failure.
2. **Rights basis (step 0).** Who owns the source, and what permits the
   rebuild. No rights basis, no fetch — see step 0.
3. **Scope.** Which routes and which states (logged-in views, filtered
   lists, empty states) are in scope. Out-of-scope links keep pointing
   at the source and are disclosed, never silently rewritten or
   dropped.
4. **Target stack.** Default: React 19 + TypeScript + Vite + Tailwind
   CSS v4 (the frontcraft example stack). Record the choice; the
   rebuild's file layout follows it.
5. **Existing code to preserve.** Routes, components, and assets already
   in the project. New pages extend the existing layout and global
   styles; they never replace styles a live page already uses.

## Step 0 — Rights first (before any fetch)

No fetch, screenshot, or download happens before this step passes.

1. Record the rights basis in the plan, in one line: the site owner
   and the permission (own site, written permission, or a migration
   the owner requested). Learning and study are a basis only for
   private study, never for publishing the rebuild as your own work.
2. Read the target site's terms of service. If the terms prohibit
   scraping or reproduction, stop — the rebuild does not happen.
   Record the terms check and its result in the plan.
3. Never rebuild for deception: no phishing, no impersonation, no
   passing off another party's logo, brand assets, or original copy
   as your own (S23). Extracted assets keep their attribution where
   the source carries one.
4. If step 0 fails, the task is refused in writing with the reason.
   There is no partial rebuild of a site you have no right to rebuild.

## Token requirements

- **The source's design is the spec.** Extract its real palette, type
  families, sizes, and spacing as tokens, measured from computed
  styles — never asserted from a screenshot. Do not apply a
  frontcraft aesthetic preset (`rules/aesthetic-presets.md`) to a
  rebuild: presets are for new pages. A rebuild that re-skins the
  source in Precision SaaS or Editorial Warm is a different page,
  not a reproduction.
- **Every token traces to a measurement.** One token per observed
  value, with the source selector or computed-style reading noted in
  the page brief. No invented hex, no invented size, no invented
  spacing.
- **Behaviour rules still apply.** Overlays in the rebuild compose
  Radix Primitives or Base UI (`rules/primitives.md`) — a hand-rolled
  dialog is still a failure even when the source's own dialog is
  hand-rolled. Motion still obeys the budgets in
  `rules/design-tokens.md` §7, unless the source's behaviour needs
  a named exception recorded in the plan with its measured duration
  and easing.
- **Numbers and copy are the source's, verbatim.** Real text, real
  figures, real dates. Filler copy is a failure (S14); a number with
  no source is a failure (S07).

## Build order

### Step 1 — Map (before any observation)

1. Read the project instructions, the real framework and scripts, and
   the existing routes before opening the source.
2. Produce the source-to-local route map: every requested URL, its
   local route, and the file that owns it. Default file buckets:
   routes under `src/pages/` (or `src/app/`), source-specific
   components under `src/components/sites/<site>/`, source-specific
   assets under `public/sites/<site>/`. Evidence lives in
   `docs/rebuilds/<site>/` (page brief, asset map, comparison
   screenshots).
3. Resolve naming conflicts before building: give the source, the
   page, and each download a distinct name; add a port or a URL hash
   where two names would collide. URL segments the framework
   forbids (`_`, `@`, parentheses) use the framework's escape
   mechanism, and the real request URL is verified after.
4. Multi-page sources keep their path names. A query or fragment
   change is usually one route in a different state — reproduce it
   as state, not as a new route. Different sources live in separate
   apps unless the brief asks for one app; a merged app gives each
   site its own route prefix and scoped fonts, styles, and layout.
5. Preserve what exists: keep hand-written routes and assets, extend
   the existing layout and global styles, and never replace styles
   a live page already uses. A route conflict nobody requested is
   resolved before any replacement.
6. An existing rebuild is a reuse starting point: compare it against
   the current source first and record what is reused.

Done when: every requested URL has a destination and every file has
an owner.

### Step 2 — Observe (look before building)

1. Read the whole page at desktop and mobile widths, scrolling top
   to bottom so lazy media loads and sticky or fixed scenes reveal
   themselves. Then exercise every control: menus, tabs, accordions,
   carousels, hover states, primary links.
2. **Classify every change by its driver — scroll, click, hover, or
   time.** A click-driven imitation of a scroll-driven block is a
   different product. The driver table is in
   `patterns/rebuild-compare.md` §4.
3. Treat each observation as one sample of a rule, not a conclusion:
   read declared values (computed styles, CSS variables, live
   library options), vary the viewport width — including widths
   wider than the design — viewport height, input method, and state
   until the driver of each change is clear. Drive the page with
   real visitor input (wheel, touch, keyboard, pointer): scripted
   scrolling bypasses behaviour attached to real input, such as
   smooth scrolling.
4. Measure, do not estimate: for each observed selector, take
   `textContent`, `getBoundingClientRect()`, and the computed
   `font`, `letterSpacing`, `color`, `background`, `gap`,
   `padding`, `borderRadius`, `position`, `transform`, and
   `transition`. Match the real font first, then adjust widths to
   fix line breaks.
5. Use the source's real text and real loaded files: fonts, images,
   SVGs, videos. A substitute from another library or icon set has
   different metrics and a different shape. Record the
   source-URL-to-local-path map and verify content type and size —
   a URL ending in `.png` can return AVIF; verify the bytes, not
   the extension. See `patterns/rebuild-compare.md` §6.
6. Screenshots are evidence, not a substitute: annotate each one
   with viewport, scroll position, and interaction state; wait for
   fonts and entrance motion to settle before capturing; take
   separate shots of the full-size hero and each interactive view.
   A large DOM dump is no substitute for looking at the page.
7. Keep one compact page brief per page: block order, type,
   layout sizes, asset map, interactions. Add a section brief only
   when it helps parallel building.

Done when: every block and every meaningful state has enough evidence
to build from, and the missing details are listed by name.

### Step 3 — Build (a complete first version)

1. Fix the globals first: fonts, page width, colours, assets, routes,
   full-page behaviour, shared components. Shared components ship
   with every observed state (hover, focus, each breakpoint) so
   builders reuse them directly; reuse a component wherever it fits.
   Layout and simple motion are CSS first; an animation library is
   used only when the source's behaviour needs it.
2. Build block by block from the real content. Independent pages or
   blocks may be built in parallel once the shared files have an
   owner; a brief for a parallel builder names the screenshot, the
   relevant sizes and states, the asset paths, the target file, and
   a clear finish line — a short brief with exact file references
   is enough.
3. Reproduce every in-scope interaction. Keep real external link
   destinations. Links in scope become local routes; links out of
   scope keep pointing at the source and are disclosed in the
   handover note. A visible control must really do what it promises.
4. Run the project check (`npm run build` + `npx tsc -b`) after each
   integrated slice.

Done when: every requested block and route renders with real assets
and every important control works.

### Step 4 — Compare (the proof step)

The full method is `patterns/rebuild-compare.md`. The rules:

1. Open source and rebuild at the **same viewport, same scroll
   position, same state**. Wait for fonts, media, and reveal
   motion to settle before judging. Re-check every location where
   step 2 found a rule change, plus one viewport wider than the
   design.
2. Find drift with a side-by-side montage; confirm detail at full
   size, section by section. Compare motion in three states —
   initial, active, settled — including reverse scroll where it
   applies.
3. **Fix the largest visible difference first**: geometry, missing
   block or layer, type or line break, asset crop — then spacing
   and motion. Re-check only the affected views after a fix.
4. Walk the real local workflow: navigation between rebuilt routes,
   the mobile menu, tab and accordion states, carousel bounds,
   primary actions, media controls, and every scroll-linked
   transition observed in step 2. Check runtime errors, missing
   assets, and horizontal overflow. Adding a page must not break an
   existing route — verify the old routes still work.
5. Use a small number of real browser checks at the boundaries.
   Never substitute a class-name assertion for a browser check.
6. Run the project production check. Completion is build green **and**
   render comparison passed. Remaining differences are described
   precisely. A result that has not been compared is never called
   pixel-perfect.

### Step 5 — Deliver and self-check

Deliver five items: (1) preview / run instructions; (2) the
source-to-local route map; (3) representative desktop and mobile
comparisons; (4) the checks actually run; (5) the remaining visual
and functional gaps, precisely described.

Then run `skills/self-check/SKILL.md` in full. Fix rounds: max 3,
then stop and report. Hand over only when every check passes **and**
the comparison evidence in step 4 is on file.

## Checks (run before claiming done)

1. The plan records the rights basis and the terms-of-service check
   before any fetch (step 0). A rebuild with no recorded rights
   basis is a failure.
2. The route map covers every requested URL; every file has an
   owner; no requested route is missing.
3. One page brief per page exists; every block and every meaningful
   state has evidence; missing details are listed by name.
4. Assets and fonts are the source's real files: the source-URL to
   local-path map is verified by bytes and content type, and every
   attribution the source carries is preserved.
5. Zero invented copy, zero invented numbers; out-of-scope links
   keep pointing at the source and are disclosed.
6. Every observed state is built (hover, focus, each breakpoint);
   every visible control does what it promises.
7. Comparison ran at matched viewport, scroll position, and state,
   including one viewport wider than the design; montage plus
   full-size sections are on file.
8. Largest differences were fixed first; remaining gaps are
   precisely described; no unchecked result is called pixel-perfect.
9. Production check green and `skills/self-check/SKILL.md` verdict
   PASS.

## Failure modes

| Symptom | Cause | Fix |
|---|---|---|
| Rebuild looks right on desktop, breaks on mobile | Only the desktop width was observed | Redo step 2 at mobile width; record the stacked layout, navigation change, and text reflow per breakpoint |
| A click imitates a scroll-driven block | Driver misclassified in step 2 | Re-observe with real scroll input; rebuild the block on its real driver (see the driver table in `patterns/rebuild-compare.md` §4) |
| Asset 404s, or a `.png` renders as the wrong format | Bytes and content type were never verified | Re-download from the observed URL, verify bytes, store under the real format (see §6) |
| An SVG renders inline but not as a standalone file | Missing namespace or referenced definitions | Add the namespace and the referenced gradient, mask, symbol, or filter definitions; verify through a local `<img>` URL |
| Motion never settles, or the settled state differs | Only the active state was compared | Compare initial, active, and settled states, including reverse scroll (see §4) |
| Adding a page breaks an existing route | Shared styles were replaced instead of extended | Restore the existing styles; extend the layout, do not replace it; re-verify the old routes |
| The rebuild looks like a new design, not the source | A frontcraft preset was applied | Remove the preset; the source's measured tokens are the spec (see Token requirements) |
| Comparison claims pixel-perfect with no evidence | The result was never compared at matched sizes | Run step 4 in full; describe the remaining gaps precisely |

## Bad vs Good — rebuild brief

Bad:

```md
Rebuild acme.example as our own site.
Keep the logo and the homepage copy.
Make it look premium.
```

Why it fails: no rights basis, no terms check, the logo and copy are
taken as the rebuild's own, no route list, no scope, "premium" is a
direction, not a specification.

Good:

```md
Rebuild: acme.example (client owns the site; migration requested
2026-12-01; terms checked 2026-12-01 — reproduction for migration
permitted).
Scope: / , /pricing, /docs — desktop 1440 px and mobile 390 px.
Out of scope: /blog (keeps pointing at acme.example/blog, disclosed).
Routes: / → src/pages/Home.tsx; /pricing → src/pages/Pricing.tsx.
Assets: public/sites/acme/ (source URL → local path map in
docs/rebuilds/acme/asset-map.md, bytes verified).
Evidence: docs/rebuilds/acme/page-brief.md (one brief per page).
```

Why it passes: the rights basis and the terms check are recorded
before any fetch; scope and out-of-scope handling are explicit;
every route has a file; assets are mapped and verified; the brief
is the evidence the build is judged against.
