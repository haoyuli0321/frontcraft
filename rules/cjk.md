# CJK — Chinese, Japanese, Korean type and copy

Normative. Read this file before building any page whose primary copy
is Chinese, Japanese, or Korean, and before adding a CJK section to a
Latin page. Every rule is a checkable assertion: a number, a list, a
count, or a grep.

Precedence: for CJK text this file overrides the Latin values in
`rules/design-tokens.md` §2.1 (body line length, display tracking),
§2.3 (line-height, tracking, label weight), §2.4 (font-loading
budget), and the English lists and word budgets in `rules/copy.md`
(C01 word count, C04 verb list, C06 budgets, C08 ban words and stock
lines). Everything else stands: the 32 bans, token discipline,
contrast, motion, and copy.md C02, C03, C05, C07, C09–C14 apply to a
CJK page unchanged. A mixed page applies this file to its CJK text
and the Latin rules to its Latin text; where they meet (K05, K07),
this file governs the join.

Conventions, as in `rules/copy.md`:

- **Rule ID:** `K01`–`K12` (C is taken by copy). Cite the ID in
  review comments (`K04: negative tracking on a Chinese heading`).
- **Detect:** a command that can be run, or a count with a numeric
  threshold.
- **Why:** one concrete mechanism. No taste claims.
- **Replacement:** exact values, lists, or counts.
- **Bad vs Good:** real copy or CSS that could ship. Good examples
  use only facts a brief could give; they illustrate the move, never
  lines to paste into a page whose brief lacks their facts.
- **Counts:** a FAIL threshold blocks the gate. A WARN threshold
  means fix it, or keep it and say why in the review note.
- **Scope:** K01–K09 are typography for all three languages, with
  per-language values where they differ. K10–K12 are copy: the ban
  lists and budgets are written for Chinese; Japanese and Korean get
  their own notes in K12 and do not inherit the Chinese lists.

---

## K01 — Declare the language; one script, one stack

**Detect:** read the `lang` attribute on `<html>` (and on any section
whose language differs from the page). Grep for a missing or generic
value.

```bash
grep -rhoE '<html[^>]*>' index.html src/ --include='*.tsx' | head -5
# Must carry lang="zh-CN" | "zh-TW" | "zh-HK" | "ja" | "ko" (or the page's Latin lang)
```

**Why:** `lang` selects the glyph variants, line-breaking rules, and
screen-reader voice. Han unification means one code point renders as
different glyphs in Chinese and Japanese fonts （骨， 直， 令）; without
`lang`, the browser guesses from the font stack and a Japanese page
can render Chinese glyph forms. Line-start prohibitions (K05) and
hyphenation also key off `lang`.

**Replacement:** `<html lang="zh-CN">` for Simplified, `zh-TW` or
`zh-HK` for Traditional, `ja`, `ko`. A CJK section inside a Latin
page carries its own `lang` on the section element. Never one
generic "CJK" stack serving all three languages from one token: the
token records the page's language stack (K06), and a second language
on the same page gets a second token or a scoped override. The page
`<title>` and meta description are written in the page language, not
left in English.

**Bad vs Good:**

```html
<!-- Bad — K01: no lang; glyphs and line breaking are guessed -->
<html>
<!-- Bad — K01: English title over a Chinese page -->
<title>Pricing — Acme</title>

<!-- Good — K01 -->
<html lang="zh-CN">
<title>价格 — 明州记账</title>
```

---

## K02 — Line length: 30–40 CJK characters, measured in em

**Detect:** read the body measure in the token file or component.
Count characters per line on the 1440px screenshot.

```bash
grep -rnE 'max-w-(prose|3xl)|max-width:\s*[0-9.]+(ch|px)' src/ --include='*.tsx' --include='*.css'
# On a CJK page every hit on body copy is a suspect: the measure must be in em (below)
```

**Why:** a CJK glyph advances a full em, roughly twice a Latin
character. The Latin body measure (45–75ch) set in `ch` is wrong
twice over: `ch` is the advance of "0" in the Latin font, about
0.5em, so `65ch` admits about 32 CJK characters only by accident,
and the count shifts with the Latin fallback. Set the measure in
`em` and it counts CJK characters directly, in any font.

**Replacement:**

| Text | Characters per line | Measure |
|---|---|---|
| Body, article, marketing paragraph | 30–40, target 35 | `max-width: 35em` |
| Card body, form help, list description | 24–36 | container width; cap at `36em` |
| Table descriptive cell | 16–28 before wrap | column `min-width` in em |
| Heading h1/h2 | one line preferred, 2 max | set by K11 character budget |
| Dense UI row label | no measure; truncate with title | — |

At 16px body, 35em is 560px. A two-column layout whose text column
is wider than 40em at 1440px is a layout error, not a reason to
widen the measure: narrow the column or add the figure the brief
gives. At 390px, 16px type fits about 22 characters per line; that
is correct — never shrink body type below the ramp to chase the
30-character floor on mobile. Korean body may run 28–38 (word
spacing consumes width); Japanese 30–40 as Chinese.

