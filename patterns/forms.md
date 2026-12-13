# frontcraft — Forms

> A form is a contract: the page asks, the reader answers, and
> every error is the page's fault to explain. Field anatomy and
> wiring live in `patterns/components.md` C2; this file is the
> behaviour contract around them — when validation runs, how
> errors are announced, what each input type must declare, and
> how much friction a destructive action earns.
>
> Sources (read 2026-12-13): the GOV.UK Design System
> (alphagov/govuk-design-system, alphagov/govuk-frontend — code
> MIT, documentation OGL 3.0; no GOV.UK branding or typeface is
> taken), Primer's form and delete patterns (primer.style), and
> Carbon's form pattern (carbon-design-system/carbon,
> Apache-2.0). Where the three disagree — validation timing,
> error-summary threshold, required marking — this file encodes
> the decision by form type instead of picking one dogma. The
> numbers are stated as frontcraft's own thresholds.

## 1. Pick the form type first

| Form type | Shape | Validation timing | Error summary |
|---|---|---|---|
| Transactional wizard | One question per page, label is the `<h1>` | On Continue/Submit only | Always, even for 1 error |
| Settings / admin form | Sections of definition-list rows (saas-dashboard skill) | Submit, then inline (§2) | ≥ 3 errors |
| Dialog form | Short, 1–6 fields, inside a Dialog primitive | Submit, then inline (§2) | ≥ 3 errors; below that, focus the first invalid field |
| Auth form | Sign-in, sign-up, OTP, password reset | Submit, then inline (§2) | ≥ 3 errors; a single credential failure is one message, never per-field blame |

One-question-per-page is the wizard option, not the universal
default: dense settings forms exist so fields can be compared,
and splitting them across pages destroys that.

## 2. Validation timing — the state machine

The default for product forms (settings, dialog, auth):

1. **Validate on submit.** Nothing is marked wrong before the
   reader has tried to send the form. Never validate on first
   render, never on keystroke, never on blur of a field the
   reader has only visited.
2. **After a failed submit, the form switches to inline
   validation.** A field that is currently invalid re-validates
   as the reader types, so the error clears the moment it is
   fixed. A field that is currently valid re-validates only
   after change **and** blur — live feedback exists to clear
   errors early, never to raise new ones mid-typing.
3. **Server validation always runs**, even when client
   validation exists. Client validation is an enhancement with
   a demonstrated need, not a replacement.
4. **Suppress native bubbles:** `novalidate` on the form. The
   browser's own validation UI is unstyleable, untranslatable
   in place, and inconsistent with the error contract in §3.
   Programmatic requiredness stays (`required` /
   `aria-required`) for assistive tech; only the native bubble
   goes.
5. **Slow validation shows progress.** If a check will likely
   take over 1s (uniqueness, address lookup), show a loading
   indicator on the field or the submit button; silence reads
   as a hang.
6. **Forgiving parsing before erroring.** Strip spaces,
   hyphens, brackets and dashes from numbers and codes; accept
   a typed prefix/suffix (`£`, `kg`) silently; accept
   unambiguous format variants (postcode with or without
   spaces, names with apostrophes and accents). An error for
   formatting the page could have normalised is a page bug.
7. **Character count is the one live exception** (§7): wasted
   writing effort is worse than early feedback.

The wizard form type keeps rule 1 permanently: validate on
Continue only, never on blur — it especially harms slower
typists to be judged mid-entry.

## 3. Errors — summary, inline, focus

- **Both, together.** On failure: an error summary at the top
  of the form **and** a message beside each bad field. The
  summary wording is **identical** to the field message; two
  phrasings of one error read as two errors.
- **Threshold by form type** (§1): wizards always summarise,
  even for exactly 1 error. Product forms summarise at ≥ 3
  errors; below that, focus and scroll to the first invalid
  field instead.
- **Focus moves to the summary** when it appears (it is
  focusable, `tabindex="-1"`); each summary item is a link
  that focuses its field. Multi-field answers (day/month/year)
  link to the first field containing an error; radio/checkbox
  groups link to the first option. No live regions for
  validation — focus management is the announcement.
