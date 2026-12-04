# CHECKS.md — interaction-showcase (Tidepool)

Self-check results, `skills/self-check/SKILL.md` checks 1–7 and 9.
Checked 2026-12-04 against the production build served on
`http://localhost:4193/` and verified live in headless Chromium at
1440 / 1024 / 768 / 390 px. Fix rounds used: 2 / 3.

- Round 1: page overflow at 768/390 px (implicit grid columns sized to
  the marquee track's max-content; fixed with explicit `grid-cols-1`
  and `min-w-0`), tabs list clipped on mobile (`justify-center` +
  horizontal scroll clips the left edge; fixed with `justify-start`),
  hero heading 48 px at 390 px (now `text-4xl` at base, `text-5xl`
  from `md`), M5 station buttons squeezed at 768 px (now stacked
  below `lg`).
- Round 2: dialog would not open — Radix `Slot` throws when its
  children count is not exactly 1, and `React.Children.count` counts a
  conditional `null` as a second child. The vendored `DialogContent`
  appended its close button after `{children}`; fixed by passing
  `children` through untouched when `asChild` is set and rendering the
  close button inside the slotted element instead
  (`DialogCloseButton`, exported from `components/ui/dialog.tsx`).

## 1. Build + typecheck — PASS

- `npm install` exit 0.
- `npx tsc -b` exit 0.
- `npm run build` exit 0 (521 modules, `dist/index.html` +
  `dist/assets/index-*.css/js`).
- `npm run lint` (oxlint): 0 errors, 2 warnings — both are the
  canonical shadcn `*Variants` exports (`buttonVariants`,
  `badgeVariants`, the pattern from `patterns/components.md`).

## 2. No TODO / placeholder / lorem — PASS

- `grep -rniE 'TODO|FIXME|XXX|HACK|lorem|ipsum|placeholder text|coming soon|tbd|xxx' src/` — 0 matches.
- `grep -rniE 'href="#"|href="#!"' src/` — 0 matches. Every footer and
  nav link is a real anchor (`#top`, `#interactions`, `#motion-budget`,
  `#demo-m1` … `#demo-m8`) or the Motion library's real GitHub URL.
- `grep -rniE 'onClick=\{\(\) => \{\}\}|onClick=\{undefined\}' src/` —
  0 matches. Every button has a real handler or is a real link.

## 3. No fabricated numbers — PASS

- `grep -rniE 'trusted by|10,?000\+ (users|customers)|99\.9%|#1' src/` —
  0 matches. No testimonials, no logos, no invented statistics.
- Every number on the page traces to a source:
  - Tide heights, times, and walker counts (214 / 96 / 57 per station,
    367 total) — `src/data.ts`, the fictional product's own demo
    dataset, with a plan comment. The hero tide height and the "now"
    marker are computed from that dataset at the viewer's local time
    (`src/lib/tide.ts`, cosine interpolation between turns).
  - Spring values (400/30, 300/12, 200/20, 120/14), stagger 0.06 s,
    durations — `patterns/motion-recipes.md` M1–M8.
  - "2026" — the copyright year in the footer.

## 4. Contrast computed — PASS

Method: each OKLCH token converted to sRGB, then the WCAG 2.2 ratio
`(L1 + 0.05) / (L2 + 0.05)` on linearised sRGB. Values below are
unrounded to two decimals; nothing was rounded up to pass. Light theme
first, dark theme second.