**Bad vs Good:**

```css
/* Bad — K02: Latin measure copied over; line count depends on the Latin fallback */
.prose { max-width: 65ch; }

/* Good — K02: 35 CJK characters per line in any font */
.prose { max-width: 35em; }
```

---

## K03 — Line-height: body 1.65–1.8, headings 1.3–1.45

**Detect:** read line-height values on CJK text roles in the token
file and components. Unitless only (§2.3 stands).

```bash
grep -rnE 'leading-(none|tight|snug)|line-height:\s*1\.[0-4]' src/ --include='*.tsx' --include='*.css'
# Every hit on wrapping CJK text is a failure; single-line UI chrome is the only exception
```

**Why:** CJK glyphs fill the em square with no ascender/descender
whitespace to borrow. Latin body leading (1.5) sets Chinese lines
visually on top of each other; the eye loses the line on the return
sweep. The denser the strokes, the more leading the line needs.

**Replacement:**

| Role | Line-height |
|---|---|
| Body 16–18px | 1.7–1.8 (default 1.75) |
| UI body / description 14px | 1.6–1.7 |
| Caption, footnote, table cell | 1.5–1.6 |
| Heading 22–36px | 1.3–1.45 |
| Display / hero 48–64px | 1.25–1.35 |
| Button, nav item, single-line label | 1.4–1.5, or fixed height with flex centring |

`leading-none` on CJK text is banned outright, including hero
headings: the glyph box already touches the line box, and several
system fonts clip or crowd at 1.0. Paragraph separation is a margin
of 0.75–1em, never a first-line indent and never both; the 2em
indent belongs to print and to long-form article templates that
choose it as their one convention. Body text is left-aligned;
`text-align: justify` is allowed only in long-form article body,
where Latin words and numerals inside the line are few — justified
UI or marketing copy opens rivers around every Latin run.

**Bad vs Good:**

```tsx
// Bad — K03: Latin leading on Chinese body; lines crowd
<p className="text-base leading-6">…</p>          {/* 1.5 */}
<h1 className="text-5xl leading-none">…</h1>      {/* glyphs touch the line box */}

// Good — K03
<p className="text-base leading-[1.75]">…</p>
<h1 className="text-5xl leading-[1.3]">…</h1>
```

---

## K04 — Tracking: never negative on CJK

**Detect:** grep negative tracking in files that contain CJK copy.

```bash
grep -rnE 'tracking-\[-|letter-spacing:\s*-' src/ --include='*.tsx' --include='*.css'
# On CJK text every hit fails. Latin display text on the same page keeps S09 values.
```

**Why:** negative tracking works on Latin display type because
letterforms have sidebearings to give up. CJK glyphs are set on a
full-em grid with the ink already near the cell edge; pulling them
together makes strokes collide and reads as a rendering error, not
as tight display type. S09's −0.02/−0.03em does not apply to CJK
text at any size.

**Replacement:** body and headings `letter-spacing: 0`. Short labels
may open up: nav items and buttons 0 to +0.05em; a small label above
a heading (the CJK form of the S04 eyebrow — max 1 per page, K11)
+0.05 to +0.1em. Letter-spacing adds space after the last character
too, so a centred tracked label sits half a step left of centre:
compensate with `text-indent` equal to the tracking, or
`padding-left` on the centred box. Spacing every character of a
heading or nav item out to fill a width （产 品 特 点） is banned; it
is the eyebrow tell in CJK form.

**Bad vs Good:**

```tsx
// Bad — K04: Latin display tracking on a Chinese heading
<h1 className="text-5xl tracking-[-0.03em]">给小餐馆的排班表</h1>

// Good — K04: tracking 0; the size step does the work
<h1 className="text-5xl">给小餐馆的排班表</h1>
```

---

## K05 — Punctuation, spacing, and line breaking

**Detect:** grep shipped copy for half-width punctuation inside CJK
sentences, spaces after full-width punctuation, and ASCII ellipsis
or dash runs.

```bash
LC_ALL=C.UTF-8 grep -rnP '\p{Han}[,.;:!?)]|[。；：，] |\p{Han}\.\.\.' src/ --include='*.tsx'
# 0 matches required in CJK sentences. Latin runs, code, numbers, URLs keep half-width.
```

**Why:** full-width punctuation carries its own half-em of white
space inside the glyph cell. A half-width comma after a Chinese
character leaves a visible hole; a space after 。 doubles the gap.
Both read as typesetting nobody checked.

**Replacement:**