- **Values survive failure.** Re-show the form with every
  entered value preserved, passing and failing. Prefix the
  page `<title>` with `Error: ` on a failed full-page submit.
- **One message per field or group**, never per individual
  checkbox/radio — validate the group. When an inline error
  leaves the DOM, its `aria-describedby` leaves with it.
- **Messages name the field and the fix**, with the numeric
  requirement where one exists: "Password must be at least 16
  characters", never "Too short"; "Enter a valid email
  address", never "Invalid input" (copy.md interface copy).
- **Caption yields to error.** If the error repeats the hint's
  information, hide the hint while the error shows; two lines
  saying one thing is noise.
- **Success is restrained.** A success message appears only
  when the reader needs extra assurance (a name is available,
  a code was sent) — never a green tick on every valid field.

## 4. Labels, hints, required marking

- **Labels ≤ 3 words, sentence case, no trailing colon.**
  Overflow goes to the hint. Labels above inputs (C2); a
  placeholder is an example value, never the label and never
  the hint.
- **Hint: one short sentence, no full stop, no links.**
  Screen readers read the whole hint and usually do not
  announce links inside it. Anything longer belongs above the
  field as body text. Essential information never lives in a
  tooltip; tooltips are nice-to-have only.
- **Required marking by majority, decided product-wide.**
  Count across the product: if most fields are required, mark
  only the optional ones — "(optional)" appended to the label
  (to the legend for groups). If most are optional, mark only
  the required ones — "(required)". One convention per
  product, never mixed per form. No asterisks: they are
  unexplained symbols, and the word is clearer. Login-style
  forms where requiredness is conventional may omit the mark.
  Excess optional fields get their own section instead of a
  column of "(optional)" labels.
- **Size the input to the expected content.** Known-length
  data takes a fixed character width (2, 3, 4, 5, 10 or 20
  characters: a year is 4, a postcode is 10); free text takes
  a fluid fraction (full, ¾, ⅔, ½, ⅓, ¼ of the form column).
  A full-width input for a 4-digit year invites the wrong
  answer.
- **More than 5 options is a select or combobox**, not a
  radio group. Related fields may share a row only when
  logically bound, 2–3 per line (city/state/postcode,
  card/expiry/CVC); everything else is one column.
- **Spacing:** field gap 16px in dense product forms, 24px in
  dialogs and side panels, 32px on dedicated form pages;
  section gap is field gap + 8px; 48px between the last input
  and the button group. Buttons sit at the bottom, never
  top-pinned: primary left-aligned on in-page forms,
  right-aligned in wizard flows, full-width in dialogs.
  Button labels name the task ("Save changes", "Send code"),
  never "Submit" (S25 verb + object).

## 5. Input discipline — type, inputmode, autocomplete

Every input declares all three where they apply. This table is
the contract; a generated form that omits `autocomplete` fails
WCAG 2.2 §1.3.5 and the self-check.

| Data | `type` | `inputmode` | `autocomplete` | Notes |
|---|---|---|---|---|
| Email | `email` | — | `email` | `spellcheck="false"` |
| Whole number | `text` | `numeric` | per field | Never `type="number"` (below) |
| Decimal | `text` | `decimal` | per field | Omit `inputmode` if negatives must be possible — some keypads cannot enter minus |
| Phone | `tel` | — | `tel` | Accept spaces, brackets, `+` prefix |
| Name | `text` | — | `name` / `given-name` / `family-name` | `spellcheck="false"` |
| Password (create) | `password` | — | `new-password` | §6 |
| Password (sign in) | `password` | — | `current-password` | §6 |
| One-time code | `text` | `numeric` | `one-time-code` | §6 |
| Reference / account code | `text` | per charset | `off` | Extra letter-spacing for visual checking; `spellcheck="false"` |
| URL | `url` | — | `url` | Accept a missing scheme; add it silently |
| Search | `search` | — | `off` | Toolbar search may take `aria-label` instead of a visible label (C2) |

- **Never `type="number"`** unless research on the specific
  field demands it: scroll-wheel increments change values by
  accident, and non-numeric input is silently rejected, so
  the reader cannot see what they typed wrong.
