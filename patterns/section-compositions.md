# frontcraft — Section Compositions

> Seventeen section compositions, eight hero postures, the canvas and
> the type steps they sit on, and seven nav forms. Adapted from the
> layout reference of the Hallmark skill (MIT, 67,640 stars, studied
> 2026-12-06 in a separate research directory, never merged into this
> repo) and rewritten in frontcraft's own system: tokens, anti-slop
> rules, self-check gate. The source's value is the measured canvas and
> the composition vocabulary; its scripts and theme files are not
> copied here.
>
> How to use: decide the section's content first, then pick the
> composition that shows it best. A page uses three to six different
> compositions and never the same one twice in a row, except in a
> one-composition shape (Split Studio, Feature Stack, Catalogue — see
> patterns/page-shapes.md), where neighbours change ratio and, where the
> shape allows, side.
>
> Conventions: all sizes in this file are the source scale at 1440 by
> 900 unless a line says otherwise. frontcraft pages use the type ramp
> and spacing scale in rules/design-tokens.md; a size off that ramp is a
> justified arbitrary value and counts against the 3-per-page budget.
> Cross-references in this file are plain text, not links:
> rules/design-tokens.md, rules/anti-slop.md, patterns/page-shapes.md,
> patterns/heroes.md.

---

## 1. The canvas

- **One container, centred and capped:** 1440 px wide with a 64 px
  gutter, so content is 1312 px wide at 1440 px and stays 1312 px at
  1920 px while the gutters grow.
- **Twelve columns inside it,** 32 px apart: one column is 80 px, four
  are 416 px, six are 640 px, eight are 864 px. Every section places its
  parts on these columns, so left edges line up from the nav to the
  footer.
- **Every section:** the outer element owns the background and the block
  padding, the inner container owns the width and only its inline
  padding (a `padding` shorthand there silently zeroes the rhythm). A
  full-bleed band changes the background and keeps the container.

## 2. Sizes

| Role | At 1440 | Element |
|---|---|---|
| Hero head | 84 px | `h1` |
| Long hero head, statement | 60 px | display, small step |
| Section head | 52 px | `h2` |
| Item title | 25 px | `h3` |
| Lead (the one line under a head) | 21 px | lead paragraph |
| Body | 16 px | `p` |
| Label, caption, meta | 14 px | `small`, `figcaption`, `th` |

- A section head under 40 px at 1440 px is the most common reason a
  page looks unfinished. The hero head is about one and a half times
  the section head; the section head about twice the item title.
- A head and its line sit 16 to 24 px apart; the head block and the
  section's content 48 to 64 px (40 px in a tight composition).
- Grid items sit one column gap apart across and 48 to 64 px apart
  down; a card or well takes 32 to 40 px of padding.

frontcraft mapping: the 84 px hero head and the 52 px section head are
off the frontcraft type ramp (which caps at 64 px). Use the ramp's
64 px display step for the hero and 48 px for the section head unless
the brief's display size is the point of the page; the larger source
steps are recorded here so a page that needs them can justify them as
arbitrary values, not as a silent default.

## 3. Rhythm between sections

- Sections part by three steps, 120 px, 144 px, and 176 px, mixed. A
  band (a change of paper) takes 120 px of padding top and bottom.
- Space is earned by mass: a 144 px gap frames a 700 px section and is
  a hole under a 200 px one. An empty-looking page wants a bigger head,
  a bigger visual, or a fuller section, not a smaller gap.
- Six to nine sections, hero and footer included; five on a thin prompt,
  never fewer. Height follows content (often 5,000 to 8,000 px with
  pictures and a full prompt, 3,000 to 4,000 px on a thin one); never
  pad toward a height.

frontcraft mapping: these gaps are larger than the section rhythm in
rules/design-tokens.md section 3 (hero 64/96 px, standard section
48/64 px). The source gaps are the landing-page scale for a page whose
sections carry a full visual each; use them when the section has the
mass to earn them, and the token rhythm when it does not. Two adjacent
sections must still differ in padding or alignment
(rules/anti-slop.md S11).

## 4. A section