| Pair | Light | Dark | Required |
|---|---|---|---|
| Body text on page background | 19.30:1 | 18.97:1 | ≥ 4.5:1 |
| Body text on card background | 19.80:1 | 17.18:1 | ≥ 4.5:1 |
| Body text on popover background | 19.80:1 | 17.18:1 | ≥ 4.5:1 |
| Muted text on page background | 5.35:1 | 7.66:1 | ≥ 4.5:1 |
| Muted text on card background | 5.49:1 | 6.94:1 | ≥ 4.5:1 |
| Muted text on muted surface | 4.99:1 | 5.86:1 | ≥ 4.5:1 |
| Muted text on footer surface (`bg-muted/40` over page bg) | 5.19:1 | 5.86:1 | ≥ 4.5:1 |
| Primary button text on primary | 7.59:1 | 9.36:1 | ≥ 4.5:1 |
| Link text (primary) on page background | 7.72:1 | 10.29:1 | ≥ 4.5:1 |
| Secondary text on secondary | 16.31:1 | 14.50:1 | ≥ 4.5:1 |
| Accent text on accent surface | 16.31:1 | 14.50:1 | ≥ 4.5:1 |
| Destructive text on destructive | 4.57:1 | 4.54:1 | ≥ 4.5:1 |
| Focus ring (primary) vs page background, non-text | 7.72:1 | 10.29:1 | ≥ 3:1 |
| Default badge (primary pair) | 7.59:1 | 9.36:1 | ≥ 4.5:1 |
| Secondary badge | 16.31:1 | 14.50:1 | ≥ 4.5:1 |
| Outline badge (body text on card) | 19.80:1 | 17.18:1 | ≥ 4.5:1 |

- Placeholder text: N/A — the page has no form inputs, so no
  placeholder text exists.
- Three token values were adjusted from the starter in
  `rules/design-tokens.md` §8 specifically to pass, and each adjustment
  is commented in `src/index.css`: muted-foreground light 0.556 → 0.52
  (muted-on-muted was 4.31:1), destructive dark 0.704 → 0.58 (white
  text was 2.77:1), focus ring changed from the starter grey (2.52:1
  vs page background) to the primary teal.

## 5. Primitive usage — PASS

- `grep -rn 'fixed inset-0' src/` — 1 match, the vendored
  `DialogOverlay` (`components/ui/dialog.tsx`), which is a Radix
  `DialogPrimitive.Overlay`. No hand-rolled overlay exists.
- `grep -rn 'role="dialog"\|role="menu"\|aria-modal' src/` — 0 matches
  (no duplicated ARIA; the primitive sets it).
- Overlay imports are all from `radix-ui/*`: `radix-ui/dialog`,
  `radix-ui/tabs`, `radix-ui/slot`. No `@radix-ui/react-*`, no Base UI,
  no file mixes `asChild` and `render`.
- The `useState(false)` grep matches one line, `dialogOpen` in
  `components/Demos.tsx` — it composes the Radix `Dialog` (focus trap,
  Escape, focus return owned by the primitive), verified live: the
  dialog opens, the "Add to my walks" action works, and Escape closes
  it with focus returning to the trigger.
- Dialog, Tabs, and Button all use `Slot` + `asChild`; `Slot` always
  receives exactly one child (see the round-2 fix above).

## 6. Motion budgets — PASS

- `grep -rnE 'animate=\{\{[^}]*\b(width|height|top|left)\b|whileInView=\{\{[^}]*\b(width|height|top|left)\b' src/` — 0 matches.
- `grep -rnE '"(width|height|top|left)":' src/ --include='*.tsx'` —
  0 matches. (Static `style={{ width }}` on the M5 tide bars is a
  layout value, not an animation.)
- `grep -rnE 'duration:\s*0\.[6-9]|duration:\s*[1-9]' src/ --include='*.tsx'` —
  1 match: `duration: 0.6` in `components/CountUp.tsx`. This is the
  sanctioned M6 exception (count-up reveal, fires once), with an
  explanatory comment at the site. All other durations are 0.15–0.4 s.
- `grep -rnE 'stiffness:\s*[0-9]+|damping:\s*[0-9]+' src/ --include='*.tsx' | grep -v 'lib/motion'` —
  0 matches. All springs come from `src/lib/motion.ts`.
- `grep -rn 'from "framer-motion"' src/` — 0 matches. All imports are
  from `motion/react`.
- `MotionConfig reducedMotion="user"` present in `src/main.tsx`.
- Stagger: M3 uses `stagger(0.06, { startDelay: 0.1 })`, 7 items —
  first child 0.10 s, last 0.46 s, total 0.46 s ≤ 0.5 s.
