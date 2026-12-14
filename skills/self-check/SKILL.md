---
name: self-check
description: "Use at the end of every build, before claiming done — the handover gate. Run the executors, fix reds, finish the manual checks, paste the verdict. No partial passes."
---

# Self-check

The handover gate. Run every check, in order, before claiming a page is done. A check is PASS or FAIL — no partial passes. Max 3 fix rounds (one round = run all 16, fix every failure, re-run from check 1); after round 3, stop and report the failing checks.

## Executors — run these first, paste the verdict

```bash
node scripts/check.mjs <project-dir>   # source rules (checks 2,3,6,7,8,15)
node scripts/qa.mjs <dist-dir>         # browser QA (checks 4,9,10,12 in part)
node scripts/perf.mjs <dist-dir>       # check 13 budgets
node scripts/verdict.mjs <project-dir> <dist-dir>   # check 16, computed
```

verdict.mjs runs the three executors (or reads saved `--check-json` / `--qa-json` / `--perf-json`), validates each report's timestamp and content hash against the directories named, and computes the check-16 block mechanically: machine FAILs fail it, manual remainders hold it at INCOMPLETE until attested with `--manual-pass <n,...>` (recorded as attested, never machine-verified), `--manual-fail` and `--na "<n>:<reason>"` record the other outcomes. Paste its block verbatim — a verdict that cannot be pasted was not run, and a conclusion typed by hand is not a verdict. Executors detect errors; they do not judge whether the page is good. That stays with the manual items below and looking at the qa.mjs screenshots. Where an executor and a rule disagree, the rule text wins and the executor is wrong.

## Check 1 — Build + typecheck green · auto

`npm run build` and `npx tsc -b` both exit 0. A build passing only because of `// @ts-ignore` / `// @ts-expect-error` is a FAIL.

## Check 2 — No TODO / placeholder / lorem · auto (check.mjs)