A section is one piece of the page's content shown at its best: the
menu, the lineup, the latest issue, the product at work, the room, the
price. Decide the content first, then the composition that shows it
best. Most sections carry a **head block** above or beside a **body**
from section 5; a section whose content names itself (a menu, a
timetable, a track list, a list of issues, the product's own screen)
may go without one, or carry its head inside the content (the menu's
own title, the date over the lineup). Never more than two neighbours
with the same skeleton: a page of head-then-block, head-then-block
reads as a template however good each block is.

- **The head block:** an `h2` of six words or fewer at the section-head
  size (a staged shape may head each stage with its one-word name), at
  most one line at lead size beneath it, on columns 1 to 6 or 1 to 7, or
  split (head on 1 to 5, the line on 7 to 12, baselines aligned).
  Centred only over a symmetric body, and never more centred head
  blocks than left-aligned ones.
- **The body fills the width:** its widest row reaches ten of the twelve
  columns. A narrow text block with the right half empty is the sparse
  page's signature; pair it with a visual, split it, or set it as a
  statement.
- **The body has mass:** a visual 360 px tall or more; a set of three or
  four items across the width; a list or table of three or more rows
  across ten columns; a working control on the prompt's own facts; or a
  statement at section-head size or larger. A head and a paragraph are
  a head block, never a section.
- **A split balances:** text and visual centre on each other within
  60 px, and neither column leaves more than a fifth of the row empty.
- **Content sets the height:** usually 520 to 900 px; under 360 px only
  for a band (a call to action, a logo row, a statement), at most twice
  a page.

## 5. Compositions

Layouts, not components: build each in the page's own material and the
prompt's content.

1. **Split.** A text block (head, line, two to four short facts or one
   action) beside a visual on columns 6 to 12 or 7 to 12, 440 px tall or
   more at 4:3 to 4:5 (portrait for a product photograph). Swap the side
   at most once a page; change the ratio (5 and 7, 4 and 8, 6 and 6)
   between two splits.
2. **Showcase.** The head block, then one visual across all twelve
   columns at 16:9 to 21:9, 560 px tall or more; beneath it at most two
   smaller visuals at 8 and 4 or 7 and 5, never three equal frames.
3. **Grid.** Three or four items across (or two by two): plans,
   products, places, rooms, dishes, each with its photograph, a large
   figure, or a title big enough to carry the cell, then one line; equal
   heights, aligned tops, 240 px or taller. Never empty frames, stock
   faces for people, or icon tiles over headings.
4. **Bento.** Four to six tiles on six or twelve columns in mixed spans
   (8 and 4 over 4, 4 and 4; or 7 and 5 over 5 and 7), rows 280 to
   360 px, two tiles at least with a visual, one clearly the lead.
5. **Rows.** Three to five full-width rows parted by hairlines, 72 to
   120 px each: a title at item-title size on columns 1 to 5, its line
   or figure on 6 to 12. A head block may sit on 1 to 4 beside rows on
   5 to 12 (an FAQ, an index, a timeline, a price list).
6. **Table.** Full width, four or five rows of 56 to 72 px, numerals
   tabular, the column that names the row one step heavier.
7. **Figures.** Three or four real numbers at the long-hero-head size,
   labels beneath, across the twelve columns, parted by vertical
   hairlines. Only figures the brief gave (rules/anti-slop.md S07).
8. **Steps.** Three or four stages across, each a numeral (a real
   ordered list, never a `01` label over a head), a title and a line,
   with a visual beneath or beside where the material has one; or a
   vertical run with a visual per stage on a fixed side.
9. **Statement.** One sentence filling eight to ten columns in two or
   three lines, from section-head size up to hero-head size (a condensed
   or light face takes the larger step), with its attribution or one
   action; once a page.
10. **Band.** A change of paper (the second surface, the ink, or a field
    of the accent where the posture allows) edge to edge, the container
    inside, holding whatever the page's job wants there: the next free
    table times, the buy box, the store buttons beside a screen, the
    next date and the address. Never an email field by default.
11. **Form.** The fields on six or seven columns beside the head block
    and two to four facts, inputs 48 to 56 px tall, one primary action.
12. **Rail.** A horizontal run past the container's edge (dates, issues,
    products, rooms, episodes), five or more items with the next one cut
    by the edge, scrollable by touch and keyboard, snap points, no
    arrows needed past two.
