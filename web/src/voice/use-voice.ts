import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { decodeAudio, playAudio, wakeAudio, type Playback } from "./voice-audio.js";
import { partAt, rangeOf, usableMarks } from "./voice-marks.js";
import { loadRecording, onRecordingsChange, type Recording } from "./voice-store.js";

/** How long a word stays lit when nobody has recorded the doa yet. */
const wordPace = 700;

export type Reading = {
  /** True when a companion's recording exists; otherwise someone reads aloud. */
  readonly hasVoice: boolean;
  readonly isPlaying: boolean;
  /** The part being read, while a recording plays. */
  readonly activePart: number | null;
  /** The word to read now, while the companion reads aloud. */
  readonly activeWord: number | null;
  /** Reads the whole doa, or one part of it. */
  readonly play: (part?: number) => void;
  readonly stop: () => void;
};

/** Null when nobody has recorded this doa, or its recording cannot be read. */
const findRecording = (duaId: string): Promise<Recording | null> =>
  loadRecording(duaId).then((found) => found ?? null, () => null);

type Progress = { readonly part: number | null; readonly word: number | null };

/** Where the words of a part sit in the whole text. */
type WordSpan = { readonly firstWord: number; readonly wordCount: number };

const wordsIn = (span: WordSpan): readonly number[] =>
  Array.from({ length: span.wordCount }, (_, index) => span.firstWord + index);

/**
 * One button, two voices: the companion's recording when there is one, and
 * otherwise a moving highlight that the companion reads along with.
 */
export function useVoice(
  duaId: string | undefined,
  parts: readonly WordSpan[],
  onFinish?: () => void,
): Reading {
  /** Undefined while the storage is still being asked. */
  const [recording, setRecording] = useState<Recording | null | undefined>(undefined);
  const [progress, setProgress] = useState<Progress | null>(null);
  const buffer = useRef<{ readonly of: Recording; readonly audio: AudioBuffer } | undefined>(undefined);
  const running = useRef<{ stop: () => void } | undefined>(undefined);
  const finish = useRef(onFinish);
  const spans = useRef(parts);

  useEffect(() => {
    finish.current = onFinish;
    spans.current = parts;
  });

  const stop = useCallback(() => {
    running.current?.stop();
    running.current = undefined;
    setProgress(null);
  }, []);

  // Not a plain effect: those wait until the picture has finished travelling between two pages.
  useLayoutEffect(() => {
    let current = true;
    const load = (): void => {
      if (!duaId) {
        return;
      }
      void findRecording(duaId).then((found) => {
        if (current) {
          setRecording(found);
        }
      });
    };
    setRecording(undefined);
    load();
    const unsubscribe = onRecordingsChange(load);
    return () => {
      current = false;
      unsubscribe();
      running.current?.stop();
      running.current = undefined;
    };
  }, [duaId]);

  const readAlong = useCallback((part?: number) => {
    const words = spans.current.filter((_, index) => part === undefined || index === part).flatMap(wordsIn);
    let place = 0;
    const timer = window.setInterval(() => {
      place += 1;
      const word = words[place];
      if (word === undefined) {
        window.clearInterval(timer);
        running.current = undefined;
        setProgress(null);
        finish.current?.();
        return;
      }
      setProgress({ part: part ?? null, word });
    }, wordPace);
    running.current = { stop: () => window.clearInterval(timer) };
    setProgress({ part: part ?? null, word: words[0] ?? null });
  }, []);

  const playRecording = useCallback(async (wanted: Recording | Promise<Recording | null>, part?: number) => {
    const run: { isCancelled: boolean; frame: number; playback?: Playback } = { isCancelled: false, frame: 0 };
    running.current = {
      stop: () => {
        run.isCancelled = true;
        cancelAnimationFrame(run.frame);
        run.playback?.stop();
      },
    };
    setProgress({ part: part ?? 0, word: null });

    const source = await wanted;
    if (run.isCancelled) {
      return;
    }
    if (!source) {
      throw new Error("Nobody has recorded this doa.");
    }
    if (buffer.current?.of !== source) {
      buffer.current = { of: source, audio: await decodeAudio(source.audio) };
    }
    if (run.isCancelled) {
      return;
    }
    const { audio } = buffer.current;
    const marks = usableMarks(source.marks, spans.current.length);
    const range = part === undefined || !marks ? { from: 0, to: audio.duration } : rangeOf(marks, audio.duration, part);
    const playback = await playAudio(audio, range, () => {
      cancelAnimationFrame(run.frame);
      running.current = undefined;
      setProgress(null);
      finish.current?.();
    });
    run.playback = playback;
    if (run.isCancelled) {
      playback.stop();
      return;
    }
    const follow = (): void => {
      const now = part ?? (marks ? partAt(marks, playback.position()) : null);
      setProgress((held) => (held && held.part === now ? held : { part: now, word: null }));
      run.frame = requestAnimationFrame(follow);
    };
    follow();
  }, []);

  const play = useCallback(
    (part?: number) => {
      stop();
      if (recording === null || !duaId) {
        readAlong(part);
        return;
      }
      wakeAudio();
      // A quick finger can be ahead of the storage. Then the voice is waited for, not skipped.
      const attempt = playRecording(recording ?? findRecording(duaId), part);
      const own = running.current;
      void attempt.catch(() => {
        // A recording that will not play must not leave a child without the doa.
        if (running.current === own) {
          readAlong(part);
        }
      });
    },
    [duaId, playRecording, readAlong, recording, stop],
  );

  return {
    hasVoice: Boolean(recording),
    isPlaying: progress !== null,
    activePart: progress?.part ?? null,
    activeWord: progress?.word ?? null,
    play,
    stop,
  };
}