- **Never block paste**, anywhere, including password and
  confirmation fields. Paste-blocking breaks password
  managers and punishes exactly the careful reader.
- **Avoid `maxlength`.** It truncates silently, worst on
  pasted text. State the limit in the hint, allow over-entry,
  and error after normalisation (§7 for counted fields).
- **Codes get letter-spacing; memorable data does not.**
  Reference numbers and OTPs are checked character by
  character; phone numbers and postcodes are read as chunks.
- **Mobile inputs are 16px text** (design-tokens §2.3) and
  ≥ 44px tall; the 36px product height is a desktop density,
  not a touch target.

## 6. Password and one-time code

- **Show/Hide is a real text button** beside the field,
  toggling `type` between `password` and `text`. With a Show
  toggle, drop the confirm-password field — the reader can
  check their own typing. On submit, force `type` back to
  `password` so the browser does not remember the revealed
  value as autofill for other fields.
- `spellcheck="false"`, `autocapitalize="none"`, paste always
  allowed. Requirements are stated up front in the hint, not
  revealed one failure at a time; a live requirements
  checklist that ticks as the reader types is a failed
  pattern (it failed usability and accessibility research in
  the system that shipped it) — state the rule, validate on
  submit, clear inline per §2.
- **OTP is one field, never per-digit boxes.** Single text
  input, `autocomplete="one-time-code"`,
  `inputmode="numeric"`, narrow width, extra letter-spacing.
  Accept spaces, hyphens and dashes in the entered code.
  Per-digit boxes break paste, autofill, and screen-reader
  entry in one move.
