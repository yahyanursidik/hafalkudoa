/**
 * Matches an Arabic text to its Latin transliteration, word by word.
 *
 * The two never have the same number of words: "الْحَمْدُ لِلَّهِ الَّذِي" is one Latin word
 * ("Alhamdulillaahil-ladzii") and "وَبِكَ" is two ("wa bika"). Counting words
 * therefore pairs the wrong ones. Both spellings do share their consonants, so
 * those are aligned instead, and a pair of word ends counts as a match only
 * where the best alignment passes through both.
 *
 * Nothing here changes either text. The result is a list of word positions.
 */

type Sound = { readonly symbol: string; readonly weak: boolean };

/** Ends after Arabic word `arabic` and Latin word `latin` (both 1-based). */
export type WordMatch = { readonly arabic: number; readonly latin: number };

export type Alignment = {
  readonly matches: readonly WordMatch[];
  /** 0 when every consonant agrees; near 1 when the texts are unrelated. */
  readonly mismatch: number;
};

/** Consonants, written the way the upstream transliteration writes them. */
const arabicConsonants: Readonly<Record<string, string>> = {
  ب: "b", ت: "t", ث: "ts", ج: "j", ح: "h", خ: "kh", د: "d", ذ: "dz", ر: "r", ز: "z", س: "s", ش: "sy",
  ص: "sh", ض: "dh", ط: "th", ظ: "zh", ع: "'", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n",
  ه: "h", ة: "h", و: "w", ي: "y", ى: "y",
};

const shadda = "\u0651";
const vowelMarks = /[\u064B-\u0650]/u;
const tanwin = /[\u064B-\u064D]/u;
const arabicMark = /[\u064B-\u065F\u0670\u0640]/u;

/** Spellings that stand in for each other across scribes and recitation rules. */
const nearSounds: readonly ReadonlySet<string>[] = [
  new Set(["s", "sh", "sy", "ts", "z"]),
  new Set(["d", "dh", "dz", "zh", "z"]),
  new Set(["t", "th", "h"]),
  new Set(["k", "q", "kh"]),
  new Set(["h", "kh"]),
  new Set(["n", "m", "l"]),
];

const weakCost = 0.3;
const nearCost = 0.5;
const wrongCost = 1.5;
const tolerance = 1e-6;

/** Stands for a word with no consonant at all, such as "أَوْ" / "au". */
const vowelOnly: Sound = { symbol: "~", weak: true };

