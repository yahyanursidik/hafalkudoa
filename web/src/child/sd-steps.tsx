import { useMemo, useState, type ReactNode } from "react";

import { ArabicText } from "../components/arabic-text.js";
import { ChildIcon, PartShape, partStyle } from "../components/child-icon.js";
import { LatinText } from "../components/latin-text.js";
import { useScreen } from "../components/use-page.js";
import type { Familiar } from "../content/familiar.js";
import { helpLevels, mixed, partPages, seedOf, type HelpLevel } from "../content/lesson-flow.js";
import type { DuaPart } from "../content/parts.js";
import type { RecallOutcome } from "../content/progress.js";
import type { Reading } from "../voice/use-voice.js";
import { LessonFoot, litWords, litWordsIn, NextButton, VoiceButton, type StepProps } from "./lesson-parts.js";

/** When it is said, and how much of it the child already knows. */
export function BeginStep({
  dua,
  familiar,
  heading,
  intro,
  label,
  onNext,
  parts,
  voice,
}: StepProps & { readonly familiar: Familiar | null; readonly intro: string; readonly label: string }) {
  const isReading = voice.isPlaying;
  return (
    <>
      <div className="lesson-text">
        <h1 ref={heading} tabIndex={-1}>{label}</h1>
        {intro && <p>{intro}</p>}
        <ArabicText
          litWords={isReading || !familiar ? litWords(voice, parts) : familiar.words}
          text={dua.arabic}
          tone={isReading || !familiar ? "dibaca" : "dikenal"}
        />
        {familiar && (
          <p className="familiar-note">
            {familiar.latin && <b><LatinText text={familiar.latin} /></b>}
            <span>Yang kuning sudah kamu kenal dari “{familiar.title}”.</span>
          </p>
        )}
      </div>
      <LessonFoot>
        <VoiceButton voice={voice} />
        <NextButton onClick={onNext}>Mulai</NextButton>
      </LessonFoot>
    </>
  );
}

function PartVoice({ part, voice }: { readonly part: DuaPart; readonly voice: Reading }) {
  const isSounding = voice.isPlaying && voice.activePart === part.index;
  return (
    <button
      aria-label={isSounding ? "Berhenti" : `Dengar bagian ${part.index + 1}`}
      className={`part-voice${isSounding ? " is-sounding" : ""}`}
      onClick={() => (isSounding ? voice.stop() : voice.play(part.index))}
      type="button"
    >
      <ChildIcon name={isSounding ? "berhenti" : "suara"} />
    </button>
  );
}

/** One part with its own colour and shape, the same on every screen. */
function PartCard({
  children,
  onPress,
  part,
  state,
  voice,
}: {
  readonly children: ReactNode;
  /** Without it the card only shows. */
  readonly onPress?: (() => void) | undefined;
  readonly part: DuaPart;
  readonly state?: { readonly "aria-expanded": boolean } | undefined;
  readonly voice: Reading;
}) {
  return (
    <li className="part" style={partStyle(part.index)}>
      <span className="part-side">
        <PartShape index={part.index} />
        <PartVoice part={part} voice={voice} />
      </span>
      {onPress ? (
        <button className="part-body" onClick={onPress} type="button" {...state}>{children}</button>
      ) : (
        <div className="part-body">{children}</div>
      )}
    </li>
  );
}

/** Where these parts sit in a long doa. A short one fits one screen and needs no note. */
function PageNote({ page, count }: { readonly page: readonly number[]; readonly count: number }) {
  return page.length < count && (
    <p className="page-note">{`Bagian ${(page[0] ?? 0) + 1}–${(page.at(-1) ?? 0) + 1} dari ${count}`}</p>
  );
}