- **Expiry is part of the pattern:** state the window when
  the code is sent ("valid for 15 minutes"). An expired code
  gets its own message ("This code has expired — request a
  new one"), distinct from "incorrect"; requesting a new
  code does not instantly kill the old one inside its
  original window. Error templates distinguish too few
  digits, too many, non-numeric, and expired.

## 7. Character count and file upload

**Character count.** Test without a count first; add one only
for a legal/technical limit or evidence readers over-write —
and if readers keep hitting a backend limit, raise the limit
instead. Never block typing past the limit: count down into
negative ("You have 23 characters too many") and let the
reader edit down. When the limit is far above normal need,
hide the count until 75% of the limit is used.

**File upload.**

- State accepted types and maximum size in the hint **before**
  selection, not in the error after it.
- Offer Choose-file **and** drag-and-drop; the drop zone is
  operable as a button (Tab + Enter/Space), and upload errors
  are exposed to assistive tech, not colour alone.
- One error template per state, naming the thing: "Select a
  [thing]", "The selected file must be a [types]", "The
  selected file must be smaller than [size]", "The selected
  file is empty", "The selected file could not be uploaded —
  try again", "You can only select up to [n] files at the
  same time". Per-file errors sit on the file row; a
  whole-uploader failure gets an inline notification above
  the uploader.
- The remove button's accessible name includes the file name
  ("Remove report.pdf"), never a column of bare "Remove".
- Within one journey, let the reader reuse a file they
  already uploaded unless security or privacy forbids it.

## 8. Multi-step, review, confirmation

- **Wizard:** logical grouping per screen, linear order, a
  progress indicator that names the step ("Step 2 of 4:
  Address"), progress saved so leaving and returning does not
  lose answers, and a way back that pre-populates. Accordion
  forms only outside dialogs, and never where the reader
  cannot tell whether the primary button applies to a section
  or the whole form.
- **Conditional fields** appear by progressive disclosure
  next to the control that reveals them, not as a new page
  for one extra question.
- **Check-answers before final submit** on any wizard with
  consequences: a summary list of key/value rows, each with a
  Change link whose accessible name includes the row ("Change
  date of birth", never five bare "Change" links). Going back
  pre-populates the answer.
- **Confirmation page** carries: the reference number if one
  exists, what happens next and when, how to make contact,
  the likely next links, and a way to save a record. Readers
  bookmark it as a receipt; it stays returnable or fails
  helpfully, never a bare "Success".

## 9. Destructive actions — friction by blast radius

| Blast radius | Friction |
|---|---|
| Reversible | Undo window, no confirmation dialog |
| One resource, permanent | Confirmation dialog (Dialog primitive, C3) |
| Organisation-wide, irreversible | Type-to-confirm, reserved so it keeps meaning |

- The confirm button carries verb + object ("Delete
  repository"), never "Yes" / "OK" / "Confirm". Type-to-
  confirm's fuller form ("I understand, delete this project")
  is the one exception.
- **"Remove"** when the thing still exists elsewhere;
  **"Delete"** only when permanently destroyed. The verb is
  part of the contract.
- High-impact deletes live in a settings danger zone
  (saas-dashboard skill); low-impact ones stay inline.
- On failure, the dialog stays open with a critical banner
  inside it and a retry path. On success, no banner by
  default — disappearance or redirect is the signal — but the
  result is always announced to screen readers, and focus
  moves to the parent list or the previous equivalent
  control.
- **Submit is never pre-disabled** to signal an incomplete
  form: a disabled button does not say what is missing.
  Disabled only while the request is in flight (duplicate
  submits), with progress feedback if processing is slow.
  Degraded states: if saving is impossible, keep fields
  enabled, declare read-only, and explain on submit attempt;
  if some field data cannot be read, disable just those
  fields with an error beneath each; if nothing can be read,
  replace the form with an explanation.

## 10. Detect

```bash
# Inputs with no autocomplete where the data kind demands one — review each
grep -rn 'type="email"\|type="tel"\|type="password"' <src>/ --include='*.tsx' | grep -v autocomplete
# type="number" — must be 0 unless the field's research is recorded
grep -rn 'type="number"' <src>/ --include='*.tsx'
# Paste blocking — must be 0
grep -rn 'onPaste.*preventDefault' <src>/ --include='*.tsx'
# maxlength truncation — review each; the limit belongs in the hint
grep -rn 'maxLength' <src>/ --include='*.tsx'
# Per-digit OTP boxes — must be 0 (one field, autocomplete="one-time-code")
grep -rni 'otp.*maxLength={1}\|maxLength={1}.*otp' <src>/ --include='*.tsx'
# Bare Change/Remove links in summary lists — accessible name must name the row
grep -rn '>\s*Change\s*<' <src>/ --include='*.tsx'
```

## 11. Bad vs Good

```tsx
// BAD — validates on every keystroke from first render, native
// bubbles, type="number", paste blocked, submit pre-disabled,
// one bare "Invalid input", values lost on failure.
<form>
  <input type="number" placeholder="Age" onPaste={(e) => e.preventDefault()} />
  <input placeholder="Email" />
  {error && <p className="text-red-500">Invalid input</p>}
  <button disabled={!valid}>Submit</button>
</form>

// GOOD — novalidate, submit-first timing, summary + inline with
// identical wording, input discipline from §5, values preserved.
<form noValidate onSubmit={handleSubmit}>
  {errors.length >= 3 && (
    <div ref={summaryRef} tabIndex={-1} role="alert" className="...">
      <h2>There is a problem</h2>
      <ul>{errors.map((e) => (
        <li key={e.field}><a href={`#${e.field}`}>{e.message}</a></li>
      ))}</ul>
    </div>
  )}
  <Field label="Email address" hint="We send receipts here" error={errors.email}>
    {({ id, describedBy, invalid }) => (
      <Input id={id} type="email" autoComplete="email" spellCheck={false}
        aria-describedby={describedBy} aria-invalid={invalid}
        defaultValue={values.email} />
    )}
  </Field>
  <button type="submit" disabled={submitting}>Save changes</button>
</form>
```

## 12. Relation to other rules

C2 (`patterns/components.md`) is field anatomy; this file is
behaviour. The saas-dashboard skill keeps density and settings
layout and points here for the contract. Copy rules for error
and confirmation wording live in `rules/copy.md`; this file
fixes when and where those words appear. A form that passes
C2 wiring but validates on keystroke, summarises nothing, or
pre-disables submit still fails — the wiring is necessary,
not sufficient.
