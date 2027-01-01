/**
 * Memorisation chunks.
 *
 * A chunk is a pair of offsets into the canonical Arabic string plus the Latin
 * words that line up with it. The Arabic text itself is never rewritten,
 * re-spaced, or re-pointed: the UI slices the stored string with these offsets
 * (see 06-CONTENT-INTEGRITY.md, "UI chunks tidak boleh mengubah canonical Arabic").
 *
 * A child repeats a chunk many times, so two things must hold for each one:
 * its Latin says exactly what its Arabic says, and it is a phrase that can be
 * said on its own. Above all, a chunk never stops between "لَا" and the "إِلَّا"
 * that completes it: "لَا إِلَـٰهَ" alone denies what the sentence affirms.
 */
import { alignWords, isArabicWord, isCountMarker } from "./transliteration.js";

export type DuaChunk = {
  sequence: number;
  arabicStart: number;
  arabicEnd: number;
  latinSegment: string;
  visualGroup: number;
};

export const visualGroupCount = 5;

/** Above this the Latin is not a transliteration of the Arabic, so nothing is paired. */
const maximumMismatch = 0.4;

type Token = { readonly text: string; readonly start: number; readonly end: number };

function tokenize(text: string): Token[] {
  return [...text.matchAll(/\S+/gu)].map((match) => ({
    text: match[0],
    start: match.index,
    end: match.index + match[0].length,
  }));
}

/**
 * Letters only, for looking a word up. Never stored and never shown. A doubled
 * final ya is kept as two, so "عَلَيَّ" (upon me) is not mistaken for "عَلَى" (upon).
 */
function bareWord(word: string): string {
  const letters = word.replace(/[^\u0621-\u063A\u0641-\u064A]/gu, "").replace(/[أإآ]/gu, "ا").replace(/ى/gu, "ي");
  return /[يى]\u064E?\u0651\u064E?[^\u0621-\u064A]*$/u.test(word) ? `${letters}ي` : letters;
}

function markedWord(word: string): string {
  return word.replace(/[^\u0621-\u0652\u0670]/gu, "");
}

function wordSet(words: string): ReadonlySet<string> {
  return new Set(words.split(" "));
}

/** Words that say nothing until the next one arrives, so no phrase ends with them. */
const neverLast = wordSet(
  "في وفي من ومن عن وعن علي وعلي الي والي لا ولا فلا ما وما بما لما مما عما فيما لم ولم لن ولن ليس ان وان فان بان " +
    "لان كان الا يا كما حتي ثم او ام بين قبل بعد مع عند كل وكل غير قد وقد فقد لقد ولقد اذا لو لولا رب ورب ذو ذا ذي " +
    "اني واني فاني بانك انك وانك فانك انه وانه فانه انا وانا فانا اي هو وهو سبحان بسم خير وخير شر وشر " +
    "اعوذ واعوذ ات عدد ملء",
);

/** Allowed last only when the alternative is a chunk too long to repeat. */
const rarelyLast: ReadonlyMap<string, number> = new Map([
  ["الذي", 4],
  ["التي", 4],
  ["الذين", 4],
  ["للذي", 4],
  ["للذين", 4],
  ["اشهد", 1.5],
  ["واشهد", 1.5],
  ["انت", 1.5],
  ["وانت", 1.5],
]);

/** "لِي", "عَلَيْنَا", "نَفْسِي": short words that finish the one before them. */
const finishesPrevious = wordSet(
  "لي لنا لك له لها لهم لكم بي بنا بك به بها مني منا منك منه منها عني عنا عنك عنه عليي علينا عليك عليه عليها عليهم " +
    "اليي الينا اليك اليه اليها فيه فيها نفسي انفسنا",
);

const negations = wordSet("لا ولا فلا ما وما لم ولم لن ولن ليس");
const divineName = wordSet("الله لله بالله والله");
const clauseOpeners = wordSet("كما الذي التي الذين ثم او حتي انك اني انه انت ان فقد فان فانه فانك فلا");
const prepositions = wordSet("في من عن علي الي مع بين");