/** The doa in breaths: Arabic and Latin together, and the meaning under a tap. */
export function PartsStep({ heading, onNext, parts, voice }: StepProps) {
  const pages = useMemo(() => partPages(parts.length), [parts.length]);
  const [place, setPlace] = useState(0);
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  useScreen(heading, place);
  const page = pages[place] ?? [];
  const hasMeanings = parts.some((part) => part.meaning);

  return (
    <>
      <div className="lesson-text">
        <h1 ref={heading} tabIndex={-1}>{hasMeanings ? "Ketuk untuk melihat artinya" : "Baca sebagian-sebagian"}</h1>
        <PageNote count={parts.length} page={page} />
      </div>
      <ol className="parts" key={place} start={(page[0] ?? 0) + 1}>
        {page.flatMap((index) => parts[index] ?? []).map((part) => {
          const isOpen = open.has(part.index);
          return (
            <PartCard
              key={part.index}
              onPress={
                part.meaning
                  ? () => {
                      const next = new Set(open);
                      if (!next.delete(part.index)) {
                        next.add(part.index);
                      }
                      setOpen(next);
                    }
                  : undefined
              }
              part={part}
              state={{ "aria-expanded": isOpen }}
              voice={voice}
            >
              <ArabicText as="span" litWords={litWordsIn(part, voice)} text={part.arabic} />
              <span className="part-latin"><LatinText text={part.latin} /></span>
              {part.meaning && (isOpen ? <span className="part-meaning">{part.meaning}</span> : <span className="part-hint">Artinya?</span>)}
            </PartCard>
          );
        })}
      </ol>
      <LessonFoot>
        <VoiceButton label="Dengar semuanya" voice={voice} />
        <NextButton onClick={() => (place + 1 < pages.length ? setPlace(place + 1) : onNext())} />
      </LessonFoot>
    </>
  );
}

