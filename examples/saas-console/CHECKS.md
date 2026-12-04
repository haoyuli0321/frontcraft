# CHECKS — Ledgerline (saas-console)

Self-check per `skills/self-check/SKILL.md`, checks 1–7 and 9.
Date: 2026-12-04. Fix rounds used: 2 / 3.

- Round 1: mobile tap targets below 44px at 390px, status-tabs strip
  clipped at 390px, search placeholder truncated.
- Round 2: duplicated "Max attempts" label in Settings, dialog title at
  16px (a 4th type size), focus not returning to the row after a dialog
  opened from a dropdown-menu item closed.

- 2026-12-04 (A/B benchmark review): dialog close button rendered at
  the viewport's right edge at 1440px. Cause: the close button is
  `absolute` inside the `motion.div` panel, but the panel had no
  positioning, so the button anchored to the full-width fixed Radix
  `Content` instead. While the entrance spring ran, the motion transform
  made the panel a containing block and masked the bug; once the spring
  settled (`transform: none`, `position: static`) the button jumped to
  the viewport edge. Reproduced before the fix (panel right edge 976px,
  close-button right edge 1424px in a 1440px viewport — 448px adrift)
  and verified after: close-button right edge 959px, 17px inside the
  panel's right edge. Fix: added `relative` to the panel
  (`src/components/ui/dialog.tsx`, one class). `npx tsc -b` exit 0,
  `npm run build` exit 0 after the fix. The interaction-showcase
  example was checked the same way and is not affected: there the
  Radix `Content` itself is the panel, so its close button already
  anchors correctly (close right 959px, panel right 976px).

## Verdicts

### 1. Build + typecheck — PASS

```
npm install   → exit 0
npx tsc -b    → exit 0 (strict, no ts-ignore / ts-expect-error in src)
npm run build → exit 0 (vite build, 546 modules)
```

One build warning, not an error: the output chunk is 554 kB minified
(Radix + Motion), above Vite's 500 kB chunk-size warning threshold.
No code-splitting was added: this is a single-view console with no
route-level split point, and the warning does not block the build.

### 2. No TODO / placeholder / lorem — PASS

```
grep -rniE 'TODO|FIXME|XXX|HACK|lorem|ipsum|placeholder text|coming soon|tbd|xxx' src/  → 0 matches
grep -rniE 'href="#"|href="#!"' src/                                                  → 0 matches
grep -rniE 'onClick={() => {}}|onClick={undefined}' src/                              → 0 matches
```

Every button has a real handler; the only link on the page is the
"Skip to content" anchor (`href="#main-content"`, a real target).

### 3. No fabricated numbers — PASS

```
grep -rniE 'trusted by|10,?000\+ (users|customers)|99\.9%|#1' src/ → 0 matches
```

Every number on the page is computed from the demo dataset or is a
literal with a named source:

- Counts in the header, tabs, sidebar and pagination ("19 failed of 25
  payments", "All (25)", "1–10 of 25") are computed from `payments` in
  `src/data.ts` (25 seeded rows: 19 failed, 4 recovered, 2 written-off).
- Retry-queue counts ("2 scheduled · 3 succeeded · 3 failed") are
  computed from the seeded retry attempts; each attempt's outcome
  matches its payment's status and attempt count (see the plan comment
  in `src/data.ts`).
- Amounts are the seeded demo values in cents, rendered as USD.
- The "25 payments" copy in Settings and in the reset toast is computed
  as `seedPayments().length`, not a literal.
- The only other numerals are timers (1500 ms retry outcome, 600 ms
  refresh skeleton), the retry-id counter seed, and opacity/size scale
  values — none are presented as data.

The dataset is fictional (example.com addresses, invented ids and
amounts) and says so in `src/data.ts`, the README and the sidebar
footnote. It makes no claims about the real world.

### 4. Contrast computed — PASS

Method: each OKLCH token converted to sRGB (Björn Ottosson
OKLCH → OKLab → linear sRGB), then WCAG relative luminance and ratio
`(L1 + 0.05) / (L2 + 0.05)` on linearised sRGB. Computed with a script
(`node`, same formula as `rules/design-tokens.md` §5.2). Light theme
only — see the note below. No ratio is rounded up to pass.