13. **Pinned.** One visual held sticky on six or seven columns while
    three or four short panels scroll past it on the other side, each
    changing what the visual shows (a state, a crop, a step); static
    under 60 rem (960 px).
14. **Switcher.** One area with two to five states behind a segmented
    control: the menu by lunch and dinner, the plans by month and year,
    the app on phone and watch, the schedule by day. Every state real;
    the first visible without script.
15. **Index.** A dense, scannable list of the prompt's own items with
    their facts in columns (issues with dates and topics, projects with
    year and client, episodes with length, lots with estimates),
    optionally filtered; 6 to 20 rows, the lead row larger.
16. **Schedule.** Time against place or day: a two-day festival as two
    columns of acts and times, a week of classes, opening hours as a
    strip; the current or next slot marked. Only for times the visitor
    picks or plans around, never a process, a workday, or a delivery
    told as clock times.
17. **Offer.** The thing for sale with what a buyer needs at the moment
    of buying: the photograph or screen, the options (size, scent,
    plan), the price, the action, and one line of delivery or terms. On
    a buy page it is often the hero.

Under 60 rem every composition stacks in reading order: the head block,
then the body; a split's visual after its text; a grid two across, then
one under 40 rem; a bento's lead tile first; a rail stays a rail; a
pinned pair unpins; a schedule turns into one column per day. Visuals
keep their aspect ratio and lose their minimum height; nothing scrolls
sideways except a rail or a table that says so.

## 6. The hero

The first screen at 1440 by 900 and 1920 by 1080, and only the first
screen. Pick a posture from the job, record it in the plan, and vary it
run to run; text beside a picture (Settled, Stage) is the most common
generated hero, so take it only when the picture is the strongest thing
the prompt has. The eleven dealt heroes with their numbers live in
patterns/heroes.md; the postures below are the shape-level choice that
the dealt hero fills in.

| Posture | Height | Content |
|---|---|---|
| **Settled** | Fills the screen under the nav | Centred in the screen; the text on six columns, the visual on the other six |
| **Stage** | Fills the screen under the nav | The text on five columns, a visual on seven at 60 to 75% of the screen tall (reversed when a poster-size head needs the width); it may bleed off the outer edge |
| **Banner** | 50 to 60% of the screen | The first section shows above the fold; for references, docs, utilities |
| **Ledge** | Fills the screen | A tall field above, the head resting at the base; at 1920 px the head grows to its cap first |
| **Corridor** | Fills the screen | One centred column of 44ch or less, the head larger than usual |
| **Poster** | 92 to 100 dvh | A full-bleed photograph or canvas, the content on its calmest part with room around it, low and left or centred, never squeezed into a corner |
| **Counter** | Fills the screen under the nav | The action is the visual: the subscribe field with the latest issue, the booking times, the buy box with its options, the download with the screen, set large beside or under a shorter head |
| **Index** | Fills the screen under the nav | The content is the visual: the lineup, the menu, the list of issues or projects, set as the page's lead with the head small above it; for pages whose list is the reason to come |

- **Centred in its screen.** For Settled, Stage, Banner, and Corridor
  the space under the content is 1.0 to 1.5 times the space above it,
  and the lowest content sits within 160 px of the fold. Spend spare
  height on a larger visual or larger type, never on copy.
- **The visual is big:** six or seven columns wide and 60% of the
  screen tall or more (520 px at 1440 by 900), or a portrait object (a
  cover, a phone, a bottle) at 75% tall on four or five columns; its
  centre within 60 px of the text block's. The hero grid is two tracks
  (6fr 5fr, 5fr 7fr) with its own gap of 48 to 120 px, so text and
  visual stand 48 to 120 px apart; spans on the twelve columns leave an
  empty column between them. Under 60 rem the gap becomes a row gap of
  24 px. A working form is a section or a close, not the default hero.
