import { DeckStage } from "./components/DeckStage";
import { ClosingSlide, StageNumbersSlide, TitleSlide } from "./components/Slides";
import { DECK_FACTS, SPEAKER_NOTES } from "./data";

// Presentation deck example — a fixed 1920x1080 stage, scaled as a whole.
// Three slides, three densities: title (speaker-led), table (reading-first),
// close (three numbered takeaways). Navigation: arrows / Space / PageUp /
// PageDown, digits 1–3 to jump, R to reset, ?slide= to persist, print for
// one slide per page. See README.md and CHECKS.md.
export default function App() {
  return (
    <>
      {/* Speaker notes (patterns/deck-stage.md §6): one entry per slide.
          The controller posts { slideIndexChanged: N } on navigation. */}
      <script
        type="application/json"
        id="speaker-notes"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SPEAKER_NOTES) }}
      />
      <DeckStage>
        <TitleSlide total={DECK_FACTS.slideCount} />
        <StageNumbersSlide total={DECK_FACTS.slideCount} />
        <ClosingSlide total={DECK_FACTS.slideCount} />
      </DeckStage>
    </>
  );
}