- Inside a CJK sentence, punctuation is full-width: ，。；：？！、（）《》「」『』“”‘’——……. Half-width forms stay inside Latin runs, code, numbers, and URLs: `React 19, TypeScript` keeps its comma; the sentence around it takes 。.
- No space after full-width punctuation, and none before it.
- Quotes by locale: zh-CN “”‘’, zh-TW and ja 「」『』, ko “” or 「」. Book and work titles take 《》 in Chinese. Ellipsis is …… (two U+2026), never `...`. A Chinese dash is —— (two em dashes), never a single —. Exclamation marks: 0 in body copy, as C08; a heading does not need ！ to be a heading.
- Latin/CJK spacing （盘古之白）: one thin gap between a CJK character and an adjacent Latin word or number: `使用 React 19 构建`, not `使用React19构建`. Prefer CSS over typed spaces: `text-autospace: ideograph-alpha ideograph-numeric` as progressive enhancement where supported. If the project does not use `text-autospace`, type one space in copy. Never both — typed space plus autospace doubles the gap. Record the choice in the token file header. Japanese takes the same gap around Latin runs; Korean already spaces words, and the gap applies at the same joins.
- No gap between a number and a CJK measure word or unit: `3个`, `299元`, `38%`. One space before a Latin unit symbol: `50 kg`, `120 ms`. No gap inside a version or model number: `v2.4`, `iPhone 16` keeps the space its name carries.
- Line breaking: closing punctuation （。，、；：？！）》」』%) never starts a line; opening punctuation （（《「『) never ends one. Browsers enforce this from `lang` (K01); Japanese body also sets `line-break: strict`. `word-break: break-all` on CJK prose is banned — it breaks Latin words and numbers mid-run; `overflow-wrap: anywhere` is for IDs and URLs only. Korean headings and short labels set `word-break: keep-all` so lines break at spaces, not mid-word; Korean body keeps the default.
- Punctuation compression and hanging are progressive enhancement, never load-bearing: `text-spacing-trim: trim-start` where supported trims the half-em at line starts; `hanging-punctuation: first allow-end` where supported hangs closing punctuation into the margin. The untrimmed rendering is the fallback, not a failure — the same standing as `text-box` trim in §2.3. Japanese headings may add `font-feature-settings: "palt"` for proportional punctuation; body text does not.

**Bad vs Good:**

```text
Bad — K05: half-width punctuation, typed gaps in the wrong places
  "使用React19构建,部署只要60秒. 价格是299 元起!"

Good — K05: full-width punctuation, gap at the Latin join only
  "使用 React 19 构建，部署只要 60 秒。价格 299 元起。"
```

---

## K06 — Fonts: system stack first, webfont by exception

**Detect:** read the `--font-*` tokens. Every token names its stack,
source, and licence (S30); a CJK webfont names its subsetting and
byte budget.

```bash
grep -rnE -- '--font-(display|sans|mono):' src/ --include='*.css'
grep -rnE 'fonts\.googleapis|@font-face' src/ --include='*.css' --include='*.html'
# A CJK family in the second grep needs the exception record below, or it fails
```

**Why:** a full CJK family is 8–16 MB per weight before subsetting,
against a few tens of KB for Latin. The system fonts already on the
reader's machine are good — PingFang, Hiragino, Apple SD Gothic Neo
— and cost zero bytes and zero layout shift. A downloaded CJK body
font spends the whole performance budget to look the same.

**Replacement:** the Latin family from the preset comes first in the
stack (it sets Latin glyphs and digits), then the system stack for
the page language, then the generic. Record the stack in
`tokens.css` with the S30 comment; a system stack records
`system stack, no download` as its source.

```css
:root {
  --font-sans: "Inter", "PingFang SC", "Hiragino Sans GB",
    "Microsoft YaHei", "Noto Sans SC", sans-serif;
  /* body/UI · Inter: Google Fonts, SIL OFL · CJK: system stack, no download */
  --font-display: "Fraunces", "Songti SC", "STSong",
    "Noto Serif SC", serif;
  /* display >= 28px · Fraunces: Google Fonts, SIL OFL · CJK: system stack */
}
```

System stacks by language (sans / serif):

| Lang | Sans | Serif |
|---|---|---|
| zh-CN | PingFang SC, Hiragino Sans GB, Microsoft YaHei | Songti SC, STSong, SimSun (display sizes only) |
| zh-TW | PingFang TC, Microsoft JhengHei | Songti TC, PMingLiU |
| ja | Hiragino Sans, Yu Gothic UI, Yu Gothic, Meiryo | Hiragino Mincho ProN, Yu Mincho |
| ko | Apple SD Gothic Neo, Malgun Gothic | AppleMyungjo, Batang |

Named open families, when a webfont is justified: Noto Sans/Serif
CJK (Google, SIL OFL 1.1) and Source Han Sans/Serif (Adobe, SIL
OFL) are the same design under two names — pick one naming per
project, in the language variant (SC/TC/JP/KR), never the pan-CJK
file. LXGW WenKai 霞鹜文楷 (SIL OFL) is a kai-style face for display
headings, pull quotes, and short editorial accents; it is not a UI
or body face. Sarasa Gothic 更纱黑体 (SIL OFL) pairs CJK with a
monospace Latin for code-adjacent UI. Every one is recorded with
source and licence exactly as §2.4 requires; "free download" is not
a recording.

