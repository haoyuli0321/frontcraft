# frontcraft — Section Recipes

> One recipe per section id: its job, its numbers at 1440 and 390 px,
> its copy, its visual, its motion, and the mistakes the checker
> catches. Adapted from the section library of the taste-skill (MIT,
> 126,281 stars, studied 2026-12-06 in a separate research directory,
> never merged into this repo) and rewritten in frontcraft's own system:
> tokens, anti-slop rules, self-check gate. The source's value is the
> measured recipe geometry; its UI-fragment kit, its dealer scripts,
> and its system class names are not copied here.
>
> How to use: read only the recipes you use. Every recipe assumes the
> frame in patterns/heroes.md and patterns/section-compositions.md: one
> wrap per section, the h2 first, one screen or two, top-aligned, never
> centred content vertically, never a second h2. Splits are the page's
> one split pair, text left and the visual right, top-aligned, never
> mirrored; on a phone text first.
>
> Conventions: sizes are at 1440 by 900 unless a line says otherwise.
> frontcraft pages use the type ramp and spacing scale in
> rules/design-tokens.md; a size off that ramp is a justified arbitrary
> value and counts against the 3-per-page budget. Class names quoted
> from the source (`.card--open`, `.panel--flush`, `.at-corner`,
> `.stage--fade-b`, `.fill`) are source-system names: translate them
> into the project's own tokens and classes, do not import the source's
> stylesheets. Cross-references in this file are plain text, not links:
> rules/design-tokens.md, rules/anti-slop.md, patterns/heroes.md,
> patterns/layouts.md, patterns/section-compositions.md,
> patterns/page-shapes.md, skills/landing-page/SKILL.md.
>
> Shared rules for every recipe: every section shows the real thing (a
> photograph, a portrait, real icons, the client's UI, a diagram card).
> A section without a picture is allowed only for a price list, an FAQ,
> a specs table, a booking form, or a statement's own section, once
> each, and two picture-less sections are never neighbours. One idea per
> section, one h2, one action at most besides the main one. The main
> action reads the same, word for word, in the nav, the hero, the close,
> and the phone bar, and nowhere else as a filled button. Merge short
> blocks: a quote, logo row, stat row, or FAQ that alone would hold
> under 495 px (464 px at 390) goes into the section above as its last
> element, 64 to 96 px under its content, with no heading or ground of
> its own. A card layout (2 by 2, bento, three cards, split card, open
> tiles) appears at most twice a page; neighbours never share a layout.
> Two boxes deep at most: a card and its picture panel, or a panel and
> its UI. A card whose panel holds UI drops its box (open card: its
> words on the page ground, the panel under them with four round
> corners) or runs its panel flush.

---

## Recipe format

Each recipe below follows the same six parts:

- **Job and use.** What the section is for, and where it belongs.
- **At 1440.** The numbers: grid spans, heights, gaps, type sizes.
- **At 390.** The phone form: stacking order and sizes.
- **Copy.** The heading and line shapes, with one worked example. The
  names in the examples are invented to show the form; copy the form,
  never the words. Proof, quotes, customers, and figures come only from
  the brief.
- **Visual and motion.** What picture or product visual carries it, and
  which motion (if any) it owns.
- **Mistakes.** What the checker catches.

---

## app-frame

**Job and use.** The product itself, big, the way the best software
pages show it: one real app window across the wrap, the list beside the
open item, the app's own chrome. Every software page has one, in the
hero or within the first three sections. Never on gaming, product,
service, or place.

**The two panes.** The list pane is always the app window (pull
requests, conversations, documents, runs, bookings); the open pane is
the open item (a diff review with its comment and Apply in its top
250 px, an open thread, a document page with its marked phrase, a
pipeline board or terminal run, a calendar). Write 9 or more rows in the
list and enough lines in the open item (24 or more for a diff) that both
panes run past the frame's bottom: the frame cuts them under its fade,
never an empty strip of pane under the last row.

**At 1440.** One screen. Top-aligned grid: the h2 on span-5, a grey
paragraph (about 25 words) with one link on span-6 start-7. 48 px below,
the frame takes the rest of the screen as a fill (about 1280 by 550 px):
a grid of 5fr list pane and 7fr open pane, divided by a 1 px line, with
a 64 px fade at the bottom. The frame is the window; the panes are its
columns, no panel, card, or ground behind it (it sits on the section's
ground). A second piece over it (a cursor or a notification) only over
the open pane's lower-right edge, never over the list.

**At 1024 to 1279.** The list narrows to 4 columns (its sidebar goes);
the open item takes 8. **At 768 to 1023.** The list on top (its bar,
column heads, and four whole rows, 252 px), the open item under it to
the section's foot. **At 390.** The open item alone, its own header as
the chrome.

**Copy.** The h2 names what the window shows ("Every pull request,
reviewed in one place"); the paragraph says the steps in the order the
window shows them.

**Motion.** One loop: the open item (the Apply pressed, the answer
written); the list holds still. Nothing scrolls inside the window.

**Mistakes.** The open item alone on a lit panel (that is a card, not
the product); the list and the item as two boxes side by side with
ground between; a pane that ends in empty white; a fragment stretched
to the pane's height (its own overflow then cuts its text).

## bento

**Job and use.** One main feature large and four small. Software with
one lead feature, or a product with real photographs of its main part
and four details.

**At 1440.** Grid: row one one card span-8 and one span-4, row two three
cards span-4. Every card: title, two lines in ink, then the panel, two
boxes deep, one panel height for the group (336 px). Wide card: a window
placed at the corner (40/48 px in, cut by the right and bottom, fading
toward the bottom-right), or a files view at 680 px wide. Small cards
(panel 347 px at 1440, a fit slot of 256 px): one fragment cut by the
bottom: one that narrows to 256 px centred and rising from the bottom
(a chat, a search, a short stack low); toggles at the right edge cut by
the bottom; or a wider one (a stat, a notification, a cursor) at its
true width placed at the corner (24 px in, 40 px down), cut by the right
and bottom.

**At 1024 to 1279.** The wide card across the row, the four small ones
two by two. **At 768 and 390.** One card per row.

**Copy.** Wide card: the main feature as a verb and an object; small
ones 2 to 4 words. Example form: "Reads every receipt" / "Drop in PDFs
or phone photos. The date, amount and VAT are filled in."; small:
"Matches bank payments", "Tracks VAT", "Sends invoices", "Exports for
your accountant".

**Visual.** As features-2x2 (see the name index below). A product:
photographs in every panel, one look.

**Motion.** Tech only: the wide card loops; the four small ones hold
still. Never two loops in one bento.

**Mistakes.** Text in different places on different cards; small-card
copy over two lines; a calendar, document, or code view in a small
card; a bento next to another card grid.

## pricing-three

**Job and use.** Software: three plans side by side, the middle one
recommended, an optional monthly or yearly switch.

**At 1440.** Section head on the left line: "Pricing", one grey line,
and the switch (two tab buttons). 48 px below, three plan cards span-4,
the middle featured with a "Most popular" badge. Each: the name, who it
is for, the price with "/month", a billing line in both modes, a
full-width button (primary only in the middle), 5 to 7 lines of what it
includes. From 1024 px each card is a subgrid of its rows so buttons
and lines align. Every price carries its monthly and yearly values.

**At 390.** One column in plan order.

**Copy.** Example form: "Priced per restaurant. Try any plan free for
14 days."; a plan: "For restaurants with 15 to 50 staff", 59 per month.

**Visual and motion.** No ground; still. On tech the featured plan's
border may be lit when that is the page's one effect.

**Mistakes.** Cards that change height on the switch; a saving that does
not match the prices; plans for something that is no subscription (a
product, a place).

## close-type

**Job and use.** One big line and one big primary button. Any kind; no
picture: the button is the picture.

**At 1440.** The close (row 1 of the closing footer, on the footer's own
ground, never a band of its own): the h2 (at most eight words, on the
left line), an optional small muted line (the trial terms, the opening
hours), then one primary button across the wrap (88 px tall, its label
in the display face at 32 px) on software, 640 px wide and 72 px tall
on product and service (a slab that wide reads blunt on a clinic).

**At 390.** The button full width, 48 px tall with an 18 px label.

**Copy.** Example form: "Plan next week's rota in ten minutes" /
"Start free trial" / "Free for 14 days. No card needed."

**Mistakes.** A second button; the big button anywhere else on the page;
a ground behind it.

## footer-statement

**Job and use.** The close and the footer as one designed slab on the
page's lit ground (sand, sky, sage, or painting): one big line, one
full-width button, then the columns. Tech only.

**At 1440.** The closing footer is inset 8 px from the window's sides
and bottom with large corners. The close as close-type's, 96 px to the
columns, the legal row.

**At 390.** Full bleed, square corners.

**Mistakes.** A second big button; an effect on it.

---

## Name index: the remaining recipes

The recipes below are named here so a plan can cite them. They are
name-only until a page first needs one: write the full recipe in the
same six-part format above (job, 1440, 390, copy, visual and motion,
mistakes) and land it in this file with the page that proved it.

**Navigation:** nav-mega (the company's map one hover away: link
columns and one picture card in the panel) · nav-cards (two to four
products as picture cards) · nav-centre (the words in the middle of the
bar) · nav-split (a place: the name in the middle, three short words on
the left, the main action on the right).

**Proof:** logo-row (real customer logos docked under the hero, at most
96 px, still) · quote-stat (a named quote beside one backing number) ·
customer-proof-row (three named customers, one measured result each).

**Features:** product-statement (one plain paragraph, then the product
in one wide picture with three facts) · features-2x2 (four features of
equal weight, each with its own small working visual) ·
split-text-left (one thing the product does, beside a picture that shows
exactly that) · tabs-tour (software only: three to six jobs, one at a
time, click only) · chapter (one feature area in depth: paragraph, link,
wide frame, four feature names) · steps (three real steps, each result
shown).

**Photographs, rooms, services, people:** photo-band (one photograph
across the screen as a layer, a headline on its calm, dark part) ·
photo-pair (two photographs side by side) · line-up (the models or
sizes of a product, picture first, each with a price from) ·
rooms-list (rooms, cabins, or studios to rent) · services-list (what a
clinic, firm, or trade does, each service with one line and a price
from, beside one photograph) · peek-list (a short list beside one
photograph that changes to the row under the pointer) · people-row (the
people a client will meet, a portrait each).

**Sections for a kind of content:** integrations-grid (which tools the
product works with, by their real full-colour icons) · calendar-frame
(the dates the product deals with, on the client's real month) ·
timeline-rail (four dated moments in order on one line) · menu-in-type
(a menu or price list in readable type beside a photograph) ·
visit-map (where the place is, when it opens, how to get there) ·
booking-form (the one task of a place or service page: send a booking
request) · client-slots (the client's own trailer, key art, screenshots,
CAD renders, exploded model, or motion video, each in a frame that reads
finished now and takes the client's file later).

**Price and questions:** pricing-two (a free and a paid plan, or two
fixed prices) · comparison-table (plans or models, row by row) · faq
(the buyer's last questions, every answer open).

**Closes:** close-photo (the main action beside a photograph of the
place or the product in use; always the close on a place) · close-word
(the h2 and the button, then the client's name set across the wrap in
the display face).

**Footers:** footer-columns (the quiet footer on the base ground) ·
footer-dark (a dark ground, the name set large, the link columns) ·
footer-visit (a place's or a local firm's footer: where it is, set
large, with the way there and the hours).

**Place compositions** (from the place plan; each takes a different
arrangement of the same photographs, neighbours never the same): bleed
(one photograph across the whole viewport, 1440 by 560 px) · pair (two
photographs on span-6, one ratio) · trio (three photographs on span-5,
span-4, and span-3, tops on one line) · strip (four 1:1 details on
span-3, or six on span-2) · tall-small (a tall 4:5 photograph on span-6
left, the h2 and a small 1:1 on span-5 right) · wall (a wall of
photographs from line to line, gap 0 or 2 px) · story (6/6: text left,
one 4:3 photograph of people at work right).

---

## Recipe checklist (before handover)

1. Each section on the page cites one recipe in the plan, by name.
2. Every recipe's numbers hold at 1440 and at 390 px; no section is a
   third screen.
3. No recipe is used twice in a row; a card layout appears at most
   twice a page.
4. Every photograph, quote, customer, and figure in a recipe comes from
   the brief; nothing is invented to fill a recipe's slot.
5. Source-system class names were translated into the project's own
   tokens and classes; no source stylesheet was imported.
