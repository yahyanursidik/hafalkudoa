import { useEffect, useRef } from "react";

import { litWordsIn } from "../child/lesson-parts.js";
import { ArabicText } from "../components/arabic-text.js";
import { PartShape, partStyle } from "../components/child-icon.js";
import { LatinText } from "../components/latin-text.js";
import type { DuaPart } from "../content/parts.js";
import type { Reading } from "../voice/use-voice.js";

/** The parts of a doa with the colours and shapes the child knows from practice. */
export function PartRows({
  activePart = null,
  hasLatin = true,
  isLatinFirst = false,
  parts,
  voice,
}: {
  /** The part being recorded now; the others step back. */
  readonly activePart?: number | null;
  readonly hasLatin?: boolean;
  readonly isLatinFirst?: boolean;
  readonly parts: readonly DuaPart[];
  readonly voice: Reading;
}) {
  const now = useRef<HTMLLIElement>(null);
  useEffect(() => {
    // Whoever is recording reads from here, so it may not hide behind the buttons.
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    now.current?.scrollIntoView({ behavior: isCalm ? "auto" : "smooth", block: "center" });
  }, [activePart]);

  return (
    <ol className="voice-parts">
      {parts.map((part) => {
        const isNow = activePart === part.index;
        const latin = hasLatin && <p className="voice-latin"><LatinText text={part.latin} /></p>;
        return (
          <li
            aria-current={isNow ? "step" : undefined}
            className={`voice-part${isNow ? " is-now" : ""}${activePart !== null && !isNow ? " is-waiting" : ""}`}
            key={part.index}
            ref={isNow ? now : undefined}
            style={partStyle(part.index)}
          >
            <PartShape index={part.index} />
            <div>
              {isLatinFirst && latin}
              <ArabicText litWords={litWordsIn(part, voice)} text={part.arabic} />
              {!isLatinFirst && latin}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
