import type { PublicDuaDetail } from "./dua-api.js";
import { arabicWords } from "./familiar.js";

/** One stretch of a doa that is said in one breath, with everything that belongs to it. */
export type DuaPart = {
  readonly index: number;
  readonly arabic: string;
  readonly latin: string;
  /** Only the learning paths divide the translation; elsewhere it stays whole. */
  readonly meaning: string | null;
  /** Place of its first word in the whole Arabic text. */
  readonly firstWord: number;
  readonly wordCount: number;
};

type DividedDua = Pick<PublicDuaDetail, "arabic" | "latin" | "chunks">;

export function partsOf(dua: DividedDua, meanings: readonly string[] = []): readonly DuaPart[] {
  const chunks =
    dua.chunks.length > 0
      ? dua.chunks
      : [{ arabicStart: 0, arabicEnd: dua.arabic.length, latinSegment: dua.latin }];
  // Meanings that no longer line up would teach something untrue, so none are shown.
  const isDivided = meanings.length === chunks.length;

  return chunks.map((chunk, index) => {
    const arabic = dua.arabic.slice(chunk.arabicStart, chunk.arabicEnd).trim();
    return {
      index,
      arabic,
      latin: chunk.latinSegment.trim(),
      meaning: isDivided ? (meanings[index] ?? null) : null,
      firstWord: arabicWords(dua.arabic.slice(0, chunk.arabicStart)).length,
      wordCount: arabicWords(arabic).length,
    };
  });
}

/** Places of a part's words in the whole text, for lighting them up together. */
export function wordsOfPart(part: DuaPart | undefined): ReadonlySet<number> {
  return new Set(part ? Array.from({ length: part.wordCount }, (_, index) => part.firstWord + index) : []);
}