const countMarker = /^[("]*(\d+)\s*[x×][)".,،]*$/iu;

export function isCountMarker(word: string): boolean {
  return countMarker.test(word);
}

export function isArabicWord(word: string): boolean {
  return /[\u0621-\u064A]/u.test(word);
}

type Letter = { readonly character: string; readonly marks: string };

function lettersOf(word: string): Letter[] {
  const letters: { character: string; marks: string }[] = [];
  for (const character of word) {
    const previous = letters.at(-1);
    if (arabicMark.test(character)) {
      if (previous) {
        previous.marks += character;
      }
    } else if (/[\u0621-\u064A]/u.test(character)) {
      letters.push({ character, marks: "" });
    }
  }
  return letters;
}

function soundsOfArabic(word: string): Sound[] {
  const sounds: Sound[] = [];
  const letters = lettersOf(word);

  letters.forEach((letter, index) => {
    const symbol = arabicConsonants[letter.character];
    const next = letters[index + 1];
    const isVoiced = vowelMarks.test(letter.marks) || letter.marks.includes(shadda);
    const isLongVowel = "ويى".includes(letter.character) && !isVoiced;
    // The article's lam is silent before a doubled letter: "الرَّجِيمِ" is "ar-rojiim".
    const isSilentLam = letter.character === "ل" && letter.marks === "" && (next?.marks.includes(shadda) ?? false);

    if (symbol && !isLongVowel && !isSilentLam) {
      sounds.push({ symbol, weak: letter.character === "ة" || letter.character === "ع" });
    }
    // Read as "-an/-in/-un" mid-phrase, and dropped at a stop.
    if (tanwin.test(letter.marks)) {
      sounds.push({ symbol: "n", weak: true });
    }
  });

  return sounds.length > 0 ? sounds : [vowelOnly];
}

const latinSound = /kh|dz|sy|sh|dh|th|zh|gh|ts|[bcdfghjklmnpqrstvwyz]|'|[aeiou]/gu;

function soundsOfLatin(word: string): Sound[] {
  const sounds: Sound[] = [];
  let previous = "";
  for (const [symbol] of word.toLowerCase().replace(/[‘’ʿʾ`]/gu, "'").matchAll(latinSound)) {
    const isVowel = /[aeiou]/u.test(symbol);
    // "rabbi" and "war-ruuh" spell one doubled consonant twice.
    if (!isVowel && symbol !== previous) {
      sounds.push({ symbol, weak: symbol === "'" });
    }
    previous = isVowel ? "" : symbol;
  }
  return sounds.length > 0 ? sounds : [vowelOnly];
}

function skipCost(sound: Sound): number {
  return sound.weak ? weakCost : 1;
}

function pairCost(left: Sound, right: Sound): number {
  if (left.symbol === right.symbol) {
    return 0;
  }
  return nearSounds.some((group) => group.has(left.symbol) && group.has(right.symbol)) ? nearCost : wrongCost;
}

/** costs[i][j]: the cheapest way to match the first i sounds to the first j. */
function alignmentCosts(left: readonly Sound[], right: readonly Sound[]): number[][] {
  const costs: number[][] = [];
  for (let i = 0; i <= left.length; i += 1) {
    const row: number[] = [];
    for (let j = 0; j <= right.length; j += 1) {
      const leftSound = left[i - 1];
      const rightSound = right[j - 1];
      const options = [
        leftSound && rightSound ? (costs[i - 1]?.[j - 1] ?? Infinity) + pairCost(leftSound, rightSound) : Infinity,
        leftSound ? (costs[i - 1]?.[j] ?? Infinity) + skipCost(leftSound) : Infinity,
        rightSound ? (row[j - 1] ?? Infinity) + skipCost(rightSound) : Infinity,
      ];
      row.push(i === 0 && j === 0 ? 0 : Math.min(...options));
    }
    costs.push(row);
  }
  return costs;
}

function wordEnds(words: readonly (readonly Sound[])[]): number[] {
  let end = 0;
  return words.map((sounds) => (end += sounds.length));
}

function align(arabic: readonly (readonly Sound[])[], latin: readonly (readonly Sound[])[]): Alignment {
  const left = arabic.flat();
  const right = latin.flat();
  const forward = alignmentCosts(left, right);
  const backward = alignmentCosts([...left].reverse(), [...right].reverse());
  const total = forward[left.length]?.[right.length] ?? Infinity;
  const latinEnds = wordEnds(latin);

  const matches = wordEnds(arabic).flatMap((arabicEnd, arabicIndex): WordMatch[] => {
    const latinIndex = latinEnds.findIndex((latinEnd) => {
      const through =
        (forward[arabicEnd]?.[latinEnd] ?? Infinity) +
        (backward[left.length - arabicEnd]?.[right.length - latinEnd] ?? Infinity);
      return through - total < tolerance;
    });
    return latinIndex >= 0 ? [{ arabic: arabicIndex + 1, latin: latinIndex + 1 }] : [];
  });

  return { matches, mismatch: total / Math.max(left.length, right.length, 1) };
}

/**
 * "alhamdulillaah (3x)," can stand for Arabic that is written out three times.
 * The phrase before the marker then carries all three, as one piece.
 */
function expandCounts(words: readonly string[], sounds: readonly Sound[][]): Sound[][] {
  const expanded = sounds.map((entry) => [...entry]);
  words.forEach((word, index) => {
    const times = Number(countMarker.exec(word)?.[1] ?? 0);
    if (times < 2 || times > 10) {
      return;
    }
    let start = index;
    while (start > 0 && (start === index || !/[,.)]$/u.test(words[start - 1] ?? ""))) {
      start -= 1;
    }
    const phrase = expanded.slice(start, index).flat();
    for (let cleared = start; cleared < index; cleared += 1) {
      expanded[cleared] = [];
    }
    expanded[index] = Array.from({ length: times }, () => phrase).flat();
  });
  return expanded;
}

export function alignWords(arabicWords: readonly string[], latinWords: readonly string[]): Alignment {
  const arabic = arabicWords.map((word) => (isCountMarker(word) ? [] : soundsOfArabic(word)));
  const latin = latinWords.map((word) => (isCountMarker(word) ? [] : soundsOfLatin(word)));
  const asWritten = align(arabic, latin);

  const isShortened = latinWords.some(isCountMarker) && !arabicWords.some(isCountMarker);
  if (!isShortened) {
    return asWritten;
  }
  const writtenOut = align(arabic, expandCounts(latinWords, latin));
  return writtenOut.mismatch < asWritten.mismatch ? writtenOut : asWritten;
}
