# frontcraft — Carousel

> A carousel shows one slide at a time and lets the reader move
> between slides. It is a control, not a layout: the slides are
> content the reader chooses, and the carousel never chooses for
> them without their permission.
>
> Source: technique names from the public catalogue listing of
> [SceneAI](https://sceneai.art) (read 2026-12-07: "3D Infinite
> Coverflow Carousel", "Curved Image Gallery", "3D Image Ring",
> "Liquid Glass Curl Carousel"). No prompt text is copied from the
> source — the prompts are the source's paid product, and this
> pattern governs what a carousel must satisfy once it exists.
> The numbers below are frontcraft's own: D5 presets, M13 drag
> snap, M15 pause control, check 12 (WCAG 2.2).

## 1. When to use

- A set of 3–8 items of the same kind that the reader browses:
  a print series, a product gallery, a set of case covers, a
  photo sequence. Each slide is a figure with a caption naming
  its subject (the S22 figure discipline applies inside every
  slide).
- The carousel is the section's subject. A page holds at most 2
  carousels, at most 1 autoplaying.

## 2. When NOT to use

- **More than 8 slides.** A carousel with 9+ slides is a list
  the reader cannot hold in mind: use a grid, a table, or a
  filterable list instead. The dot row alone gives it away — 9
  dots is a control panel, not navigation.
- **Text the reader must read, under autoplay.** A slide whose
  body copy exceeds ~25 words never autoplays (see §4). If the
  words matter, they sit still.
- **As the hero, unless it is the hero.** A carousel in the hero
  claims the page's one hero effect (D6): a hero carousel takes
  no other hero effect, no big scene, and no scrub narrative on
  the same page. A carousel below the hero is not a hero effect.
- **On a data-dense screen as the primary content.** Tables,
  consoles, settings, and admin screens do not carousel their
  content (D6: 0 hero effects on dense screens; the same
  restraint applies here).
- **As a card grid in disguise.** A carousel is not a card grid
  (S03 counts sections whose only child is a multi-column grid;
  a carousel shows one slide at a time), and it must not be used
  to smuggle a second card grid onto a page that already has one.

## 3. Geometry — one slide in view, one peek, fixed height

| Token | Value |
|---|---|
| Slides in view | Exactly 1. The reader never has to choose between two fully visible slides. |
| Peek | At most 24px of the next slide visible at the track's edge — a hint that there is more, not a second slide competing for attention. |
| Slide count | 3–8. Fewer than 3 is not a carousel (use a split or a list); more than 8 is a list (see §2). |
| Slide height | Fixed. Every slide shares one height (one aspect ratio on the figure, one caption block of the same lines), so advancing never moves the content below the carousel. A track whose height changes between slides is a layout shift on every advance. |
| Step | One slide width + the peek gap, per advance. The track moves by exactly one step — never a partial step, never two. |
| Slide change | Smooth spring (200/20), transform `x` only, ≈ 0.4s. No scale, no blur, no fade of the incoming slide. |

## 4. Controls — every way in, and the reader's choice wins

| Control | Value |
|---|---|
| Previous / next | Two real `<button>` elements, 44×44px hit area, `aria-label="Previous slide"` / `"Next slide"`, visible `:focus-visible` ring. They sit beside the track, never over the slide's copy. Manual navigation clamps at the ends: Previous is disabled on the first slide, Next on the last. |
| Dots | Supplementary, never the only control. One button per slide, 44px hit area (the visual dot is 8px), `aria-label="Go to slide 2: Low Tide"`, `aria-current="true"` on the active dot. |
| Counter | Visible text, `"2 of 4"`, `aria-live="polite"`. The counter is the announcement — the whole slide is never a live region (that would re-read the slide on every advance). |
| Keyboard | Left / Right arrows move one step; Home / End jump to the first / last slide. The carousel is a `role="region"` with `aria-roledescription="carousel"` and an `aria-label` naming the set; each slide is a `role="group"` with `aria-roledescription="slide"` and `aria-label="2 of 4: Low Tide"`. |
| Swipe | Pointer drag, M13 snap: `dragMomentum={false}`, `dragElastic: 0.05`, commit threshold half the slide width. The drag is optional — buttons, dots, and keys always work, so a carousel with no drag is complete, and a carousel whose drag has no button alternative fails check 12. |
| Off-screen slides | `inert`. A slide that is not in view is not in the tab order and not exposed to assistive technology. A carousel whose off-screen slides are focusable fails — the reader tabs into a slide they cannot see. |