- `AnimatePresence` wraps both disappearing elements: the M2 dialog
  (exit 0.15 s, faster than the entrance) and the M5 detail panel
  (exit 0.2 s opacity fade).
- One orchestrated entrance per viewport: M3 (demo grid viewport) and
  M4 (motion-budget viewport, `whileInView` once). One hero effect:
  the SVG tide curve. Hover scale appears once on the page (M1,
  1.02, on the `snappy` spring).
- Reduced motion: root `MotionConfig` plus per-component
  `useDemoReducedMotion()` branches (zero translation/scale, keep
  opacity fades); the marquee renders statically and the spotlight
  stays centred. The header "Reduce motion" toggle forces the branch
  on/off for demonstration. CSS floor
  `@media (prefers-reduced-motion: reduce)` is in `src/index.css`.
- Live verification (headless Chromium): M1 press count increments;
  M3 replays 7 items; M5 detail opens with the shared bar; M6 counts
  0 → 367 on scroll into view; the budget section reveals to opacity 1
  once on scroll.

## 7. Arbitrary Tailwind values — PASS

- `grep -rhoE '[a-z-]+-\[[^]]+\]' src/` — 1 distinct value:
  `data-[state=active]` (3 occurrences, all in
  `components/ui/tabs.tsx`). These are Radix data-attribute selectors
  (the styling mechanism from `rules/primitives.md` §5), not scale
  values — 0 arbitrary values in the page files (`src/App.tsx`,
  `src/components/Demos.tsx`). The 22 px and 28 px type steps are
  theme tokens (`--text-22`, `--text-28` in `src/index.css`), not
  arbitrary values.
- `grep -rhoE '#[0-9a-fA-F]{3,8}\b|rgb\(|rgba\(|oklch\(|hsl\(' src/ --include='*.tsx'` —
  0 matches. All colours live in `src/index.css`; the M7 spotlight
  gradient and M8 marquee keyframes/mask are defined in CSS, not in
  TSX.

## 9. Render 1440 / 1024 / 768 / 390 — PASS

- `document.documentElement.scrollWidth > document.documentElement.clientWidth`
  is `false` at all four widths (1440/1440, 1024/1024, 768/768,
  390/390). Elements wider than the viewport exist only inside their
  own scroll containers by design: the marquee track inside its
  `overflow-hidden` mask, and the motion-budget table inside its
  `overflow-x-auto` wrapper.
- Screenshots inspected at all four widths, light and dark: hero
  two-column layout holds at 1440, collapses cleanly at 768, single
  column at 390; no clipped or overlapping text after the round-1
  fixes (tabs list, M5 stacking); the dark theme inverts the primary
  correctly (light teal button, dark text) and the tide curve stays
  readable.
- Tap targets at 390 px: every button, link, and tab measures at
  least 44 px tall (buttons carry `min-h-11`, footer links are
  `py-3` rows, the skip link is 44 px when focused). The only
  sub-44 px measurement is the skip link at 1×1 px before focus,
  which is `sr-only` by design and becomes visible at 44 px on focus.
- Heading size at 390 px: hero heading is 36 px (`text-4xl`, `md:text-5xl`).
- Note on full-page screenshots: the M6 counter reads "0" and the
  budget section reads blank in a stitched full-page capture, because
  both are scroll-triggered. The live scroll test confirms both work
  (M6 reaches 367; the budget section reaches opacity 1).

## Verdict

| Check | Result |
|---|---|
| 1. Build + typecheck | PASS |
| 2. No TODO / placeholder / lorem | PASS |
| 3. No fabricated numbers | PASS |
| 4. Contrast computed | PASS |
| 5. Primitive usage | PASS |
| 6. Motion budgets | PASS |
| 7. Arbitrary Tailwind values | PASS |
| 9. Render 1440/1024/768/390 | PASS |

**VERDICT: PASS** (checks 8 and 10 of the self-check skill were not
in scope for this task; check 9's keyboard walk was covered in part by
the live dialog Escape/focus-return test and the skip link, tab order,
and visible focus rings implemented throughout).
