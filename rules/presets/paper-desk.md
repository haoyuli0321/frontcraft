# Preset — Paper Desk (pilot)

One of the seven presets. Choose with `rules/aesthetic-presets.md` (the index: P0, category map, recording rules); read only the preset you pick.

Pilot preset: contents only, following the Hallmark theme-file
structure (frontmatter plus Tokens / Type / Surfaces / Range /
Motion). Token values are assigned at first use from the ramp
method (`rules/design-tokens.md` §4.5) and recomputed for
contrast under §5 — no value is invented here.

**One-line positioning:** a stationery / paperwork voice — warm
grey paper, one warm signal colour, a grotesk sans throughout
with a mono outlier for figures, restrained posture.

**Applies to:** paperwork products — records, letters,
statements, forms, invoicing. Skill: `skills/landing-page/SKILL.md`.

**Tokens.** Paper in three steps (page, second surface, third
surface), ink, muted, a hairline rule in two steps, one accent
with its ink, a focus ring in the accent, a cotton card surface,
a desk surface. Card radius 8 px, input radius 6 px, one soft
card shadow.

**Type.** Display grotesk sans 600 with tight tracking, body the
same face 400/500, labels one step smaller in sentence case,
figures in mono (tabular figures).

**Surfaces.** Each paper object takes a lit edge top and left, a
shade edge bottom and right, and a cast falling right; the hero
ground is a desk; the product's task is told in its own documents
(a sheet, an envelope, a reply card) built in the hero and reused
below; the settled state (paid, signed, booked) is pressed into
the stock in the accent.

**Range.** The job played as paperwork; records, letters, and
statements as the page's material; photographs rare and muted.

**Motion.** One reveal at most, none where the page keeps still;
transform and opacity only.

**Minimum landing checklist**

- [ ] `tokens.css` carries the token list above, with the preset
  named in a header comment and every value recomputed for
  contrast.
- [ ] The hero ground is a desk and the task is told in the
  product's own documents.
- [ ] The settled state is pressed into the stock in the accent,
  once per page.