| Pair | Ratio | Minimum | Result |
|---|---|---|---|
| foreground `#0a0a0a` on background `#ffffff` | 19.80:1 | 4.5:1 | PASS |
| foreground on card `#ffffff` | 19.80:1 | 4.5:1 | PASS |
| foreground on muted `#f4f4f5` | 18.01:1 | 4.5:1 | PASS |
| muted-foreground `#696969` on background | 5.49:1 | 4.5:1 | PASS |
| muted-foreground on card | 5.49:1 | 4.5:1 | PASS |
| muted-foreground on muted | 4.99:1 | 4.5:1 | PASS |
| primary-foreground `#fafafa` on primary `#224fa7` | 7.33:1 | 4.5:1 | PASS |
| primary link text `#224fa7` on background | 7.65:1 | 4.5:1 | PASS |
| primary link text on muted | 6.96:1 | 4.5:1 | PASS |
| destructive-foreground `#fafafa` on destructive `#e7000b` | 4.57:1 | 4.5:1 | PASS |
| destructive text `#e7000b` on background | 4.77:1 | 4.5:1 | PASS |
| success text `#004917` on success bg `#d1f2d7` | 8.85:1 | 4.5:1 | PASS |
| warning text `#624900` on warning bg `#f7e7bb` | 6.92:1 | 4.5:1 | PASS |
| destructive badge text `#90101a` on bg `#ffdedb` | 7.35:1 | 4.5:1 | PASS |
| neutral badge text `#555555` on bg `#e7e7ea` | 6.04:1 | 4.5:1 | PASS |
| placeholder (muted-foreground) on input bg `#ffffff` | 5.49:1 | 4.5:1 | PASS |
| input border `#8f8f8f` on background (non-text) | 3.23:1 | 3:1 | PASS |
| focus ring `#224fa7` on background (non-text) | 7.65:1 | 3:1 | PASS |

Token deviations from the starter in `rules/design-tokens.md` §8, each
for a computed reason (also recorded in `src/index.css`):

- `--muted-foreground` is `oklch(0.52 0 0)` instead of `0.556`, so it
  passes 4.5:1 on both white (5.49:1) and `--muted` (4.99:1).
- `--input` is `oklch(0.65 0 0)` instead of `0.922`, so input borders
  pass the 3:1 non-text minimum (3.23:1). `--border` stays `0.922`
  for structural 1px dividers, which carry no meaning on their own.
- `--primary` is blue `oklch(0.45 0.15 262)` instead of near-black,
  because blue is the action colour on this console.

**Light-only note.** No dark-mode toggle is shipped and no `.dark`
block exists in `src/index.css`. Ledgerline is an internal ops console
shipped in one verified theme, so every text/background pair on the
page is one of the computed pairs above — there are no unverified
dark-mode pairs. Adding dark mode later means adding `.dark` values
and recomputing every pair, not flipping a class.

### 5. Primitive usage — PASS

```
grep -rn 'fixed inset-0' src/  → 1 match: the Radix DialogPrimitive.Overlay
                                 in src/components/ui/dialog.tsx (the primitive
                                 itself, not a hand-rolled overlay)
grep -rn 'role="dialog"|role="menu"|aria-modal' src/ → 0 matches
```

- All overlays compose Radix Primitives from the unified `radix-ui`
  package: `dialog`, `dropdown-menu`, `select`, `tabs`, `switch`,
  `slot`. No `@radix-ui/react-*` imports, no Base UI, no file mixes
  `asChild` and `render`.
- The two `useState(false)` matches flagged by the skill's grep are
  `drawerOpen` (Shell) and `resetOpen` (SettingsView) — both drive a
  Radix `Dialog open` prop; neither renders a hand-rolled overlay.
- The toast is an `aria-live="polite"` status region, not an overlay:
  it never takes focus, traps focus, or blocks the page, so no
  Dialog/Menu primitive applies. It is the one intentional
  non-primitive floating element, and it is documented in
  `src/components/Toast.tsx`.
- Focus visibility: every button, input, select trigger, tab and
  switch carries `focus-visible:ring-2 ring-ring ring-offset-2`
  (dialog content wrapper included). Menu and select items show focus
  via the `focus:bg-accent` fill — the visible focus indicator for
  those parts, per the shadcn pattern — rather than a ring.

### 6. Motion budgets — PASS

```
layout-property animations ("width"|"height"|"top"|"left" in animate props) → 0
durations > 0.5s                                                              → 0
inline stiffness/damping outside src/lib/motion.ts                          → 0
'from "framer-motion"' imports                                              → 0
MotionConfig reducedMotion="user"                                           → 1 (src/App.tsx)
whileInView / stagger                                                       → 0 (no scroll reveals, no staggered entrances)
```

