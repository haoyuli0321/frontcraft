# Prompt enhancement — brief a builder from a DESIGN.md

Use this reference when a DESIGN.md (mode 2 of the website-rebuild
skill) is the input to a build brief. Enhance the brief *before* the
builder is called: replace vague words with professional component
terms, structure the brief, and keep theme tokens out of it.

The rule that governs this whole file: the generation brief describes
**layout, content, and structure only**. Colours, fonts, and theme
tokens live in the DESIGN.md and are applied at project level. Putting
them in the brief as well conflicts with the project-level system, so
a generation brief never contains a hex code, a font name, a palette,
or a corner-radius value. An *edit* brief is the exception: when
adjusting one existing screen, a hex code is acceptable for a precise
colour change.

## 1. Vague term → professional term

| Vague term | Enhanced professional term |
|---|---|
| "menu at the top" | "sticky navigation bar with logo and list items" |
| "big photo" | "high-impact hero section with full-width imagery" |
| "list of things" | "responsive card grid with hover states and subtle elevations" |
| "button" | "primary call-to-action button with micro-interactions" |
| "form" | "clean form with labeled input fields, validation states, and submit button" |
| "picture area" | "hero section with focal-point image or video background" |
| "sidebar" | "collapsible side navigation with icon-label pairings" |
| "popup" | "modal dialog with overlay and smooth entry animation" |
| "list of items" | "card grid layout" or "vertical list with thumbnails" |
| "picture area" (alt) | "hero section with full-width image" |

## 2. Vibe → descriptive adjectives

| Basic vibe | Enhanced description |
|---|---|
| "Modern" | "Clean, minimal, with generous whitespace and high-contrast typography." |
| "Professional" | "Sophisticated, trustworthy, utilizing subtle shadows and a restricted, premium palette." |
| "Fun / Playful" | "Vibrant, organic, with rounded corners, bold accent colors, and bouncy micro-animations." |
| "Dark Mode" | "Electric, high-contrast accents on deep slate or near-black backgrounds." |
| "Luxury" | "Elegant, spacious, with fine lines, serif headers, and a focus on high-fidelity photography." |
| "Tech / Cyber" | "Futuristic, neon accents, glassmorphism effects, and technological monospaced typography." |

## 3. Structured prompt template (new screen)

```markdown
[Overall purpose and user intent of the page]

**PLATFORM:** [Web/Mobile], [Desktop/Mobile]-first

**PAGE STRUCTURE:**
1. **Header:** [Description of navigation and branding]
2. **Hero Section:** [Headline, subtext, and primary CTA]
3. **Primary Content Area:** [Detailed component breakdown]
4. **Footer:** [Links and copyright information]
```

