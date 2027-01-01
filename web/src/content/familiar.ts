/**
 * Words a child already met in another doa.
 *
 * Seeing that half of a "new" doa is old is one of the moments where
 * memorising suddenly feels possible. The comparison reads the shipped Arabic
 * only and never changes it: marks are ignored while comparing, and what is
 * shown stays the stored text.
 */
export type ComparableDua = {
  readonly id: string;
  readonly title: string;
  readonly arabic: string;
  readonly chunks: readonly { readonly arabicStart: number; readonly arabicEnd: number; readonly latinSegment: string }[];
};

export type Familiar = {
  readonly duaId: string;
  readonly title: string;
  /** Positions in the Arabic text, split on spaces. */
  readonly words: ReadonlySet<number>;
  /** How a child reads the shared part, when a whole part is shared. */
  readonly latin: string | null;
};

export function arabicWords(arabic: string): readonly string[] {
  return arabic.split(/\s+/u).filter((word) => word.length > 0);
}

/** Letters alone, without vowel marks, tatweel, punctuation, or alef variants. */
export function bareWord(word: string): string {
  return word.replace(/[أإآٱ]/gu, "ا").replace(/[^\u0621-\u063A\u0641-\u064A]/gu, "");
}

/** One word is enough when it opens many doa; otherwise a pair is the least. */
const openers = new Set(["اللهم", "ربنا", "رب", "سبحانك"]);

type Run = { readonly start: number; readonly other: number; readonly length: number };

function sharedRuns(words: readonly string[], others: readonly string[]): Run[] {
  const runs: Run[] = [];
  for (let start = 0; start < words.length; start += 1) {
    for (let other = 0; other < others.length; other += 1) {
      const continuesEarlierRun = start > 0 && other > 0 && words[start - 1] === others[other - 1];
      if (continuesEarlierRun || words[start] !== others[other] || !words[start]) {
        continue;
      }
      let length = 1;
      while (start + length < words.length && words[start + length] && words[start + length] === others[other + length]) {
        length += 1;
      }
      const letters = words.slice(start, start + length).join("").length;
      if ((length > 1 && letters >= 6) || (length === 1 && openers.has(words[start] ?? ""))) {
        runs.push({ start, other, length });
      }
    }
  }
  return runs;
}

/** Word positions of each part, to see whether a run covers a whole one. */
function partsInWords(dua: ComparableDua): readonly { readonly from: number; readonly to: number; readonly latin: string }[] {
  const wordsBefore = (offset: number): number => arabicWords(dua.arabic.slice(0, offset)).length;
  return dua.chunks.map((chunk) => ({
    from: wordsBefore(chunk.arabicStart),
    to: wordsBefore(chunk.arabicEnd),
    latin: chunk.latinSegment.replace(/^[\s(]+|[\s.,;:)]+$/gu, ""),
  }));
}

function latinFor(dua: ComparableDua, known: ComparableDua, runs: readonly Run[]): string | null {
  const covered = (parts: ReturnType<typeof partsInWords>, startOf: (run: Run) => number): string | null =>
    parts
      .filter((part) => part.latin && runs.some((run) => startOf(run) <= part.from && part.to <= startOf(run) + run.length))
      .map((part) => part.latin)
      .join(", ") || null;
  return covered(partsInWords(dua), (run) => run.start) ?? covered(partsInWords(known), (run) => run.other);
}

/** The known doa that shares the most with this one, or null when all is new. */
export function findFamiliar(dua: ComparableDua, knownDua: readonly ComparableDua[]): Familiar | null {
  const words = arabicWords(dua.arabic).map(bareWord);
  let best: { readonly familiar: Familiar; readonly letters: number } | null = null;

  for (const known of knownDua) {
    if (known.id === dua.id) {
      continue;
    }
    const runs = sharedRuns(words, arabicWords(known.arabic).map(bareWord));
    const positions = new Set(runs.flatMap((run) => Array.from({ length: run.length }, (_, index) => run.start + index)));
    const letters = [...positions].reduce((total, position) => total + (words[position]?.length ?? 0), 0);
    if (letters > (best?.letters ?? 0)) {
      best = { letters, familiar: { duaId: known.id, title: known.title, words: positions, latin: latinFor(dua, known, runs) } };
    }
  }

  return best?.familiar ?? null;
}
