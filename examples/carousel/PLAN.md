# Meridian Press — carousel example plan

## Pass 1 (first draft)

- Subject: a letterpress studio's winter print series, demonstrated
  as a carousel — four prints the reader browses one at a time.
- Audience: buyers choosing a print, who need the technique, the
  edition size, and the price before anything else.
- Primary action: "Order the winter series" → `/order`.
- Hero moment: a full-width autoplaying image carousel with the
  headline over the first slide and dots below.
- Palette: default neutral tokens, one blue accent.
- Sections: hero carousel, print cards, testimonials, footer.

## Pass 2 (review against the brief — what changed and why)

- **Autoplay dropped as the default.** Pass 1 autoplayed at 2s
  with no pause control. Replaced with autoplay off by default:
  the reader presses Play, the same control becomes Pause, and
  any manual navigation stops autoplay until Play is pressed
  again (S31). The interval is 5s, paused on hover, focus-within,
  drag, and hidden tab.
- **Text over the slide dropped.** Pass 1 put the headline over
  the moving slide. Replaced with a split page: copy on a solid
  token surface above the carousel, slides as figures with
  captions. Contrast is the normal token pair, computed once.
- **Print cards dropped.** Pass 1 put the prints on cards in a
  grid (S03). The carousel is the browsing surface; a grid
  beside it would be a second card grid. Replaced with one
  definition list of series facts (paper, ink, edition, printed).
- **Testimonials dropped.** Pass 1 invented buyer quotes (S20).
  Deleted. Proof is the series itself: the prints, the editions,
  the prices.
- **Slide heights fixed.** Pass 1 let each slide size to its
  content, so the page below jumped on every advance. Every slide
  now shares one figure ratio (16:9) and one caption block, so the
  track height never changes.
- **Drag added with a snap, not a fling.** Pass 1 had buttons
  only. A carousel on a phone without swipe is incomplete, so the
  track takes a pointer drag — M13 snap (momentum off, elastic
  0.05, commit at half the slide width), with the buttons as the
  single-pointer alternative. The drag is disabled under reduced
  motion.
- **Palette changed.** Pass 1 used default neutrals with a blue
  accent. Replaced with the paper/ink/forest tokens copied
  verbatim from the cinematic-hero example, so the computed
  contrast ratios transfer unchanged. Each slide's figure is one
  flat token surface with its matching token foreground.

## Pass 3 (checks)

- Build + typecheck green on the first run.
- First screenshots showed the slide figure mostly empty: a 4:3
  field with only a numeral and a title. Fixed in one round —
  the ratio is now 16:9 and each slide carries one flat disc
  motif (a solid token surface, aria-hidden) in the middle of
  the figure, so the slide reads as a designed print rather
  than an empty field. The disc is decoration; the slide's
  content is the numeral, the title, and the caption below.
- Zero arbitrary Tailwind values: the facts list uses a
  `--grid-template-columns-facts` theme utility, and the slide
  width and figure ratio live in `.carousel-slide` /
  `.carousel-figure` classes in the token file.
- Zero hard-coded colours in `.tsx`: slide figures take their
  token pair from the data (`figureClass`), never a literal.
- Carousel verified by screenshot at 1440 / 1024 / 768 / 390 px
  and in the reduced-motion still; see `CHECKS.md`.