- **No visual:** the head grows to the hero-head size at its cap across
  eight to twelve columns, or the posture is Banner and the first
  section starts by 640 px.
- **The text:** the head (seven words or fewer), one sentence at lead
  size, one or two actions. Under 60 rem every posture collapses to its
  content's height (Poster may stay full-bleed).

## 7. The page

- **The job decides the anatomy:** where the action lives (in the hero,
  sticky, repeated beside the content, at the close), and which
  category-native sections the page is built around. A newsletter puts
  the subscribe field in the hero and shows the issues; a restaurant
  shows the menu and the booking; a band shows the record and the dates.
  The page's look dresses that anatomy; it never replaces it.
- **Order follows the argument the shape makes**
  (patterns/page-shapes.md), never hero, three features, a call to
  action, and a footer. Lead with the strongest real thing after the
  hero; put each fact where it does work.
- **Not every page has steps, figures, or a schedule.** Steps only for a
  process the visitor really goes through (booking, joining, getting a
  festival ticket); a figure row only for three numbers the prompt
  states outright, never one derived from it (365 mornings from "every
  day"). Together they appear on most generated pages; on a made page
  they are a choice.
- **Variety:** never the same composition in neighbouring sections (a
  one-composition shape aside); mirror a split once at most, never a
  zigzag; one full-width visual at least on a product page; one or two
  bands.
- **Balance:** photographs take a quarter to a third of the page below
  the hero, and never lead two sections in a row; the sections between
  are built from the page's own material (type, figures, rules, the
  product, a table, a form).
- **Pace:** a dense section (a grid, a table, a bento, an index) is
  followed by a quiet one (a statement, a showcase); the page ends on a
  real close.
- **The close is the job, not a form.** End on what the visitor came to
  do, in the form the job takes (the next times to book, the buy box,
  the store buttons, the next date and the address, the latest issue),
  or simply on the last strong section and the footer. An email field
  closes a page only when the job is one where a mailing list is native
  (subscribe, join, attend, listen, visit) or the brief asked for one;
  a page whose action already sits in the hero or a sticky bar need not
  repeat it at the foot.
- **The footer closes the page:** 200 to 400 px: the wordmark or one
  closing line, the page's real links, the legal line. A single line
  under a hairline is a colophon, right for a letter, a document, or a
  manifesto.
- **The nav is one line, 56 to 80 px tall,** sized to the page's real
  destinations. Vary it against the log: edge-aligned (wordmark and one
  or two links or an action at opposite edges), a floating pill, a
  masthead (a large centred wordmark over a rule), a slab (a heavy
  full-width bar), a search-led bar with a visible command pill, a
  banner over a bar that retracts on scroll, a three-part bar only for
  four or more real destinations. A side rail only where a sticky object
  earns it.
- **Footers:** a mast (the wordmark large over the links), a statement
  (one closing sentence large, the links beneath), a colophon block
  (credits and address as one paragraph), newsletter-first (the form
  leads; only for a subscribe page), a letter close (a sign-off and a
  date), index columns only for a hub with a real sitemap.

## 8. Before shipping

Scroll the page at 1440 by 900 one screen at a time: is something on
each screen big enough to be its reason? A screen holding only a heading
and a line wants a bigger visual, the line set as a statement, or two
sections merged. Then squint: with the words blurred, each section
still has a shape and the page a rhythm of heavy and light.

---

## Composition checklist (before handover)

1. Three to six different compositions on the page; no two neighbours
   share one (one-composition shapes excepted, with ratio/side changes).
2. Every section's widest row reaches ten of twelve columns; every
   section has mass (a 360 px visual, three or four items, three or
   more table/list rows, a working control, or a statement).
3. Section gaps are mixed across the 120 / 144 / 176 px steps, or the
   token rhythm is used with a recorded reason per section.
4. Photographs take a quarter to a third of the page below the hero and
   never lead two sections in a row.
5. The hero posture is named in the plan; the lowest hero content sits
   within 160 px of the fold.
6. The nav form is one of the seven in section 7 and fits the page's
   real destination count; the footer is 200 to 400 px.
