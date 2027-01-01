import { useMemo, useState } from "react";

import { ArabicText } from "../components/arabic-text.js";
import { ChildIcon } from "../components/child-icon.js";
import { LatinText } from "../components/latin-text.js";
import { mixed, seedOf } from "../content/lesson-flow.js";
import type { PaudLesson, PictureId } from "../content/lessons.js";
import type { RecallOutcome } from "../content/progress.js";
import { Picture, pictureAlt } from "../illustrations/picture.js";
import { CompanionNote, LessonFoot, NextButton, VoiceButton, WholeDua, type StepProps } from "./lesson-parts.js";

/** Hearing comes first, a few times over, before anything is asked. */
export function ListenStep({
  dua,
  heading,
  heard,
  label,
  onNext,
  parts,
  voice,
  wanted,
}: StepProps & { readonly label: string; readonly heard: number; readonly wanted: number }) {
  const isEnough = heard >= wanted;
  return (
    <>
      <div className="lesson-text">
        <h1 ref={heading} tabIndex={-1}>{label}</h1>
        <WholeDua dua={dua} parts={parts} voice={voice} />
        <CompanionNote>
          {voice.hasVoice ? (
            <>Dengarkan bersama, lalu ucapkan bersama: <b><LatinText text={dua.latin} /></b></>
          ) : (
            <>Ketuk Dengar, lalu bacakan mengikuti kata yang menyala: <b><LatinText text={dua.latin} /></b></>
          )}
        </CompanionNote>
      </div>
      <div className="big-pair">
        <button
          className={`big-button${isEnough ? "" : " is-main"}${voice.isPlaying ? " is-sounding" : ""}`}
          onClick={() => {
            // Small hands tap again and again. A reading that started is allowed to finish.
            if (!voice.isPlaying) {
              voice.play();
            }
          }}
          type="button"
        >
          <ChildIcon name="suara" />
          <span>Dengar</span>
          {wanted > 1 && (
            <span aria-hidden="true" className="listen-marks">
              {Array.from({ length: wanted }, (_, index) => <i className={index < heard ? "is-heard" : ""} key={index} />)}
            </span>
          )}
        </button>
        <button className={`big-button${isEnough ? " is-main" : ""}`} onClick={onNext} type="button">
          <ChildIcon name="lanjut" />
          <span>Lanjut</span>
        </button>
      </div>
      <p className="visually-hidden" role="status">{heard > 0 ? `Sudah didengar ${heard} kali` : ""}</p>
    </>
  );
}

/** Three pictures, one moment. The right one comes alive. */
export function WhenStep({ dua, heading, lesson, onNext, voice }: StepProps & { readonly lesson: PaudLesson }) {
  const [tries, setTries] = useState<readonly PictureId[]>([]);
  const pictures = useMemo(
    () => mixed([lesson.picture, ...lesson.decoys], seedOf(dua.id)),
    [dua.id, lesson.decoys, lesson.picture],
  );
  const last = tries.at(-1);
  const isSolved = last === lesson.picture;

  return (
    <>
      <div className="lesson-text">
        <h1 ref={heading} tabIndex={-1}>{lesson.question}</h1>
      </div>
      <div className="choices">
        {pictures.map((picture) => {
          const isRight = isSolved && picture === lesson.picture;
          const isWrong = !isSolved && picture === last;
          return (
            <button
              aria-disabled={isSolved}
              className={`choice${isRight ? " is-right" : ""}${isSolved && !isRight ? " is-faded" : ""}`}
              key={picture}
              onClick={() => {
                if (!isSolved) {
                  setTries([...tries, picture]);
                }
              }}
              type="button"
            >
              {/* A new key restarts the small shake when the same picture is tapped again. */}
              <span className={`choice-picture${isWrong ? " is-wrong" : ""}`} key={isWrong ? tries.length : 0}>
                <Picture id={picture} isMoving={isRight} />
              </span>
              <span className="visually-hidden">{pictureAlt(picture)}</span>
              {isRight && <span className="choice-mark"><ChildIcon name="cek" /></span>}
            </button>
          );
        })}
      </div>
      <p className="lesson-feedback" role="status">
        {isSolved ? `Betul! Ini doa ${lesson.moment}.` : last ? "Belum pas. Coba gambar yang lain." : ""}
      </p>
      <LessonFoot>
        <VoiceButton label="Dengar doanya lagi" voice={voice} />
        <NextButton isQuiet={!isSolved} onClick={onNext} />
      </LessonFoot>
    </>
  );
}