Weights on a system stack: 400 body, 600 headings. Weight 500 is
banned for CJK labels and buttons on a system stack — Microsoft
YaHei and Malgun Gothic ship 400 and 700 only, so 500 renders as
synthesised smear on Windows while looking correct on the
developer's Mac. Labels take 400 or 600. A loaded webfont that
actually ships 500 lifts the ban for that family. SimSun and
NSimSun are banned below 18px: thin strokes and bitmap-era hinting
fall apart at UI sizes. Faux italic is banned on CJK text — the
fonts have no italic, and the browser's shear is a defect, not
emphasis; emphasise with weight or a `border-b` rule.

Loading budget exception (overrides §2.4 for CJK): the system stack
counts as 0 loaded families. A CJK webfont is allowed only as a
display/brand face, subset to the glyphs the page actually sets,
at most 120 KB per weight after subsetting, `font-display: swap`,
preloaded only when it sets the hero heading. Body text never waits
on a CJK webfont. The one alternative is a unicode-range sliced
service (Google Fonts serves Noto CJK this way): it counts as 1
family against the §2.4 budget of 3, the transferred total for a
typical page stays under 400 KB, and the font-file count exception
is recorded in the token header, because slicing downloads dozens
of small files by design. An unsubset CJK `@font-face` fails
outright.

**Bad vs Good:**

```css
/* Bad — K06: full family download for body text, no record */
@font-face { font-family: "Noto Sans SC"; src: url("/fonts/NotoSansSC-Regular.otf"); }

/* Good — K06: system stack for body; subset display face with its record */
--font-sans: "Inter", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
/* body/UI · Inter: Google Fonts, SIL OFL · CJK: system stack, no download */
--font-display: "LXGW WenKai", "Kaiti SC", "KaiTi", serif;
/* display · LXGW WenKai subset, 84 KB, hero glyphs only · GitHub release, SIL OFL */
```

---

## K07 — Numerals and Latin mixing

**Detect:** read every number on the page against the forms below.
Grep for full-width digits and mixed forms.

```bash
LC_ALL=C.UTF-8 grep -rnP '[\x{ff10}-\x{ff19}]' src/ --include='*.tsx'
# Full-width digits ０-９: 0 matches in UI and data
```

**Why:** numbers are where a CJK page shows whether it was typeset
or pasted. Full-width digits, a Chinese numeral inside a price, or
12,000 in prose where a reader expects 1.2万 each mark the page as
translated rather than written.

**Replacement:**

- Data, prices, dates, versions, counts in UI: Arabic numerals.
  Chinese numerals stay in idioms and approximations （三五天，一二）
  and formal documents （壹佰元整 is a legal form, not page copy).
  Never both in one number: `3百元` fails.
- Prose large numbers take 万/亿： `1.2万人`, `3.5亿元`. Tables and
  dashboards take full digits with thousands separators from five
  digits: `12,480`. One form per surface; a KPI card is a table,
  not prose.
- Percent attaches: `38%`. Currency takes one form per page: `¥299`
  or `299元`, never both. ¥ alone is ambiguous between yuan and yen
  — on a page read in both countries, write the unit out.
- Discounts state one system: `8折` or `直降20%`. 8折 is 20% off;
  converting it to "8% off" is the classic error and fails review.
- Dates: `2026年12月13日` in prose, `2026-12-13` in tables and
  logs. `12/13` is banned — it reads as 13 December in one locale
  and 12 in another. Times: `09:30` in UI, `上午9:30` in prose, one
  convention per page.
- Ranges: en dash in tables and UI (`30–40`), 至 in prose
  （三十至四十岁 or 30至40岁）. A tilde (`30~40`) is chat register,
  not page copy.
- Digits come from the Latin family in the stack (K06), which is
  what makes `font-variant-numeric: tabular-nums` work in tables;
  if digits render in the CJK font's proportional forms, the stack
  order is wrong.
- Latin words inside CJK text keep their official case: `iPhone`,
  `macOS`, `React`. ALL-CAPS Latin for emphasis inside a CJK
  sentence is banned; the size and weight steps already exist.
  Product and company names are not translated, spaced out, or
  given Chinese punctuation inside the name.

**Bad vs Good:**

```text
Bad — K07: full-width digits, mixed numeral systems, ambiguous date
  "已有１２,０００家门店在用，活动价3百元，截止12/13。"

Good — K07: prose form for the count, one currency form, full date
  "已有 1.2 万家门店在用，活动价 300 元，截止 12 月 13 日。"
```

---

## K08 — Vertical text: one accent, never body

**Detect:** grep `writing-mode` in source; count vertical elements
per viewport on the screenshots.

```bash
grep -rn 'writing-mode' src/ --include='*.tsx' --include='*.css'
```

