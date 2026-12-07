# Type Specimen — type-specimen example plan

## Pass 1 (first draft)

- Subject: a specimen page for three typefaces, demonstrating the
  font-pairing pattern.
- Audience: a builder choosing faces for a page, who needs the
  licence of each face before shipping it.
- Primary action: "Read the pairing pattern" → the pattern on
  GitHub.
- Hero moment: the display face at 64 px with a full alphabet.
- Palette: default neutral tokens, one blue accent.
- Sections: hero, three family cards, a weights grid, a pairing
  table, footer.

## Pass 2 (review against the brief — what changed and why)

- **Cards dropped.** Pass 1 put each family on a card in a grid
  (S03: one card grid per page, and the page already spends its
  grid nowhere else — but three identical cards are the template
  look). Replaced with border-top rows: name in its own face,
  role/source/licence in mono, weights as status chips.
- **Full alphabet dropped.** Pass 1 showed a 64 px alphabet line
  that overflows at 390 px. Replaced with a 64 px "Aa" figure
  (two glyphs, no overflow) and the ramp as labelled rows — the
  table names the sizes, the rows show them at their used size.
- **Load status added.** Pass 1 asserted the fonts load. The
  pattern requires proof: each family row now reports its weights
  from `document.fonts.check` after `document.fonts.ready`, so a
  screenshot shows which faces really arrived.
- **Licence slug corrected.** Pass 1 requested JetBrains Mono from
  the CSS API as `jetbrains-mono` and the API returned nothing for
  that family, silently. The list API gives the slug
  `jet-brains-mono`; the token takes the family name. The corrected
  request returns eleven face blocks, verified by curl.
- **Palette changed.** Pass 1 used default neutrals with a blue
  accent. Replaced with the paper/ink/forest tokens copied verbatim
  from the scroll-narrative example, so the computed contrast ratios
  transfer unchanged.
- **Proof changed.** Pass 1 invented a foundry with a history and a
  customer quote (S07, S20). Deleted. Proof is the load status
  itself: eleven faces, two licences, each named in the token file.

## Pass 3 (checks)

- Build + typecheck green on the first run.
- Zero arbitrary Tailwind values: the two tracking values in pass 2
  were redundant — the `--text-22` / `--text-28` theme utilities
  already carry the letter-spacing — so they were removed instead
  of commented.
- Zero hard-coded colours in `.tsx` (check-7 grep clean).
- Font load verified live: the specimen page reports all eleven
  faces as loaded in the rendered page; see `CHECKS.md`.