- Motion is state change only: row hover fill (CSS `transition-colors`,
  0.2s), dialog open on the `smooth` spring preset
  (`stiffness: 200, damping: 20`, opacity + scale only), toast fade
  (0.2s opacity tween, `AnimatePresence` for exit).
- Zero hero effects (data-dense screen, D6). The loading skeleton uses
  `animate-pulse` on grey blocks only — no shimmer gradient.
- Reduced-motion floor: `<MotionConfig reducedMotion="user">` at the
  root plus the `prefers-reduced-motion` CSS block in `src/index.css`.

### 7. Arbitrary Tailwind values — PASS

Distinct arbitrary *sizing* values per file (data-/aria-attribute
selectors are the primitive's state styling, not arbitrary values):

| File | Arbitrary values | Justification |
|---|---|---|
| `src/components/ui/select.tsx` | 2 — `w-[var(--radix-select-trigger-width)]`, `min-w-[var(--radix-select-trigger-width)]` | Popup width must follow the trigger's measured width; no scale step expresses it. One comment above the block covers both. |
| `src/views/SettingsView.tsx` | 1 — `grid-cols-[240px_1fr]` | Definition-list label column is a fixed 240px per `patterns/layouts.md` L4; no scale step expresses it. Commented at the row component. |

Total ≤ 3 per file, each commented. Zero hard-coded hex / `rgb()` /
`oklch()` / `hsl()` values in any `.tsx` file — colours live in
`src/index.css` only.

### 9. Render 1440 / 1024 / 768 / 390 — PASS

Verified with headless Chromium (Playwright, cached build) against
the production build served by `vite preview`, plus visual inspection
of the screenshots at each width.

| Width | Result |
|---|---|
| 1440px | No horizontal overflow (`scrollWidth == clientWidth`). Full 240px sidebar, 10-row table, tabs and counts all visible. |
| 1024px | No overflow. Full sidebar at the `lg` boundary; below it the icon rail takes over (verified at 768px). |
| 768px | No overflow. Icon rail (36px icon buttons, `aria-label` each), table scrolls horizontally inside its container, page does not scroll sideways. |
| 390px | No overflow. Sidebar becomes a drawer (primitive Dialog) via the topbar menu button; drawer opens and closes on Escape. Status-tabs strip scrolls horizontally inside itself instead of clipping. Table scrolls inside its container. |

- Tap targets at 390px: measured every visible button, link, input,
  select and switch — 0 below 44×44px after fix round 1 (buttons,
  inputs and selects get `max-md:min-h-11`; icon buttons also
  `max-md:min-w-11`; switches render as 64×44px touch toggles below
  768px). Desktop keeps the dense 36px controls from the
  saas-dashboard skill.
- 0 clipped or overlapping elements in any screenshot.
- Interactions exercised in the browser: retry changes a row
  Failed → Retrying → Failed (pay_1042 is `insufficient_funds`, so it
  correctly fails again per the documented rule) with a toast;
  search with no match shows the empty state with a working
  "Clear filters" action; Refresh shows 30 skeleton blocks for 600ms;
  Settings save writes `ledgerline-settings` to localStorage and
  shows a confirmation toast; max-attempts `9` shows the validation
  error and disables the section save.

## Extra checks run (not required by the task, recorded for the audit)

- **Check 8 anti-slop spot-checks — PASS.** Gradient wash 0; emoji 0
  (verified with a Python code-point scan after `grep -P` rejected
  the range); ALL-CAPS labels 0; `rounded-full` only on status badges,
  switch track/thumb and a skeleton pill — 0 on buttons; nested cards
  0 (`bg-card` count is 0 — tables and definition lists carry the
  layout); `outline-none` always paired with a `focus-visible:ring`
  replacement, except menu/select items, which show focus via the
  `focus:bg-accent` fill (see check 5).
- **Check 10 keyboard walk (spot check) — PASS.** First Tab stop is
  the "Skip to content" link. Dialogs open with focus on the Close
  button, close on Escape, and focus returns to the row's actions
  button (`Actions for pay_1042`, verified for both the details and
  the write-off dialog). No keyboard traps observed.

## HANDOVER VERDICT — Ledgerline — 2026-12-04

Fix rounds used: 2 / 3

1. Build + typecheck ............ PASS
2. No TODO / placeholder / lorem  PASS
3. No fabricated numbers ........ PASS
4. Contrast computed ............ PASS (17 pairs, all computed — see table)
5. Primitive usage .............. PASS
6. Motion budgets ............... PASS
7. Arbitrary Tailwind values .... PASS
9. Render 1440/1024/768/390 ..... PASS

VERDICT: PASS