**Why:** vertical setting （縦書き/直排） is a real editorial device in
Japanese and Chinese print, and on the web it is exactly one device:
a spine label, a section marker, a line of poetry. Set body copy
vertically and every Latin word, number, and form control fights
the column.

**Replacement:** at most 1 vertical element per viewport, at most
12 characters, display or label role only — never body, UI, forms,
or tables. `writing-mode: vertical-rl` with `text-orientation:
mixed` (Latin runs rotate, CJK stays upright); `upright` only for a
short all-CJK label. Full-width punctuation (K05) rotates correctly
in vertical setting; half-width punctuation does not, which is one
more reason K05 is not optional. Korean pages do not use vertical
text. A vertical element is decorative structure: it carries
`aria-hidden` when it repeats a heading, and the heading it repeats
exists in horizontal text.

**Bad vs Good:**

```tsx
// Bad — K08: a whole feature list set vertically
<ul className="[writing-mode:vertical-rl]">…</ul>

// Good — K08: one spine label beside the section it names
<span aria-hidden className="[writing-mode:vertical-rl] tracking-[0.1em]">排班</span>
```

---

## K09 — IME input: composition is not submission

**Detect:** read every Enter handler, search input, and validator on
the page for a composition guard. Test one form with a Chinese,
Japanese, or Korean IME before handover.

```bash
grep -rnE "key === 'Enter'|onKeyDown|composition" src/ --include='*.tsx'
# Every Enter handler needs an isComposing guard; composition handlers are the good sign
```

**Why:** during IME composition, Enter confirms the candidate — it
does not submit the form, send the message, or run the search. A
handler that cannot tell the difference submits half-typed text,
and every CJK user hits it in the first minute.

**Replacement:**

- Every Enter-to-submit/search/send handler checks
  `event.nativeEvent.isComposing` (and ignores `keyCode === 229`)
  before acting. The same guard covers keyboard shortcuts: a
  shortcut never fires mid-composition.
- No validation, reformatting, uppercasing, trimming, or masking
  runs on `onChange` while composing; format on `compositionend`
  or blur. Search-as-you-type debounces from `compositionend`, not
  from each keystroke of pinyin or kana.
- `maxLength` counts composed characters, and the counter the user
  sees counts the same thing; test the limit with an IME, not only
  with Latin input.
- Inputs stay 16px on mobile (§2.3); CJK placeholder copy is a
  format example in local form (`138 0000 0000` for a mainland
  mobile, grouped 3-4-4), never an instruction sentence (C11).

**Bad vs Good:**

```tsx
// Bad — K09: Enter during composition submits the half-typed query
onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}

// Good — K09: composition Enter confirms the candidate, nothing else
onKeyDown={(e) => {
  if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit();
}}
```

---

## K10 — Chinese ban list: 39 FAIL terms, 23 WARN terms, stock lines

**Detect:** grep shipped copy for each list. One tier-1 match is a
FAIL. One tier-2 match is a WARN: fix it, or keep it and say why in
the review note. Matching is by substring — Chinese has no word
boundaries to anchor on — so 极致 also catches 极致体验 and
极致性能， and 生态闭环 is reported once, as tier 1, not again as
the tier-2 闭环 inside it.

```bash
# Tier 1 — 0 matches required
grep -rnE '赋能|一站式|极致|重新定义|生态闭环|颠覆|引领|匠心|沉浸式|全场景|多维度|抓手|打法|组合拳|护城河|颗粒度|流量池|品效合一|降本增效|重磅|震撼|惊艳|破圈|种草|保姆级|干货|未来已来|开启新篇章|砥砺前行|不忘初心|臻选|尊享|卓越|非凡|黑科技|神器|遥遥领先|yyds|绝绝子' src/ --include='*.tsx'
# Tier 2 — WARN each match; keep only with a reason in the review note
grep -rnE '打造|助力|闭环|调性|对齐|触达|场景化|智能化|数字化|全链路|私域|心智|天花板|旗舰|标杆|奢华|高级感|氛围感|仪式感|松弛感|宝藏|颜值|丝滑' src/ --include='*.tsx'
# Stock constructions — 0 matches required
grep -rnE '不(仅|只是)[^。]{1,30}(更|而是|而且)|无论你(是|在)|告别[^，。]{1,20}拥抱|为[^，。]{1,12}而生|在[^，。]{1,16}的今天|随着[^，。]{1,16}的发展|不二之选|您身边的[^，。]{1,10}专家|专注[^，。]{1,16}只为|触手可及|(一键|轻松)搞定|开启[^，。]{1,12}新时代|值得信赖|全新升级' src/ --include='*.tsx'
```

**Why:** each tier-1 term stands in for a fact the page does not
have: 赋能 for what the product does, 一站式 for the list of things
it covers, 极致 for the number, 匠心 for the process, 降本增效 for
the measured saving. They are the Chinese form of C08's ban words,
and they date the same way — a page with three of them reads as
written to a template before the first sentence ends. Tier-2 words
are ordinary Chinese with a marketing use and a plain use; the WARN
exists because 打造一把椅子 (a chair, made) and 对齐 in a design tool
(alignment, literal) are not tells, while 打造极致体验 is two.

