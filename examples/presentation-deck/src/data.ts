// Shared number formatting — the one Intl.NumberFormat in this app
// (rules/design-tokens.md §9.4). Counts on the slides render through
// formatInt; the "1920 × 1080" stage size is a dimension identifier
// (same precedent as "A5 148 × 210 mm" in the editorial example), not a
// formatted count.
const intFormat = new Intl.NumberFormat("en-US");

export function formatInt(n: number): string {
  return intFormat.format(n);
}

// Speaker notes — one entry per slide, in slide order. Rendered into
// <script type="application/json" id="speaker-notes"> by App, read by
// the stage controller, and followed by the postMessage broadcast
// (patterns/deck-stage.md §6).
export const SPEAKER_NOTES: string[] = [
  "Open with the problem: decks that reflow per device stop being decks. One fixed stage, scaled as a whole, is the whole idea — say it, then show the numbers.",
  "Walk the table top to bottom, slowly. The scale formula is the only math in the deck; write it on a whiteboard if the room has one. Point at the density row: the caps are counted before anything is added.",
  "Close on the three takeaways, one breath each. Do not add a fourth. The last line is the instruction: purpose first, density second, style third.",
];

// Deck facts used on the slides. Every number here is a frontcraft repo
// fact (December 2026): 28 anti-slop rules S01–S28, 12 safe deck presets,
// 6 scenario skills including presentation-deck, 3 slides in this deck.
export const DECK_FACTS = {
  antiSlopRules: 28,
  safePresets: 12,
  scenarioSkills: 6,
  slideCount: 3,
};