export type SameOpening = {
  readonly duaId: string;
  readonly arabic: string;
  readonly label: string;
  readonly picture: PictureId;
  /** Already practised before today. */
  readonly isKnown: boolean;
};

/** One sentence, three rooms: learning it once was learning it three times. */
export function SameStep({
  dua,
  heading,
  onNext,
  places,
  voice,
}: StepProps & { readonly places: readonly SameOpening[] }) {
  const [lit, setLit] = useState<ReadonlySet<string>>(
    () => new Set(places.filter((place) => place.isKnown || place.duaId === dua.id).map((place) => place.duaId)),
  );
  const isAllLit = places.every((place) => lit.has(place.duaId));

  return (
    <>
      <div className="lesson-text">
        <h1 ref={heading} tabIndex={-1}>Kalimatnya sama!</h1>
        <p>{isAllLit ? "Satu kalimat, tiga waktu. Bisa satu, bisa semuanya!" : "Ketuk gambar yang gelap sambil mengucapkannya."}</p>
      </div>
      <div className="choices">
        {places.map((place) => {
          const isLit = lit.has(place.duaId);
          return (
            <button
              aria-pressed={isLit}
              className={`choice${isLit ? " is-lit" : ""}`}
              key={place.duaId}
              onClick={() => {
                setLit(new Set([...lit, place.duaId]));
                if (!voice.isPlaying) {
                  voice.play();
                }
              }}
              type="button"
            >
              <span className="choice-picture">
                <Picture id={place.picture} isMoving={isLit} lamp={isLit ? 2 : 0} />
              </span>
              <span className="choice-plate">
                <ArabicText as="span" text={place.arabic} />
                <span>{place.label}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="visually-hidden" role="status">{isAllLit ? "Semua lampu menyala" : ""}</p>
      <LessonFoot>
        <VoiceButton label="Dengar doanya lagi" voice={voice} />
        <NextButton isQuiet={!isAllLit} onClick={onNext} />
      </LessonFoot>
    </>
  );
}

/** The meaning, read to the child in the words of the catalogue. */
export function MeaningStep({ dua, heading, onNext, parts, voice }: StepProps) {
  return (
    <>
      <div className="lesson-text">
        <h1 ref={heading} tabIndex={-1}>Artinya</h1>
        <p className="lesson-meaning">“{dua.translation}”</p>
        <WholeDua dua={dua} parts={parts} voice={voice} />
        <CompanionNote>Bacakan artinya pelan-pelan, lalu ucapkan doanya sekali lagi.</CompanionNote>
      </div>
      <LessonFoot>
        <VoiceButton label="Dengar doanya lagi" voice={voice} />
        <NextButton onClick={onNext} />
      </LessonFoot>
    </>
  );
}

const outcomes: readonly { readonly outcome: RecallOutcome; readonly label: string }[] = [
  { outcome: "belum", label: "Masih dibantu" },
  { outcome: "sedikit", label: "Sedikit lupa" },
  { outcome: "lancar", label: "Lancar" },
];

/** The picture is the only cue. Help is one tap away, and comes at once. */
export function TryStep({
  dua,
  heading,
  onAssess,
  parts,
  voice,
}: Omit<StepProps, "onNext"> & { readonly onAssess: (outcome: RecallOutcome) => void }) {
  const [hasHelp, setHelp] = useState(false);

  return (
    <>
      <div className="lesson-text">
        <h1 ref={heading} tabIndex={-1}>Sekarang coba ucapkan</h1>
        {hasHelp ? (
          <>
            <WholeDua dua={dua} parts={parts} voice={voice} />
            <p className="lesson-latin"><LatinText text={dua.latin} /></p>
          </>
        ) : (
          <p>Lihat gambarnya. Doanya apa, ya?</p>
        )}
      </div>
      <button
        className={`help-button${voice.isPlaying ? " is-sounding" : ""}`}
        onClick={() => {
          setHelp(true);
          if (!voice.isPlaying) {
            voice.play();
          }
        }}
        type="button"
      >
        <ChildIcon name="suara" />
        <span>{hasHelp ? "Dengar lagi" : "Bantu aku"}</span>
      </button>
      <fieldset className="assess">
        <legend>Untuk pendamping: bagaimana tadi?</legend>
        {outcomes.map(({ label, outcome }) => (
          <button key={outcome} onClick={() => onAssess(outcome)} type="button">{label}</button>
        ))}
      </fieldset>
    </>
  );
}