**Replacement:** tier 1, 39 terms, banned in shipped copy:

赋能、一站式、极致（含极致体验、极致性能）、重新定义、生态闭环、颠覆、引领、匠心、沉浸式、全场景、多维度、抓手、打法、组合拳、护城河、颗粒度、流量池、品效合一、降本增效、重磅、震撼、惊艳、破圈、种草、保姆级、干货、未来已来、开启新篇章、砥砺前行、不忘初心、臻选、尊享、卓越、非凡、黑科技、神器、遥遥领先、yyds、绝绝子。

Literal uses stay, as in C08, kept through a recorded waiver: 种草
on a gardening page where seeds are planted, 护城河 on a castle tour
where the moat is the attraction, a client's own registered name
where the logo writes it. The waiver names the literal fact; "the
client likes the word" is not a waiver.

Tier 2, 23 terms, WARN — keep only where the plain meaning is the
one on the page:

打造、助力、闭环、调性、对齐、触达、场景化、智能化、数字化、全链路、私域、心智、天花板、旗舰、标杆、奢华、高级感、氛围感、仪式感、松弛感、宝藏、颜值、丝滑。

The plain uses that survive review: 全链路追踪/全链路监控 as a
category name in observability, 私域部署 in enterprise software,
心智障碍 in a medical context, 对齐 as the alignment operation,
旗舰店 as a shop's actual format, 天花板 as a ceiling. The
marketing uses do not: 助力增长， 打造品牌， 占领用户心智，
行业天花板， 旗舰级体验， 高级感拉满.

Stock constructions, 14 patterns, banned: 不仅……更…… /
不只是……更是…… (the "not only / not just" frame), 无论你是……
还是……, 告别……拥抱……, 为……而生， 在……的今天， 随着……的发展，
……的不二之选， 您身边的……专家， 专注……只为……, 触手可及，
一键搞定 / 轻松搞定， 开启……新时代， 值得信赖， 全新升级. One
more is a WARN in headings: 让……更美好/更简单/更高效 as the hero
line — the sentence fits any product, so it names none.

