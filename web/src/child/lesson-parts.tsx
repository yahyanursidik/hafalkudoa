import type { ReactNode, RefObject } from "react";

import { ArabicText } from "../components/arabic-text.js";
import { ChildIcon } from "../components/child-icon.js";
import type { PublicDuaDetail } from "../content/dua-api.js";
import { wordsOfPart, type DuaPart } from "../content/parts.js";
import type { Reading } from "../voice/use-voice.js";

/** What every step of a lesson works with. */
export type StepProps = {
  readonly dua: PublicDuaDetail;
  readonly parts: readonly DuaPart[];
  readonly voice: Reading;
  readonly heading: RefObject<HTMLHeadingElement | null>;
  readonly onNext: () => void;
};

const nothing: ReadonlySet<number> = new Set();

/** The word being read now, or the whole part while a recording plays it. */
export function litWords(voice: Reading, parts: readonly DuaPart[]): ReadonlySet<number> {
  if (voice.activeWord !== null) {
    return new Set([voice.activeWord]);
  }
  return voice.activePart === null ? nothing : wordsOfPart(parts[voice.activePart]);
}

/** The same, counted from the first word of one part. */
export function litWordsIn(part: DuaPart, voice: Reading): ReadonlySet<number> {
  if (voice.activeWord !== null) {
    return new Set([voice.activeWord - part.firstWord]);
  }
  return voice.activePart === part.index ? new Set(Array.from({ length: part.wordCount }, (_, place) => place)) : nothing;
}

export function WholeDua({ dua, parts, voice }: Pick<StepProps, "dua" | "parts" | "voice">) {
  return <ArabicText litWords={litWords(voice, parts)} text={dua.arabic} />;
}

/** Small print for the grown-up beside the child. */
export function CompanionNote({ children }: { readonly children: ReactNode }) {
  return (
    <div className="companion-note">
      <ChildIcon name="anak" />
      <p>{children}</p>
    </div>
  );
}

/** The strip that always holds the way forward. */
export function LessonFoot({ children }: { readonly children: ReactNode }) {
  return <div className="lesson-foot">{children}</div>;
}

export function NextButton({
  children = "Lanjut",
  isQuiet = false,
  onClick,
}: {
  readonly children?: ReactNode;
  readonly isQuiet?: boolean;
  readonly onClick: () => void;
}) {
  return (
    <button className={`main-button${isQuiet ? " is-quiet" : ""}`} onClick={onClick} type="button">
      <span>{children}</span>
      <ChildIcon name="lanjut" />
    </button>
  );
}

/** Plays the whole doa, or stops it. */
export function VoiceButton({ voice, label = "Dengar" }: { readonly voice: Reading; readonly label?: string }) {
  return (
    <button
      aria-label={voice.isPlaying ? "Berhenti" : label}
      className={`voice-button${voice.isPlaying ? " is-sounding" : ""}`}
      onClick={() => (voice.isPlaying ? voice.stop() : voice.play())}
      type="button"
    >
      <ChildIcon name={voice.isPlaying ? "berhenti" : "suara"} />
    </button>
  );
}