0 unfinished markers, filler text, `href="#"`, empty click handlers in shipped code. A `placeholder="e.g. acme"` example value is fine; `placeholder="Email"` (the field's own name) fails — visible label required. A link with no destination is deleted, not shipped.

## Check 3 — No fabricated numbers or content · semi-auto

check.mjs flags round-stat candidates; sourcing is manual. Every number, logo, quote points at its source (brief, data model, live data) or is deleted. Counters count real values only. 0 unsourced.

## Check 4 — Contrast computed · semi-auto (qa.mjs)

qa.mjs samples rendered text against composited backgrounds. Gradient/image pairs (INDETERMINATE) and non-text pairs (borders, focus ring, icons) are computed by hand: luminance `L = 0.2126R + 0.7152G + 0.0722B` on linearised sRGB, ratio `(L1+0.05)/(L2+0.05)`. Text ≥4.5:1, large/non-text ≥3:1, placeholder ≥4.5:1. 4.49:1 fails. Record ratios in the verdict.

## Check 5 — Primitive usage · manual

Every dialog/menu/select/tooltip/popover composes Radix (`radix-ui/*`) or Base UI (`@base-ui/react/*`). Grep `fixed inset-0`, overlay state booleans, `role="dialog"`/`aria-modal`: a plain div driven by local state is hand-rolled (FAIL, rebuild on the primitive); duplicated role/aria on primitive content is deleted (FAIL until removed). `title` attribute only on non-interactive content. Full rules: `rules/primitives.md`.

## Check 6 — Motion budgets · semi-auto (check.mjs)

0 layout-property animations, 0 feedback durations >0.5s, 0 inline springs outside `lib/motion`, 0 `framer-motion` imports, `MotionConfig reducedMotion="user"` present, stagger total ≤0.5s per sequence, every disappearing element in `AnimatePresence`, every loop/canvas effect has a reduced-motion branch. A hero effect up to 1s passes only as the page's single hero effect with a reduced-motion branch, commented.

## Check 7 — Arbitrary values ≤3 per page · auto (check.mjs)

Each arbitrary Tailwind value commented with why the scale cannot express it; 0 hard-coded hex/rgb/oklch/hsl in `.tsx`.

## Check 8 — Anti-slop spot-checks · semi-auto (check.mjs + visual)

Machine subset in check.mjs. Manual remainder, judged on the page: gradient wash 0; emoji-as-icon 0; ALL-CAPS labels ≤1; `rounded-full` buttons 0; nested cards 0; bare `outline-none` 0; hero asset (S22) 0 crude-SVG heroes — real UI miniature, spec card, or captioned photography; glass (S24) ≤1 card + ≤3 controls per viewport, 0 on dense screens, text ≥4.5:1 against lightest AND darkest backdrop, press light on press only, blur ≤12px controls / frost ≤3px cards, static under reduced motion; openings (S04) ≤2 moves per section, never the same opening every section; scroll (S28) ≤1 scrub narrative, 5–7 beats, no smooth-scroll library, still = finished frame; grounds (S29) ≤2 dealt, each once, never on a card, body 7:1 / secondary 4.5:1 on the ground result, recorded; fonts (S30) every `--font-*` token names source + licence, webfont URLs resolve to a named source; motion hero (S22) still twin + pause control + reduced-motion still + measured text contrast; carousel (S31) autoplay off by default, pause control, 44px prev/next, dots + counter, ≤24px peek, `inert` off-screen; text swap (M17) slot sized to widest value, ≥2.5s per value, final value static under reduced motion; copy (S25) h1 names category, buttons verb + object; diagrams (S26) inside complexity budget, shared scales, waterfall reconciles. Full text per ban: `rules/anti-slop.md`.

## Check 9 — Render 1440/1024/768/390 · semi-auto (qa.mjs + eyes)

qa.mjs screenshots all four widths and machine-checks overflow (offenders named), console/network errors, dead controls, forms, contrast, tap targets. Then look at each screenshot: 1440 content column and hero; 1024 sidebar/two-column squeeze; 768 table scroll and nav; 390 overflow, clipping, heading ≤36px. Tap targets at 390: <24px FAIL, <44px WARN passing only with a padded hit area recorded in the verdict; inline paragraph links exempt. Container-query components also pass the multi-slot test (~18/28/42rem slots at one viewport; narrow slot at 320px + 200% zoom, no horizontal scroll).

## Check 10 — Keyboard walk · semi-auto (qa.mjs + manual)

qa.mjs sends real Tab key events and machine-checks: stop sequence (capped, ends on cycle or focus leaving the page), visible focus at every stop (style delta against the unfocused baseline; no delta is a FAIL), focus obscured by sticky chrome, positive tabindex, skip link first on pages with navigation, traps (Tab stuck on one stop), and Escape on identifiable overlay triggers — a dialog/menu Escape does not close is a FAIL, focus must return to the trigger, a plain disclosure staying open is a WARN, and no identifiable trigger is WARN (N/A), never a pass. Manual remainder, attested in verdict.mjs: order follows visual order; ring is 2px with 2px offset and 3:1 against adjacent colours; menus/selects arrow-navigable; skip link lands somewhere useful; complex widgets trap only inside dialogs. One failure is a FAIL.

## Check 11 — Charts, numbers & KPI context · manual

Main trend chart is line/area (1.5–2px stroke, ≤12% fill); bars only categorical (≤8, ≤50% slot, 0-based, value-labelled) or auxiliary lists. Series line colours ≥3:1 on the chart background. Every KPI has trend context (delta vs named period, sparkline, or one sentence). Every number via the shared `Intl.NumberFormat` formatter (`$1,907.00`); 0 hand-built money strings; formatted strings never stored in data. Honesty: dumbbell one shared scale, points never moved; slopegraph shared domain/unit/origin, focal by stroke weight; waterfall reconciles exactly, equation printed; Explainer arithmetic recomputed. Spec: `rules/design-tokens.md` §9.

## Check 12 — Accessibility (WCAG 2.2) · semi-auto (qa.mjs + manual)

Hit areas ≥24×24px (2.5.8; aim 44 touch / 40 desktop); focus ring 3:1 against adjacent colours (1.4.11), never fully hidden behind sticky chrome (2.4.11) — qa.mjs keyboard traversal machine-checks visible and obscured focus, the 3:1 ring ratio stays manual; submit not pre-disabled; `role="status"` non-urgent, `role="alert"` urgent untied errors only; polite live region rendered empty first; every drag has a single-pointer alternative (2.5.7); motion over 5s has a pause control (2.2.2); 0 `maximum-scale=1` / `user-scalable=no`; 200% resize and 320px reflow with no horizontal scroll. Findings cite criterion numbers.

## Check 13 — Performance budgets · auto (perf.mjs)

`node scripts/perf.mjs <dist-dir>` (add `--profile mobile` for Slow 4G + 4x CPU lab numbers, never quoted as Lighthouse). Budgets (WARN/FAIL): transfer 1500/3000 KiB, images 1200/2400, JS 450/900, CSS 120/250, requests 60/110, font families FAIL above 3, font files 4/6, CLS 0.1/0.25, FCP 2.5/4.5s, LCP 4.5/8s, long tasks 8/20, live WebGL contexts FAIL above 4. 0 FAIL rows to pass; WARNs reported in the verdict, not blocking.

## Check 14 — Gate mechanism · manual

Rounds ≤3 (a re-run of an unchanged page is not a round). A FAIL judged false is waived on record: check + one named finding + reason of 12+ characters about this page. Waivers ≤5; more is itself a FAIL. Handover-blocking FAILs in checks 1–13 and 15 are never waivable, only fixed. The build closes early only on the user's explicit words (12+ characters, quoted in the verdict) with open FAILs listed — never on the builder's own call.

## Review appendix — escalation triggers

HIGH on sight, exempt from the 15-finding cap, never averaged down: control with no accessible name; keyboard-reachable control with no visible focus; pointer-only path; motion ignoring reduced-motion; content clipped/unreachable at 320px or 200% zoom; failing rendered contrast; meaning by colour alone; destructive action without confirmation/undo; truncated content with no way to the full value; content behind an uncued disclosure; error naming no recovery; semantic colour against its meaning; state change by motion alone. Fix priority: delete → platform native → reuse → correct value → add. Systemic problems are one finding against the root cause with every location listed. Change reviews tag findings Introduced / Regression / Pre-existing (max 3 pre-existing reported).

## Check 15 — Copy-lint · semi-auto (check.mjs + manual count)

0 ban words, stock lines, default-cast/company names, process talk (check.mjs lists, verbatim from `rules/copy.md`). Manual: device counts at/under C07 budgets (over = WARN with reason, ≥2×budget+1 = FAIL), h1 names the category in 2–8 words, ≤10 distinct button labels, main action identical everywhere and ≤2 per screen, copyright year current. Four manual checks from copy.md C14: rival's name, sameness across pages, read-aloud, over-correction. Review note carries the voice card in one line and every assumed price or hour.

## Check 16 — Handover verdict · mechanical (verdict.mjs)

Run verdict.mjs with the manual outcomes attested and paste its block verbatim. The conclusion is computed: PASS only if checks 1–15 all PASS (or N/A with a stated reason), FAIL on any machine or manual FAIL, INCOMPLETE while a manual remainder, a WARN candidate, or a hash/timestamp integrity problem is unresolved — INCOMPLETE is not a pass and is never rounded up by hand. FAIL after round 3: stop, report, do not start a fourth round.

```bash
node scripts/verdict.mjs <project-dir> <dist-dir> \
  --rounds <n> --manual-pass <n,...> [--manual-fail <n,...>] [--na "<n>:<reason>"]
# emits: executor lines with content hashes + timestamps, integrity line,
# one line per check 1–15 (PASS / FAIL / PENDING / N/A + evidence),
# and the computed VERDICT line. Exit 0 PASS, 1 FAIL, 3 INCOMPLETE.
```