Residue and shapes from C08 apply in Chinese form: 好的！/希望对你
有帮助 (chatbot lines), 【公司名称】 bracketed stand-ins, Latin
filler, template tokens. The -ing rider's Chinese form is the
trailing purpose clause tacked onto a fact (，让每一次出行都安心） —
cut it or promote it to a sentence with a fact in it. Dead
metaphors: 生态 (unless it is biology), 赛道， 风口， 红海/蓝海，
下半场， 增量/存量 as nouns for customers. Name the thing.

**Bad vs Good:**

```text
Bad — K10: four tier-1 terms, one stock line, no fact
  "一站式赋能餐饮行业，打造极致体验，重新定义排班。"

Good — K10: the facts the ban words stood in for
  "给小餐馆的排班表。员工在手机上换班，店长确认后自动更新考勤。
  杭州 214 家门店在用，2026 年 11 月统计。"
```

---

## K11 — Chinese CTA, headings, and character budgets

**Detect:** list every button and link-button label; check each
against the verb list and the banned labels. Count characters per
element and per screen from the rendered page.

```bash
# Banned button labels — 0 matches required (exact label text)
grep -rhoE '<(button|a)[^>]*>[^<]{1,30}</(button|a)>' src/ --include='*.tsx' \
  | grep -E '>(了解更多|查看更多|了解详情|点击这里|点击查看|立即体验|开启之旅|立即行动|马上抢购|探索|发现|更多)</'
# Every label, for the verb check and the character count
grep -rhoE '<(button|a)[^>]*>[^<]{1,30}</(button|a)>' src/ --include='*.tsx' | head -40
```

**Why:** C04's rule is verb plus object; Chinese does it in fewer
characters, which makes the vague label even emptier — 了解更多
names no action and no object, and two of them on one page are
indistinguishable in a screen reader's link list. Word budgets do
not transfer either: one English word carries about as much as
1.6–2 Chinese characters, so C06's counts are re-based in
characters below.

**Replacement:** a button label is verb + object in 2–6 characters:
预约看房、下载报告、开始试用、查看价格、报名课程. Page-action
verbs: 预约、购买、订购、下单、下载、查看、开始、试用、加入、订阅、申请、报名、注册、联系、咨询、比较、查找. Interface verbs
(C11): 保存、删除、取消、确认、提交、发送、添加、编辑、导出、导入、登录、退出. A destructive confirmation names its object:
删除项目， never a bare 确认； the 确定/取消 dialog pair is the one
standing exception, because it is the platform convention. A bare
noun is allowed where the link opens that thing （价格、房型、菜单）.
Banned labels, 12: 了解更多、查看更多、了解详情、点击这里、点击查看、立即体验、开启之旅、立即行动、马上抢购、探索、发现、更多.
查看详情 is a WARN: in a dense list row whose row already names the
object it is unambiguous; anywhere else it becomes 查看 + object
（查看订单、查看房型）. No exclamation mark in a button. Scarcity
claims （仅剩3件、今日特价） are numbers and follow S07: true,
sourced, or deleted.

Headings name the category in the buyer's word: 记账应用， not
财务数字化解决方案； 解决方案 is banned as a category noun unless
the brief sells one by that name. The h1 is 6–16 characters naming
category plus buyer or place （给小餐馆的排班表， 7 字）. A four-
character slogan is not a section heading: 品质生活、智享未来、
匠心品质 fail C03 in Chinese form — the heading must contain a noun
that names a thing on the page （价格、房型、排班规则）. One brand
line per page at most, never the h1 (C01). The spaced-out label
above every heading （产 品 特 点） is S04's eyebrow: max 1 per page,
tracking at most +0.1em (K04), and a section that needs a label to
say what it is has the wrong heading.

Character budgets replace C06 word budgets. Count CJK characters;
a Latin word counts as 2, a number as its digit count. Budgets are
recommended values: over budget is a WARN to justify, as in C06.

| Element | Budget |
|---|---|
| H1 | 6–16 字， category + buyer/place |
| Hero sub-line | 20–45 字， one to two sentences, mechanism + benefit |
| Section heading | 4–12 字， at most two lines |
| Under a heading | 15–40 字 |
| Card title / card body | ≤ 10 字 / ≤ 40 字， one concrete detail |
| Button | 2–6 字， verb + object |
| Nav item | 2–4 字 |
| Paragraph | ≤ 3 sentences, ≤ 120 字； sentence ≤ 40 字 preferred, at most 3 comma clauses before 。 |
| Per screen at 1440px | product 80–110 字， place 75 字， service 60 字， tech 110–150 字 |
| Whole page | 800 字 recommended; 1600 字 outer ceiling, 801–1600 WARN |

Cut in C06's order when a screen runs over: a second sentence under
a heading, card bodies to one sentence, a fourth card, a list a
fragment already shows.

**Bad vs Good:**

```tsx
// Bad — K11: no verb, no object; pressure instead of information
<button>了解更多</button>
<button>立即体验！</button>

// Good — K11: verb + object, 4 characters each
<button>查看价格</button>
<button>开始试用</button>
```

```text
Bad — K11: four-character slogan as a section heading, no noun
  "智享未来"

Good — K11: the heading names what the section holds
  "排班规则"
```

---

## K12 — Translated syntax, and Japanese/Korean copy notes

**Detect:** grep the constructions below; read one paragraph aloud.
A sentence that only parses as English with Chinese words in it
fails.

```bash
grep -rnE '致力于|旨在|值得注意的是|总的来说|综上所述|被[^，。]{1,10}所|通过[^，。]{1,14}来|进行(优化|升级|处理|调整|管理)' src/ --include='*.tsx'
# WARN each match. Triple-的 noun phrases are read by eye: 的…的…的 in one phrase fails.
```

**Why:** the strongest Chinese tell after the ban list is syntax
carried over from English: the passive where Chinese drops the
subject, the stacked 的-phrase where Chinese splits the sentence,
the nominalised verb where Chinese just uses the verb. The words
are Chinese; the sentence is not.

**Replacement:** banned constructions in page copy: 致力于 / 旨在
(write the verb: 我们做排班表）, 值得注意的是 / 总的来说 / 综上所述
(essay scaffolding), 被……所…… passives for product claims
（被设计用来 → 用来）, 通过……来…… (state the mechanism directly),
进行 + verb （进行优化 → 优化）, 作出/做出 + noun （作出决定 →
决定）, 当……的时候 as a sentence opener, 作为…… as a sentence
opener ("As a…"), 拥有 for features （拥有强大功能 → 功能 list with
facts), 一个 + noun where the measure word carries no count
（一个解决方案 → 方案）. At most 2 的 in one noun phrase; a third
means the phrase is a sentence wearing a noun's clothes — split it.
Pronouns: Chinese drops subjects English must keep; 它/他们
appearing in every sentence is the calque showing. Long attributives
stacked before a noun （一款专为忙碌的现代都市人群设计的……) split
into a short noun plus a sentence. 是……的 emphasis once per page
at most.

Japanese copy notes. The Chinese lists do not transfer; Japanese
has its own tells. Ban in shipped copy: 革新的、次世代、シームレス、ワンストップ、圧倒的、究極の、〜を実現します as a claim with no
mechanism, 〜の未来を創る, もっと〜に as a hero line. Pick one
register per page — です・ます for consumer and product UI, である
for editorial — and never mix them in one surface. Kanji density:
body text runs roughly 30–40% kanji; a paragraph that is nearly all
kanji reads as a legal notice, one that is nearly all kana reads as
a children's book, and a chain of katakana loanwords （ソリューション
プラットフォーム） names nothing. Buttons are verb + object
（料金を見る, 申し込む, 資料をダウンロード); 詳しく見る and
こちら are the banned vague labels, the 了解更多 of Japanese.
Character budgets follow K11 with kana counting one each; line
length and leading follow K02/K03. Punctuation is 。、 full-width,
「」 for quotes, ・ between list items, no spaces between words.