/** Each part meets its meaning. Finding it is what makes it stay. */
export function MatchStep({ dua, heading, onNext, parts, voice }: StepProps) {
  const pages = useMemo(() => partPages(parts.length), [parts.length]);
  const [place, setPlace] = useState(0);
  /** Chosen options in order: the first belongs to the first part of the page. */
  const [found, setFound] = useState<readonly number[]>([]);
  const [wrong, setWrong] = useState<{ readonly index: number; readonly count: number } | null>(null);
  const page = (pages[place] ?? []).flatMap((index) => parts[index] ?? []);
  const options = useMemo(
    () => mixed(pages[place] ?? [], seedOf(dua.id) + place).flatMap((index) => parts[index] ?? []),
    [dua.id, pages, parts, place],
  );
  const current = page[found.length];
  const isDone = current === undefined;
  useScreen(heading, `${place}-${isDone}`);

  const choose = (option: DuaPart): void => {
    // Two parts can mean the same. Either one is a right answer.
    if (current && option.meaning === current.meaning) {
      setFound([...found, option.index]);
      setWrong(null);
    } else {
      setWrong({ index: option.index, count: (wrong?.count ?? 0) + 1 });
    }
  };

  return (
    <>
      <div className="lesson-text">
        <h1 ref={heading} tabIndex={-1}>{current ? "Mana artinya?" : "Semua sudah berpasangan!"}</h1>
        <PageNote count={parts.length} page={pages[place] ?? []} />
      </div>
      {current ? (
        <>
          <ol className="parts" key={current.index} start={current.index + 1}>
            <PartCard part={current} voice={voice}>
              <ArabicText as="span" litWords={litWordsIn(current, voice)} text={current.arabic} />
              <span className="part-latin"><LatinText text={current.latin} /></span>
            </PartCard>
          </ol>
          <div className="options">
            {options.map((option) => {
              const owner = found.indexOf(option.index);
              const isFound = owner >= 0;
              const isWrong = wrong?.index === option.index;
              return (
                <button
                  className={`option${isWrong ? " is-wrong" : ""}`}
                  disabled={isFound}
                  key={isWrong ? `${option.index}-${wrong.count}` : option.index}
                  onClick={() => choose(option)}
                  style={isFound ? partStyle(page[owner]?.index ?? 0) : undefined}
                  type="button"
                >
                  {isFound && <PartShape index={page[owner]?.index ?? 0} />}
                  <span>{option.meaning}</span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <ol className="parts" key="berpasangan" start={(page[0]?.index ?? 0) + 1}>
          {page.map((part) => (
            <PartCard key={part.index} part={part} voice={voice}>
              <ArabicText as="span" litWords={litWordsIn(part, voice)} text={part.arabic} />
              <span className="part-latin"><LatinText text={part.latin} /></span>
              <span className="part-meaning">{part.meaning}</span>
            </PartCard>
          ))}
        </ol>
      )}
      <p className="lesson-feedback" role="status">{wrong ? "Belum pas. Coba arti yang lain." : ""}</p>
      <LessonFoot>
        <VoiceButton label="Dengar semuanya" voice={voice} />
        <NextButton
          isQuiet={!isDone}
          onClick={() => {
            if (place + 1 < pages.length) {
              setPlace(place + 1);
              setFound([]);
              setWrong(null);
            } else {
              onNext();
            }
          }}
        />
      </LessonFoot>
    </>
  );
}

const fadeTitles = ["Baca pelan-pelan", "Sekarang tanpa Latin", "Sekarang tanpa teks"] as const;
const fadeButtons = ["Kurangi bantuan", "Coba tanpa teks", "Sudah kucoba"] as const;

/**
 * Help fades one layer at a time, and any part can be peeked at. A long doa is
 * learned a few parts at a time, each until it works without the text.
 */
export function FadeStep({
  firstHelp,
  heading,
  onNext,
  parts,
  voice,
}: StepProps & { readonly firstHelp: HelpLevel }) {
  const pages = useMemo(() => partPages(parts.length), [parts.length]);
  const [place, setPlace] = useState(0);
  const [level, setLevel] = useState<HelpLevel>(firstHelp);
  const [peeked, setPeeked] = useState<ReadonlySet<number>>(new Set());
  useScreen(heading, `${place}-${level}`);
  const page = pages[place] ?? [];
  const hasMore = place + 1 < pages.length;
  const change = (next: HelpLevel): void => {
    setLevel(next);
    setPeeked(new Set());
  };
  const goOn = (): void => {
    if (level < 2) {
      change((level + 1) as HelpLevel);
    } else if (hasMore) {
      setPlace(place + 1);
      change(firstHelp);
    } else {
      onNext();
    }
  };

  return (
    <>
      <div className="lesson-text">
        <h1 ref={heading} tabIndex={-1}>{fadeTitles[level]}</h1>
        <PageNote count={parts.length} page={page} />
        <div aria-label="Bantuan" className="help-levels" role="group">
          {helpLevels.map((name, index) => (
            <button aria-pressed={level === index} key={name} onClick={() => change(index as HelpLevel)} type="button">
              {name}
            </button>
          ))}
        </div>
        {level > 0 && <p className="page-note">Lupa? Ketuk bagiannya untuk mengintip.</p>}
      </div>
      <ol className="parts" key={place} start={(page[0] ?? 0) + 1}>
        {page.flatMap((index) => parts[index] ?? []).map((part) => {
          const isOpen = level === 0 || peeked.has(part.index);
          return (
            <PartCard
              key={part.index}
              onPress={
                level === 0
                  ? undefined
                  : () => {
                      const next = new Set(peeked);
                      if (!next.delete(part.index)) {
                        next.add(part.index);
                      }
                      setPeeked(next);
                    }
              }
              part={part}
              state={{ "aria-expanded": isOpen }}
              voice={voice}
            >
              {level < 2 || isOpen ? (
                <ArabicText as="span" litWords={litWordsIn(part, voice)} text={part.arabic} />
              ) : (
                <span className="part-curtain"><span className="visually-hidden">{`Bagian ${part.index + 1} ditutup`}</span></span>
              )}
              {isOpen && <span className="part-latin"><LatinText text={part.latin} /></span>}
            </PartCard>
          );
        })}
      </ol>
      <LessonFoot>
        <VoiceButton label="Dengar semuanya" voice={voice} />
        <NextButton onClick={goOn}>{level === 2 && hasMore ? "Bagian berikutnya" : fadeButtons[level]}</NextButton>
      </LessonFoot>
    </>
  );
}

const answers: readonly { readonly outcome: RecallOutcome; readonly label: string; readonly about: string }[] = [
  { outcome: "lancar", label: "Lancar", about: "Aku bisa tanpa melihat." },
  { outcome: "sedikit", label: "Sedikit lupa", about: "Aku mengintip satu atau dua kali." },
  { outcome: "belum", label: "Masih perlu bantuan", about: "Aku mau melihat teksnya lagi." },
];

/** The child judges, because only they know how it felt. */
export function AssessStep({
  heading,
  onAssess,
}: Pick<StepProps, "heading"> & { readonly onAssess: (outcome: RecallOutcome) => void }) {
  return (
    <>
      <div className="lesson-text">
        <h1 ref={heading} tabIndex={-1}>Bagaimana tadi?</h1>
        <p>Ini bukan nilai. Ini supaya kita tahu kapan mengulang.</p>
      </div>
      <div className="answers">
        {answers.map(({ about, label, outcome }) => (
          <button key={outcome} onClick={() => onAssess(outcome)} type="button">
            <strong>{label}</strong>
            <span>{about}</span>
          </button>
        ))}
      </div>
    </>
  );
}