For an **edit** brief, be specific about what changes, in three parts:
location ("Change the [primary button] in the [hero section]..."),
visuals ("...to a darker blue (#004080) and add a subtle shadow."),
structure ("Add a secondary button next to the primary one with the
text 'Learn More'."). One edit at a time beats a long list of changes;
prefer editing for targeted adjustments over re-generating from scratch
unless the fundamental layout is wrong.

## 4. Variants

When the brief asks for variations of an existing screen, name the
count (1–5), the creative range, and the aspects, in words:

- Creative range: `REFINE` (small polish on the same layout) /
  `EXPLORE` (a clearly different take) / `REIMAGINE` (a fresh
  direction).
- Aspects: `LAYOUT`, `COLOR_SCHEME`, `IMAGES`, `TEXT_FONT`,
  `TEXT_CONTENT` — name only the aspects that should vary.

## 5. Shape descriptions — technical value → natural language

| Technical value | Natural-language description |
|---|---|
| `rounded-none` | sharp, squared-off edges |
| `rounded-sm` | slightly softened corners |
| `rounded-md` | gently rounded corners |
| `rounded-lg` | generously rounded corners |
| `rounded-xl` | very rounded, pillow-like |
| `rounded-full` | pill-shaped, circular |

Depth words: **Flat** (no shadows, colour blocking and borders);
**Whisper-soft** (diffused, light shadows for subtle lift);
**Floating** (high-offset, soft shadows for elements that appear
high above the surface); **Inset** (inner shadows for pressable or
nested elements). **Glassmorphism**: semi-transparent surfaces with
background blur and thin borders.

## 6. Adjective palettes

- **Minimal / Clean:** minimal, clean, uncluttered; generous
  whitespace, breathing room; subtle, understated, refined; simple,
  focused, distraction-free.
- **Professional / Corporate:** sophisticated, polished, trustworthy;
  corporate, business-like, formal; subtle shadows, clean lines;
  structured, organized, hierarchical.
- **Playful / Fun:** vibrant, colorful, energetic; rounded corners,
  soft edges; bold, expressive, dynamic; friendly, approachable, warm.
- **Premium / Luxury:** elegant, luxurious, high-end; dramatic, bold
  contrasts; sleek, modern, cutting-edge; exclusive, boutique, curated.
- **Dark Mode:** dark theme, night mode; high-contrast accents; soft
  glows, subtle highlights; deep backgrounds, muted surfaces.
- **Organic / Natural:** earthy tones, natural colors; warm, inviting,
  cozy; textured, tactile, handcrafted; flowing, organic shapes.

## 7. Component keywords

- **Navigation:** navigation bar, nav menu, header; breadcrumbs, tabs,
  sidebar; hamburger menu, dropdown menu; back button, close button.
- **Content containers:** hero section, hero banner; card, card grid,
  tile; modal, dialog, popup; accordion, collapsible section;
  carousel, slider.
- **Forms:** input field, text input; dropdown, select menu; checkbox,
  radio button; toggle switch; date picker, time picker; search bar,
  search input; submit button, form actions.
- **Calls to action:** primary button, secondary button; ghost button,
  text link; floating action button (FAB); icon button.
- **Feedback:** toast notification, snackbar; alert banner, warning
  message; loading spinner, skeleton loader; progress bar, step
  indicator.
- **Layout:** grid layout, flexbox; sidebar layout, split view; sticky
  header, fixed footer; full-width, contained width; centered content,
  max-width container.
- **Interaction:** smooth entry animation, slide-in; fade transition,
  cross-fade; micro-interaction, bounce effect; skeleton loader,
  shimmer effect.
- **User flows:** progressive disclosure, step indicator; expandable
  section, collapsible panel; infinite scroll, pagination; drag and
  drop, swipe gesture.

## 8. Worked example — before / after

Before (vague, unbuildable as written):

```markdown
Make a nice landing page for a coffee shop with a big photo,
a menu at the top, a list of things, and a form at the bottom.
```

After (enhanced — structure, professional terms, vibe, no theme tokens):

```markdown
Landing page for a neighbourhood coffee shop: visitors should find
the current roast, the shop hours, and the order form in one scroll.

**PLATFORM:** Web, Desktop-first

**PAGE STRUCTURE:**
1. **Header:** sticky navigation bar with logo and list items
   (Menu, Roasts, Visit, Order).
2. **Hero Section:** high-impact hero section with full-width imagery
   of the morning pour, one headline, one subtext line, and a primary
   call-to-action button.
3. **Primary Content Area:** responsive card grid with hover states
   and subtle elevations for the three current roasts; a two-column
   split with opening hours and a map note.
4. **Footer:** clean form with labeled input fields, validation states,
   and submit button for pre-orders; links and copyright information.
```

Note what the enhanced version does *not* contain: no hex code, no
font name, no palette, no radius value. The DESIGN.md carries those;
the brief carries purpose, platform, and structure.

## 9. Checks before sending the brief

- [ ] Every vague term is replaced with a professional term from §1/§7.
- [ ] The brief follows the §3 template: purpose, platform, numbered
  page structure (Header / Hero / Primary Content / Footer).
- [ ] No hex code, font name, palette, or corner-radius value in a
  generation brief (edit briefs may use a hex for one precise change).
- [ ] The brief describes what each section contains (text, images,
  calls to action) rather than how it looks.
- [ ] Interactions are named (hover states, animations, click
  behaviour) rather than left implicit.
- [ ] One edit at a time; a variant request names its count,
  creative range, and aspects (§4).