Korean copy notes. The Chinese lists do not transfer. Ban in
shipped copy: 혁신적인, 차세대, 원스톱, 완벽한, 최고의 as an
unmeasured claim, 스마트한 stacked on every noun. Pick one speech
level per page — 합니다체 for formal product and B2B, 해요체 for
consumer — and hold it in errors and empty states too (C11).
Spacing （띄어쓰기) is grammar, not decoration: body text is never
letter-spaced, heading tracking stays 0 (K04), and a missing space
is a typo, not a style. Buttons are verb + object （요금 보기,
신청하기, 구매하기); 자세히 보기 and 여기 클릭 are the banned
vague labels. Character budgets follow K11; line length 28–38자
(K02), leading as K03. Large numbers in prose take 만/억
(1.2만 명), tables take full digits (K07). Dates write
2026년 12월 13일.

**Bad vs Good:**

```text
Bad — K12: passive, nominalised verb, stacked 的, no fact
  "我们的产品被设计用来通过智能化的方式来进行排班的优化处理。"

Good — K12: subject, verb, fact
  "店长排好班，员工在手机上确认。换班申请会自动检查冲突。"
```

---

## Checker integration (scripts/check.mjs)

The lists above are exact substrings, so they check the same way
C08 does: over the copy surface (string literals and JSX/HTML
text), identifiers and comments excluded. No activation condition
is needed — on a page with no CJK copy the lists match nothing by
construction. Severity follows the tier design: tier 1, stock
constructions, and banned labels are decidable from source alone
and FAIL; tier 2 needs a human to tell the plain use from the
marketing use and WARNs.

| Check | Mode | List |
|---|---|---|
| `K10-ban` | auto, FAIL | 39 tier-1 terms (K10) |
| `K10-stock` | auto, FAIL | 14 stock-construction patterns (K10) |
| `K11-cta` | auto, FAIL | 12 banned button labels, exact label text (K11) |
| `K10-warn` | semi, WARN | 23 tier-2 terms (K10) |

Matching rules: substring, case-insensitive for `yyds`; a tier-2
hit inside a tier-1 span is suppressed （生态闭环 reports once);
one finding per term per line. Literal uses are kept through the
gate's recorded waiver, not through checker exceptions. Two
candidate finders are worth adding as semi-auto WARNs when the
checker next changes: `K04` (negative tracking in a file containing
CJK copy) and `K01` (index.html with CJK copy and no `lang`, or a
`lang` that disagrees with the copy's script). Adding the four
checks above takes the registry from 34 to 38; the stated counts
in `rules/core.md`, `llms.txt`, and the README move with it.

## Checklist (run before handover)

- [ ] K01: `<html lang>` names the page language and script; CJK sections in a Latin page carry their own `lang`; title and meta in the page language.
- [ ] K02: body measure 30–40 characters in `em` (target 35); no `ch` measure on CJK body; mobile type not shrunk to chase the measure.
- [ ] K03: body leading 1.65–1.8, headings 1.3–1.45, display 1.25–1.35; no `leading-none` on CJK; paragraph margin or indent, never both; justify only in article body.
- [ ] K04: zero negative tracking on CJK text; labels 0 to +0.1em; centred tracked labels compensated; no spaced-out headings.
- [ ] K05: full-width punctuation in CJK sentences, no space after it; one Latin/CJK spacing convention, recorded; `line-break: strict` for Japanese, `keep-all` for Korean headings; no `break-all` on prose.
- [ ] K06: system stack first with S30 record; weight 500 absent on system stacks; no SimSun below 18px, no faux italic; any CJK webfont subset, ≤ 120 KB per weight, display role only, exception recorded.
- [ ] K07: Arabic numerals for data, 万/亿 in prose, separators in tables; one currency form; 8折 not converted wrong; full dates; digits tabular from the Latin family.
- [ ] K08: at most 1 vertical element per viewport, label role, ≤ 12 characters; none on Korean pages.
- [ ] K09: every Enter handler and shortcut guarded by `isComposing`; no formatting mid-composition; one form tested with a real IME.
- [ ] K10: 0 tier-1 terms, 0 stock constructions; every tier-2 match fixed or justified in the review note.
- [ ] K11: buttons verb + object, 2–6 characters, 0 banned labels; h1 6–16 characters naming the category; no four-character slogan headings; character budgets hold or WARN recorded.
- [ ] K12: 0 translated-syntax constructions; Japanese/Korean pages checked against their own lists, one register held across the surface.
