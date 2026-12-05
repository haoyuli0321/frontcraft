# frontcraft — Rebuild Comparison

> How to prove a rebuild matches its source: matched-size comparison,
> width scans, evidence checklists, motion inspection by driver, and
> asset extraction with byte verification.
>
> Method adapted from
> [JCodesMore/ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template)
> (MIT, Copyright (c) 2025 JCodesMore) — rewritten in frontcraft's own
> terms. The source states its comparison as a method to follow by
> hand; this file keeps that shape and adds the frontcraft gates (the
> self-check in `skills/self-check/SKILL.md` and the fix order in §7).
>
> Use with `skills/website-rebuild/SKILL.md`. Do not use these patterns
> to judge a new page — they compare a rebuild against a source that
> already exists.

---

## §1 Matched-size comparison (the core method)

The comparison is only valid when the two pages are in the same
condition. Any difference in viewport, scroll position, or state is a
difference in the test, not in the pages.

1. Open the source and the rebuild at the **same viewport, same scroll
   position, same state**. Wait for fonts, media, and reveal motion to
   settle before judging — an early screenshot of a font or entrance
   animation is evidence of the loading state, not of the page.
2. Re-check every location where observation found a rule change, plus
   one viewport wider than the design. A max-width cap only appears
   on a wider screen.
3. **Montage for drift, full size for detail.** Place source and
   rebuild side by side at the same size and look for drift first;
   then confirm each section at full size. A montage finds that
   something moved; only a full-size section shows what moved.
4. Test controls by using them and watching the visible result. A
   control that looks right and does nothing is a failure, not a
   near miss.
5. Check mobile overflow and failed assets separately from similarity:
   a page can look similar and still scroll sideways or miss a file.
6. After a fix, re-check only the affected views. Re-running the whole
   comparison after every small fix wastes the round and hides which
   fix changed what.

## §2 Width scan

Do not scale a desktop screenshot down and call it the mobile
reference. Scan the real widths.

1. Move the viewport from mobile to wider than the desktop design,
   narrowing the step near each breakpoint. Record at each step: how
   blocks stack, when navigation or the menu changes, how text
   reflows, and which crop or asset appears.
2. At each breakpoint, measure the same fields as in observation:
   block order, max-width, gutter spacing, column ratios, sticky or
   fixed layers; the font family, weight, size, line height, and
   letter spacing of headings and body.
3. **Match the real font first, then adjust widths to fix line
   breaks.** A line that breaks in the wrong place with the wrong
   font is two errors, and fixing the width first hides the font
   error.
4. Record the trigger and the visible result for every state
   (trigger → result). Scroll before clicking, so a fixed scene is
   not mistaken for a tab. Check fallback content, selected states,
   and layout and transition changes.

## §3 Evidence checklist (per block)

One row per block, filled in during observation, checked again during
comparison. A block with no row has no evidence and cannot be judged.

| Field | What to record |
|---|---|
| Order | Position in the page, top to bottom |
| Max-width | The block's max-width and its gutter spacing |
| Columns | Column count and column ratios at each breakpoint |
| Type | Font family, weight, size, line height, letter spacing (heading and body separately) |
| Sticky / fixed | Sticky or fixed layers, and what they cover |
| Assets | Each image, background, SVG, video — source URL and local path |
| States | Default, hover, focus, selected, empty, loading — and what triggers each |
| Driver | Scroll, click, hover, or time — see §4 |
| Motion | Entrance bounds, duration, easing, reverse behaviour |

## §4 Motion inspection by driver

Classify every moving part by what drives it, then compare the three
states that matter: **initial, active, settled** — including reverse
scroll where it applies. Test controls while motion is running; leave
and return to catch a stuck state. Motion must not widen the document
or permanently hide content.

| Driver | Evidence to collect | Typical implementation |
|---|---|---|
| Time | Loop, pause, direction, looping media | CSS keyframes, video, animation library |
| Scroll reveal | Entry bounds, start and end positions, reverse replay | IntersectionObserver + CSS |
| Continuous scroll | Progress, fixed duration, speed of each layer | Scroll progress + CSS variables or animation library |
| Click / hover | Fallback content, transitions, close and navigation | Component state + CSS |
| Pointer / canvas | Responsiveness, renderer and media identity | Matching renderer, or disclose as an approximation |

