# Preset — Type Specimen

One of the seven presets. Choose with `rules/aesthetic-presets.md` (the index: P0, category map, recording rules); read only the preset you pick.

Contents only, from shape 10 Specimen in
`patterns/page-shapes.md`, following the Hallmark theme-file
structure. First use: 2026-12-07 — the three faces are assigned
below from Fontshare, verified 2026-12-07 against the Fontshare
API (`license_type` field; see `patterns/font-pairing.md` and
DECISIONS.md D25). Token values are assigned from the ramp method
(`rules/design-tokens.md` §4.5) and recomputed for contrast under
§5 — no value is invented here.

**One-line positioning:** a type-led editorial voice — large
serif display, asymmetric spans, hairline rules, generous
whitespace, editorial posture.

**Applies to:** pages about type, publishing, or writing (a
foundry, a journal, a press); the editorial genre alone does not
qualify. Skill: `skills/landing-page/SKILL.md`.

**Tokens.** Paper and ink with one muted step, one hairline rule,
one accent used only for the typographic call to action, card
radius from the project token, no card shadow at rest. The font
tokens are `--font-display: "Gambetta", Georgia, serif`,
`--font-sans: "General Sans", system-ui, sans-serif`,
`--font-mono: "JetBrains Mono", ui-monospace, monospace` — each
with its source + licence comment per
`rules/design-tokens.md` §2.4.

**Type.** Display Gambetta (serif, ITF Free Font Licence) for
headings at 28 px and above with tight tracking, body General Sans
(sans, ITF Free Font Licence) 12–18 px, mono JetBrains Mono (SIL
Open Font Licence) for code and data; the typeface is the proof, so
all three faces are named in `tokens.css` with their roles,
sources, and licences (S30), and the specimen page
(`examples/type-specimen/`) shows the weights actually loaded.

**Surfaces.** Hairline rules as the divider language, asymmetric
spans (2-1-3 ratios), a typographic call to action (a word in a
weight, no box) where the action is the point.

**Range.** Pages about type, publishing, or writing.

**Motion.** Type-unmask once on the hero at most, resting under
reduced motion; nothing else moves by itself.

**Minimum landing checklist**

- [ ] `tokens.css` carries the token list above, with the preset
  named in a header comment and every value recomputed for
  contrast.
- [ ] The three faces are named in `tokens.css` with roles,
  sources, and licences (S30), and the specimen page shows the
  weights actually loaded.
- [ ] The call to action is typographic (a word in a weight, no
  box).
