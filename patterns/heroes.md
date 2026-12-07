# frontcraft — Heroes

> Eleven dealt heroes with their 1440 and 390 px numbers and motion,
> the place hero, and the rules every hero obeys. Adapted from the
> layout specification of the taste-skill (MIT, 126,281 stars, studied
> 2026-12-06 in a separate research directory, never merged into this
> repo) and rewritten in frontcraft's own system: tokens, anti-slop
> rules, self-check gate. The source's value is the measured hero
> geometry; its dealer script, its hero demo files, and its font-pairing
> system are not copied here.
>
> How to use: deal the hero from the page kind and the material the
> brief really has, never by taste, never the same hero within three
> pages. A place never deals: it always takes the place hero below.
>
> Conventions: sizes are at 1440 by 900 unless a line says otherwise.
> frontcraft pages use the type ramp and spacing scale in
> rules/design-tokens.md; a size off that ramp is a justified arbitrary
> value and counts against the 3-per-page budget. Cross-references in
> this file are plain text, not links: rules/anti-slop.md,
> rules/design-tokens.md, patterns/section-compositions.md,
> patterns/page-shapes.md, skills/landing-page/SKILL.md.
>
> frontcraft adaptation, read first: the source deals heroes with a
> script and a history file. frontcraft has no dealer script; the deal
> is a plan-time decision recorded in the Picks block
> (skills/landing-page/SKILL.md): page kind, material on hand, hero
> dealt, and the last two heroes it was checked against. The source's
> `centred` hero uses two pill buttons; frontcraft keeps S05 (buttons
> use the medium radius, pills only for labels) and S08 (no generic
> centred hero), so the centred hero below is built with one primary
> button plus a text link, and only with a real product window in its
> lit frame. The source's motion column names which kind of page a
> motion belongs to; every motion below still obeys the budgets in
> rules/design-tokens.md section 7 (0.2 to 0.5 s, transform and opacity
> only, reduced-motion branch that settles to its final state).

---

## 1. The hero frame (every hero)

- **Exactly the first screen,** 100 svh. Content ends by y 836 at
  1440 by 900. Nothing of the next section shows at 1440, 1280, 1024,
  820, 768, and 390 px.
- **Content:** one plain claim, never a slogan; no caption under the
  picture, no second float card, no three button styles. The buttons
  sit above the fold at every width.
- **The h1** first, top at y 120 (96 on a phone), at most three lines at
  every width, never smaller than an h2 (28 to 60 px on a phone). A
  notice line (one 14 px line with a number, 4.5:1: changed hours, a
  delivery cut-off) sits 16 px above it; never a bar above the header.
- **The picture ends inside the hero:** a layer behind the words,
  beside them in a split, or above or below them only if the whole hero
  ends by H minus 24 px. A frame under the words ends by y 836 (about
  296 px under a 356 px text block); larger becomes a layer. Never a
  first screen that ends on a visual cut by the fold, never half a
  picture under the text.
- **The first screen at 768 and 820 px.** The split stacks: the words,
  then the picture in what is left. Its bottom edge ends on a whole
  element or clearly bleeds a large picture on purpose: whole means the
  picture ends 24 px or more above the hero's foot; a bleed means a
  photograph or ground filling its frame, or a fragment cut by the
  frame's bottom through 96 px or more of its rows under a bottom fade,
  with the point (the comment, the button, the row worked on) above the
  fade. Never a card, window, or diff in a wrapper of the builder's own
  whose lower edge the fold slices; never 1 to 95 px of a box under the
  fold.
- **Docked strip:** software and product may dock one row under the
  hero's content (real customer logos with permission, a rating line the
  brief gives, or three facts), at most 96 px, still, hidden on a phone
  unless it ends by H minus 24 px minus the phone bar. Service and place
  dock nothing.
- **Phone:** the text first; a photograph above it only when the whole
  hero ends by H minus 24 px minus the bar. Hero buttons stack at one
  width, unless both fit on one line.
- **Allowed types:** a full-bleed still photograph, a product whole on a
  stage, an inset frame, a statement followed by the work. On other
  kinds a film is a still that plays on a click. Never a slider or
  crossfade between screens or products, an entry gate, a loader, or an
  entrance that hides words.
- **Pictures in the hero are the work:** the client's product, place, or
  work, never a colour field or a mood.

## 2. The eleven heroes

Dealt by kind and by the material the brief really has. A game adds its
own weights and never deals `statement` or `word`. A product page is
dealt only the `product`, `photo`, and `film` heroes: a `split`, `word`,
`statement`, or `triptych` hero cannot show the product at 80% of the
content width. `word` and `statement` are dealt only without a strong
photograph.