Rules:

- **Fixed scenes need scroll distance and release behaviour**, not
  just sticky positioning. A pinned scene that never releases is a
  different page.
- Match measurable easing and duration. Clean up animation loops in
  the component lifecycle — a loop that survives unmount is a leak,
  not a feature.
- Motion visuals can be video: when the source uses real media, use
  real media. A shader or canvas behaviour that is not implemented
  is named explicitly in the gaps; a static image is never presented
  as proof of it.
- Framer smooth scrolling is Lenis: an `html` element with a `lenis`
  class, or a `window.lenis` global, exposes options that can be
  reproduced.

## §5 Generated-site inspection (Framer and similar builders)

Generated sites render what the builder emitted, not what a human
authored. Read only what is visible; generated class names are not
component architecture.

1. **Two variants may render at once.** A builder can render desktop
   and mobile variants together and hide one with a breakpoint class.
   Read only the layout and computed styles visible at each viewport.
   Use `data-framer-name` to identify blocks.
2. Wait for hydration and entrance motion to finish, and scroll past
   the first screen. A full-page screenshot can miss content below
   the fold that has not been revealed yet; capture the initial and
   revealed positions separately when mobile matters.
3. **Assets use `currentSrc`.** Resolution must cover the largest
   rendered size. Take the crop that was observed. A CDN image URL
   can return AVIF even when it ends in `.png` — verify the bytes
   and store the real format (§6).
4. **Fonts are part of fidelity.** Check each font's real weight and
   style before declaring `@font-face`: a static medium file
   advertised as a variable font makes body text too heavy. When a
   bundler drops a public font, download the observed URL directly.
5. **Exported inline SVG must work as a file.** It needs its
   namespace and its referenced definitions to render standalone.
   Verify it through a local `<img>` URL — rendering inline is not
   proof it renders as a file.
6. Motion SVG can depend on ancestor selectors, shared symbols,
   fonts, and stylesheet keyframes. Keep those dependencies and
   watch a full loop. Replacing a repeated sequence with a few
   objects pulsing together loses the source behaviour.
7. CMS grids: visit the provided routes, operate every filter, and
   map the destinations. A static first-state list is not a
   reproduction of filtering and navigation.
8. Deployment scripts and minified bundles are evidence, not code to
   paste into the new app. Rebuild components and data semantically.

## §6 Asset extraction

Extract the source's real files. A substitute from another library or
icon set has different metrics and a different shape.

### Channels (in this order)

1. The browser's own asset list or download tool, or a direct HTTP,
   asset-tool, or API download of an observed URL.
2. Direct download of an observed URL when a public font or image
   bundle fails.
3. Browser screenshot last — it is evidence, not an asset.

### What to take per asset

- **Images:** `currentSrc`, `srcset`, rendered size, `object-fit`,
  crop position, alt text.
- **Layers:** visible images, backgrounds, and SVGs, with their
  stacking and positioning.
- **Video:** source address, poster frame, autoplay / loop / muted
  behaviour, aspect ratio, controls.
- **Fonts:** the family, weight, and file the page actually loaded —
  not the declared value. Verify each weight and style before
  writing `@font-face`.
- **SVG:** `viewBox` plus every referenced gradient, mask, symbol,
  and filter. A standalone file needs its namespace and its
  referenced definitions (§5.5).

### Save, map, verify

- Save only assets inside the rebuild scope. Keep a
  source-URL-to-local-path map; give colliding names distinct names.
- Verify content type, size, and actual rendering. An HTTP success
  can still return an error page, and a CDN can change format
  without changing the extension — verify the bytes, store the real
  format.
- Mark unresolved assets by name. Keep any attribution the source
  carries.

## §7 Fix order and the gap record

Fix in this order, largest visible difference first:

1. Geometry (a block in the wrong place or the wrong size).
2. Missing block or layer.
3. Type or line break.
4. Asset crop.
5. Spacing.
6. Motion.

A fix that jumps to spacing while a block is missing is a wasted
round. After each fix, re-check only the affected views (§1.6).

The gap record lists every remaining difference precisely: where it
is, what differs, and by how much. "Close enough" is not a record;
a measurement is. A result that has not been compared at matched
sizes is never called pixel-perfect — the word is earned by the
comparison in §1, not by confidence.