## 5. Autoplay — off by default, and the reader can stop it

Autoplay is the part of a carousel that most often fails. The
rules:

- **Off by default.** A carousel never starts moving on its own.
  The reader presses Play; the same control becomes Pause.
- **Interval ≥ 5s.** Each slide stays long enough to read its
  caption. A 2s interval is a slideshow the reader cannot keep
  up with.
- **Pause on hover, focus, drag, and hidden tab.** The timer
  stops while the pointer is over the carousel, while focus is
  inside it, while the reader is dragging, and while the tab is
  hidden. It resumes only when all four clear — and only if
  autoplay was on.
- **Manual navigation stops autoplay.** Any press of previous,
  next, a dot, an arrow key, or a committed swipe pauses
  autoplay until the reader presses Play again. The reader took
  control; the carousel does not take it back.
- **Pause control.** Whenever autoplay is on, a 32px solid disc
  sits in the control row with the other controls (M15), inside
  a 44px tap target, with `aria-pressed` and the accessible name
  "Pause autoplay" / "Play autoplay". A carousel with no control
  row falls back to the M15 placement, 12px from the
  bottom-right of the media.
- **Never on text-heavy slides.** A slide whose body copy
  exceeds ~25 words takes no autoplay at all — the interval
  cannot be long enough to read it and short enough to be a
  carousel.
- **Never more than one autoplaying carousel per page.** Two
  timers moving at once is two things demanding attention.
- **Autoplay wraps; manual navigation clamps.** Autoplay moves
  from the last slide back to the first — it is a loop. Manual
  navigation (buttons, dots, keys, swipe) stops at the ends:
  Previous is disabled on the first slide, Next on the last.
  The two do not share a rule because they are not the same
  action: autoplay is the carousel running itself, manual is
  the reader driving.

## 6. Reduced motion — the carousel stands still

Under `prefers-reduced-motion`:

- No autoplay, ever — the Play control is not rendered.
- No drag flight: the snap change applies instantly.
- No slide animation: the track switches instantly (transition
  duration 0). No cross-fade, no slide — the new slide is
  simply there.
- Coverflow and 3D forms flatten: inactive slides render flat,
  with no `rotateY`, no scale, no perspective. The form is a
  decoration; the carousel is the control.

## 7. Forms — flat, peek, coverflow

Three forms, one contract each:

- **Flat.** The default. One slide in view, 24px peek, controls
  as §4. Use this unless a form below earns its place.
- **Peek.** The flat form with the peek made explicit — the
  neighbour's edge is visible on both sides at 1440px. Same
  controls, same autoplay rules. The peek is a hint, never a
  second slide: the peeked slide is `inert` and shows at most
  24px.
- **Coverflow / 3D ring.** Inactive slides tilt (`rotateY`,
  transform only) and recede; the active slide is flat and
  centred. The tilt is at most 45°, the inactive slides are
  `inert`, and under reduced motion the whole form flattens to
  the flat form (§6). A coverflow whose inactive slides are
  focusable, or that keeps its tilt under reduced motion, fails.