| id | Composition at 1440 | At 390 | Motion |
|---|---|---|---|
| `split` | Text span-5; the picture span-6 start-7, top-aligned with the h1, ending on the right line; one opaque float card on its lower left | Text, then the picture (at least 240 px tall) | The float card's dot (tech) |
| `photo` | A full-bleed photograph layer, the words on its calm, dark side on six columns (h1 80 px, two lines), four facts at the foot | The photograph cut to the top, the words under it on the ground | None |
| `product` | A head row (h1 cols 1 to 7 on two lines; the lead and the buttons stacked on cols 9 to 12, their foot on the h1's), then the product itself big, nothing on it (hotspots only when the brief asks for them): a product photograph edge to edge down to the fold, square corners; a cut-out or a render (its widest view, only when the brief asks for 3D) on the page's ground across the wrap, no box, gradient, or radius, the stage down to 24 px above the fold (1280 by 566 px at 1440 by 900: the product's side 1046 px wide, 82% of the wrap) | Stacked; the photograph the screen width, a render 86% of the column (294 of 342 px) | None; a render is a still (live only when asked) |
| `editorial` | The headline is the picture: 156 px on three lines across the wrap, one or two photographs set in the line as pills | 56 px on four lines | The pills open once on load (tech); still elsewhere |
| `collage` | Text span-5; a lit frame span-6 start-7 with the product window cut by its bottom, one result card that loops | The window alone | One card loop (tech) |
| `word` | An oversized h1 (144 px, two lines) with one live word last, underlined; lead and buttons span-6, four facts span-5 start-8 | 54 px on three lines | The live word, two rounds then rest (tech only) |
| `film` | A cinema frame holding the poster, h1 white on a calm part, the play disc at its foot | The frame, then the words | Plays on a click |
| `statement` | One calm sentence (56 px, two lines) over the page ground (tech: a dark ground on a dark page), lead, buttons, four facts | 34 px on three lines | None |
| `triptych` | h1 52 px on span-3, a collage of three to five pieces on span-6 start-4 whose sets change every 2.8 s, one large button ending on the right line | Collage 342 px wide, button full width | Set change (tech only; still elsewhere) |
| `centred` | Pill, centred h1 72 px with the mark inline, lead, two buttons, then a lit frame across the wrap holding the product window, fading over its last 18% | The window less its list column | The window's story (tech) |

Every hero is one screen, stands on the edge lines, has one h1 within
its character limit and one motion of its own at most, which rests under
reduced motion and on a phone. A hero fails with a picture out to one
viewport edge, a hero taller than the screen, the visual above the text
on a phone, words over the busy part of a picture, a second float card,
a slogan, or a caption under the picture.

frontcraft mapping for the oversized heads: the source's 156 px
(`editorial`), 144 px (`word`), and 80 px (`photo`) h1 steps are off the
frontcraft type ramp (which caps at 64 px). They are the point of those
three heroes, so a page that deals one of them justifies its display
size as an arbitrary value with a comment; the other eight heroes use
the ramp's 48 to 64 px steps. The `centred` hero's two pill buttons are
replaced per the adaptation note above: one primary button plus a text
link, medium radius.

## 3. The place hero

Every place page, never dealt: one still, full-bleed photograph of the
place under the header with nothing on it (no text, scrim, gradient,
fade, or box), the words on the ground below. It enters once on load
like every hero; no moment in the hero itself.

- **1440:** the photograph 480 px tall (at y 72 to 552, its subject in
  the middle 640 px), 40 px of gap under it. Under it: the h1 at 48/53
  on columns 1 to 6 (x 120 to 708, y 592, at most three lines); from the
  split line (x 732) the sub-line at 20/30 (the kind of place and where,
  with today's hours; at most two lines, 80 characters) and one filled
  48 px main-action button 24 px under it. The row ends by about y 760,
  never past 836.
- A shop or bookshop may take a letterbox inside the column instead:
  1200 by 504 px, 24 px under the header (photograph 528 px tall).
- **640 to 1023:** the photograph at most 56 vw tall, the words stacked
  under it, the hero ending by H minus 24 px.
- **390:** the photograph at least 390 by 292 px (a phone crop, subject
  centred); with a phone-fill marker on it, it grows by whatever the
  words leave of the screen, to 390 by 488 px at most (about 390 by 480
  px at 390 by 844), so the screen ends on the button and never on an
  empty band; gap 24 px, the h1 at 32/37 (three lines at most), the
  sub-line at 18/28, one 342 by 48 px button; the stack ends at H minus
  24 px (the phone bar waits until the button has scrolled away;
  without script, H minus 24 px minus the bar).
- The photograph is real and of this place in daylight: the room from
  the door, the counter with the machine, bread on shelves, the
  shopfront with customers, the workshop stand, an arrangement in a real
  room, the best room or the house. Never a mood shot, scenery, a
  cut-out, or a hazy file; a florist never opens without flowers. The
  visit block is screen two, never inside the first.

## 4. Hero rules (every hero)

- h1 at most three lines, never smaller than an h2.
- All buttons inside the fold.
- Docked strip at most 96 px.
- Phone: text first, then the picture.
- One motion at most per hero; it rests under reduced motion and on a
  phone.
- The hero is the only oversized moment on the page; everything after
  it steps down. It is also the only centred section on the page when it
  is centred (rules/anti-slop.md S08, S11).
- A hero that matches all four traits of the generic hero in
  rules/anti-slop.md S08 (centred huge heading, centred subtext, two
  centred buttons, screenshot centred below) fails, even when each
  trait alone is allowed. The `centred` hero above passes only as the
  dealt form with its lit product frame and the frontcraft button
  adaptation in the note at the top of this file.

---

## Hero checklist (before handover)

1. The plan file names the hero dealt, the page kind, the material it
   was dealt from, and the last two heroes it was checked against.
2. The hero is exactly one screen at 1440, 1024, 820, 768, and 390 px;
   content ends by y 836 at 1440 by 900.
3. The h1 is at most three lines at every width; buttons are above the
   fold at every width.
4. At most one motion, with a reduced-motion branch that settles to its
   final state; no entrance that hides words.
5. On a phone the text comes first; no photograph above the text unless
   the whole hero ends by H minus 24 px minus the bar.
6. The hero does not match all four traits of rules/anti-slop.md S08
   at once.