/** "And I ask You", "O Allah", "our Lord": where the next request begins. */
const requestOpeners = wordSet("اللهم ربنا واعوذ ونعوذ واسالك واشهد واستغفرك");

const seamCost = {
  newLine: -3,
  pauseInBoth: -2,
  pause: -1.5,
  /** Added when "and" follows the comma: if one of two pauses must go, it is this one. */
  pauseBeforeConjunction: 0.1,
  newRequest: -0.3,
  conjunction: 0,
  clause: 0.2,
  preposition: 0.6,
  plain: 1.1,
  insidePair: 4,
};

/** A chunk that runs over a comma hides the pause the text itself asks for. */
const skippedPauseCost = 1;

function opensException(word: string): boolean {
  return bareWord(word) === "الا" && /^[("]*إ/u.test(word);
}

function endsWithPause(word: string): boolean {
  return /[،,.;:؛]$/u.test(word);
}

/** Marks every position inside a "لَا … إِلَّا …" sentence, where no chunk may end. */
function positionsInsideException(words: readonly string[]): Set<number> {
  const inside = new Set<number>();
  words.forEach((word, exception) => {
    if (!opensException(word)) {
      return;
    }
    let start = exception;
    for (let index = exception - 1; index >= 0 && !endsWithPause(words[index] ?? ""); index -= 1) {
      if (negations.has(bareWord(words[index] ?? ""))) {
        start = index;
      }
    }
    for (let position = start + 1; position <= exception + 1; position += 1) {
      inside.add(position);
    }
  });
  return inside;
}

/** "وَ" or "فَ" opening a new phrase, rather than a word that merely starts with that letter. */
function opensWithConjunction(arabicWord: string, latinWord: string): boolean {
  return /^(wa|fa)$/iu.test(latinWord) || /^[وف]\u064Eا/u.test(markedWord(arabicWord));
}

function opensWithPreposition(word: string): boolean {
  return prepositions.has(bareWord(word)) || /^ب\u0650[\u0621-\u064A]/u.test(markedWord(word));
}

/**
 * True when `next` is grammatically the second half of a pair, so a chunk should
 * not begin with it: "عَذَابَ النَّارِ", "لِسَانَ صِدْقٍ", "عِلْمًا نَافِعًا", "أَنْعَمْتَ عَلَيَّ".
 */
function finishesPair(current: string, next: string): boolean {
  const bare = bareWord(next);
  if (finishesPrevious.has(bare) || (bare.startsWith("ال") && !clauseOpeners.has(bare))) {
    return true;
  }

  // A genitive needs something before it, unless it carries its own particle.
  const word = markedWord(next);
  const isGenitive =
    /[\u0650\u064D]\u0651?$/u.test(word) || /\u0650\u0651?(ك|ه|ها|هم|كم|نا)[\u064B-\u0652]*$/u.test(word);
  if (isGenitive && !neverLast.has(bare) && !/^[بلكوف]/u.test(bare)) {
    return true;
  }

  // Noun and adjective share their "-an/-in/-un".
  const tanwin = /([\u064B-\u064D])\u0651?ا?$/u;
  const ending = tanwin.exec(markedWord(current))?.[1];
  return ending !== undefined && ending === tanwin.exec(word)?.[1];
}

function costBetween(current: string, next: string, latinNext: string): number {
  const base = rarelyLast.get(bareWord(current)) ?? 0;
  if (opensWithConjunction(next, latinNext)) {
    return base + seamCost.conjunction;
  }
  if (finishesPair(current, next)) {
    return base + seamCost.insidePair;
  }
  if (clauseOpeners.has(bareWord(next))) {
    return base + seamCost.clause;
  }
  return base + (opensWithPreposition(next) ? seamCost.preposition : seamCost.plain);
}

type Seam = { readonly cost: number; readonly isPause: boolean; readonly latinEnd: number };

/** What it costs to end a chunk after each word; absent where it must not end. */
function findSeams(tokens: readonly Token[], latinWords: readonly string[], source: string): Map<number, Seam> {
  const words = tokens.map((token) => token.text);
  const { matches, mismatch } = alignWords(words, latinWords);
  const seams = new Map<number, Seam>();
  if (mismatch > maximumMismatch) {
    return seams;
  }

  const insideException = positionsInsideException(words);
  matches.forEach(({ arabic: position, latin }) => {
    const current = tokens[position - 1];
    const next = tokens[position];
    if (!current || !next || insideException.has(position) || isCountMarker(next.text)) {
      return;
    }

    let latinEnd = latin;
    while (isCountMarker(latinWords[latinEnd] ?? "")) {
      latinEnd += 1;
    }

    const isNewLine = source.slice(current.end, next.start).includes("\n");
    const arabicPause = endsWithPause(current.text);
    const latinPause = /[,.;:)]$/u.test(latinWords[latinEnd - 1] ?? "");
    if (isNewLine || arabicPause || latinPause) {
      const pause = arabicPause && latinPause ? seamCost.pauseInBoth : seamCost.pause;
      const continues = opensWithConjunction(next.text, latinWords[latinEnd] ?? "");
      const opening = requestOpeners.has(bareWord(next.text))
        ? seamCost.newRequest
        : continues
          ? seamCost.pauseBeforeConjunction
          : 0;
      seams.set(position, { cost: (isNewLine ? seamCost.newLine : pause) + opening, isPause: true, latinEnd });
      return;
    }
    if (neverLast.has(bareWord(current.text)) || divineName.has(bareWord(next.text))) {
      return;
    }
    const cost = costBetween(current.text, next.text, latinWords[latinEnd] ?? "");
    seams.set(position, { cost, isPause: false, latinEnd });
  });
  return seams;
}

/** Short enough to hold in mind, long enough to mean something. */
function lengthCost(wordCount: number): number {
  const costs = [0, 3.6, 0.6, 0, 0.3, 2, 4, 7, 10];
  return costs[wordCount] ?? 10 + (wordCount - 8) * 4;
}

/** Picks the cheapest way through the seams, from the first word to the last. */
function choosePath(tokens: readonly Token[], seams: ReadonlyMap<number, Seam>): number[] {
  const stops = [0, ...[...seams.keys()].sort((left, right) => left - right), tokens.length];
  const best = new Map<number, { readonly cost: number; readonly from: number }>([[0, { cost: 0, from: 0 }]]);

  stops.slice(1).forEach((end) => {
    stops
      .filter((start) => start < end)
      .forEach((start) => {
        const length = tokens.slice(start, end).filter((token) => isArabicWord(token.text)).length;
        const skippedPauses = stops.filter((stop) => stop > start && stop < end && seams.get(stop)?.isPause).length;
        const cost =
          (best.get(start)?.cost ?? Infinity) +
          lengthCost(length) +
          skippedPauses * skippedPauseCost +
          (seams.get(end)?.cost ?? 0);
        if (cost < (best.get(end)?.cost ?? Infinity)) {
          best.set(end, { cost, from: start });
        }
      });
  });

  const path: number[] = [];
  for (let end = tokens.length; end > 0; end = best.get(end)?.from ?? 0) {
    path.unshift(end);
  }
  return path;
}

export function buildChunks(arabic: string, latin: string): DuaChunk[] {
  // A few upstream texts open with a note in Indonesian. It is not recited.
  const words = tokenize(arabic);
  const firstArabic = words.findIndex((token) => isArabicWord(token.text));
  if (firstArabic < 0) {
    return [];
  }
  const recited = words.slice(firstArabic);
  const latinWords = latin.split(/\s+/u).filter((word) => word.length > 0);

  const seams = findSeams(recited, latinWords, arabic);
  const path = choosePath(recited, seams);

  let start = 0;
  let latinStart = 0;
  return path.map((end, index) => {
    const latinEnd = end === recited.length ? latinWords.length : (seams.get(end)?.latinEnd ?? latinStart);
    const chunk: DuaChunk = {
      sequence: index,
      arabicStart: recited[start]?.start ?? 0,
      arabicEnd: recited[end - 1]?.end ?? 0,
      latinSegment: latinWords.slice(latinStart, latinEnd).join(" "),
      visualGroup: (index % visualGroupCount) + 1,
    };
    start = end;
    latinStart = latinEnd;
    return chunk;
  });
}