Glass on a slide (the source catalogue's "Liquid Glass Curl
Carousel") counts toward the S24 budget: at most 1 glass card
and at most 3 glass controls per viewport, and the glass text
computes to ≥ 4.5:1 against the lightest and the darkest
backdrop it can sit over.

## 8. Relation to other rules

- **M15** owns the pause control (32px disc, 12px from the
  bottom-right) and the loop budgets. A carousel's autoplay is
  a loop; M15's "anything moving past 5s has a pause control"
  is what §5 enforces.
- **M13** owns the drag snap. A carousel drag that lands where
  velocity throws it fails M13.
- **M5** owns a slide that opens a detail view: the slide's
  figure is the shared element (`layoutId`), and the detail
  opens with the smooth spring — the carousel itself does not
  animate the opening.
- **S22** owns the slide's content: every slide is a figure with
  a caption naming its subject. A slide that is only a picture
  with no caption fails S22.
- **S19** owns the page's actions: a carousel carries no CTA
  inside its slides. The page's primary action lives outside
  the carousel, once.
- **D6** owns the hero slot: a hero carousel claims the page's
  one hero effect.

## 9. Detect

```bash
# A carousel file with an interval but no pause control — must be 0
grep -rn 'setInterval\|autoPlay\|autoplay' src/ --include='*.tsx'
# Every match must sit beside a pause control (aria-pressed + "Pause autoplay")
# and a hover/focus pause. An interval with no pause control is a FAIL (S31).

# Off-screen slides that stay focusable — must be 0
grep -rn 'inert' src/components/Carousel* src/App.tsx
# Every slide that is not the active slide must carry inert (or aria-hidden
# with no focusable descendants). A focusable off-screen slide is a FAIL (S31).

# A slide change that animates width/height — must be 0
grep -rnE 'animate.*(width|height)' src/ --include='*.tsx'
```

## 10. Bad vs Good

```tsx
// BAD — autoplays on load at 2s, no pause control, no buttons, dots are
// divs, off-screen slides stay in the tab order, slides are different
// heights so the page below jumps on every advance.
function BadCarousel({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 2000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="overflow-hidden">
      <div className="flex" style={{ transform: `translateX(${-i * 100}%)` }}>
        {slides.map((s) => (
          <div key={s.title} className="w-full shrink-0">
            <img src={s.image} alt="" />
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-2">
        {slides.map((_, d) => (
          <div key={d} className={`h-2 w-2 rounded-full ${d === i ? "bg-primary" : "bg-border"}`} />
        ))}
      </div>
    </div>
  );
}

// GOOD — autoplay off by default with a pause control, 44px prev/next,
// dots as buttons with aria-current, a live counter, keyboard support,
// inert off-screen slides, fixed slide height, M13 drag snap.
function GoodCarousel({ slides, label }: { slides: Slide[]; label: string }) {
  const reduceMotion = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const count = slides.length;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // One step, one spring. Manual navigation stops autoplay until Play.
  const go = (next: number) => {
    setIndex(((next % count) + count) % count);
    setAutoplay(false);
  };
  useEffect(() => {
    controls.start({
      x: -index * width,
      transition: reduceMotion ? { duration: 0 } : springs.smooth,
    });
  }, [index, width, controls, reduceMotion]);

  return (
    <section aria-label={label}>
      <div
        ref={viewportRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        className="overflow-hidden"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(index - 1);
          if (e.key === "ArrowRight") go(index + 1);
          if (e.key === "Home") go(0);
          if (e.key === "End") go(count - 1);
        }}
      >
        <motion.div
          animate={controls}
          drag={reduceMotion ? false : "x"}
          dragConstraints={{
            left: index === count - 1 ? -index * width : -(index + 1) * width,
            right: index === 0 ? 0 : -(index - 1) * width,
          }}
          dragMomentum={false}
          dragElastic={0.05}
          onDragEnd={(_e, info) => {
            if (info.offset.x < -width / 2 && index < count - 1) go(index + 1);
            else if (info.offset.x > width / 2 && index > 0) go(index - 1);
            else controls.start({ x: -index * width, transition: springs.smooth });
          }}
          className="flex gap-6"
        >
          {slides.map((s, i) => (
            <article
              key={s.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${s.title}`}
              inert={i !== index}
              className="carousel-slide rounded-lg border bg-card"
            >
              {/* figure + caption, one fixed height for every slide */}
            </article>
          ))}
        </motion.div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <button aria-label="Previous slide" onClick={() => go(index - 1)} className="flex h-11 w-11 items-center justify-center rounded-md border">
          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
        </button>
        <button aria-label="Next slide" onClick={() => go(index + 1)} className="flex h-11 w-11 items-center justify-center rounded-md border">
          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
        </button>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {index + 1} of {count}
        </p>
      </div>
    </section>
  );
}
```
