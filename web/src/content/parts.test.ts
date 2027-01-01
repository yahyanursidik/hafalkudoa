import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { duaBundleSchema } from "./dua-api.js";
import { arabicWords } from "./familiar.js";
import { sdPath } from "./lessons.js";
import { partsOf, wordsOfPart } from "./parts.js";

const { items } = duaBundleSchema.parse(JSON.parse(readFileSync("web/public/content/dua.json", "utf8")));

describe("partsOf", () => {
  it("covers every Arabic word of every doa exactly once, in order", () => {
    for (const dua of items) {
      const words = arabicWords(dua.arabic);
      const places = partsOf(dua).flatMap((part) => [...wordsOfPart(part)]);
      expect(places, dua.title).toEqual([...new Set(places)].sort((left, right) => left - right));

      // A few stored texts open with an instruction in Indonesian. Only that is left out.
      const skipped = words.filter((_, place) => !places.includes(place));
      expect(skipped.filter((word) => /\p{Script=Arabic}/u.test(word)), dua.title).toEqual([]);
    }
  });

  it("points each part at its own words in the whole text", () => {
    for (const dua of items) {
      const words = arabicWords(dua.arabic);
      for (const part of partsOf(dua)) {
        expect([...wordsOfPart(part)].map((place) => words[place]), dua.title).toEqual(arabicWords(part.arabic));
      }
    }
  });

  it("gives every part of the SD path its own meaning", () => {
    for (const lesson of sdPath) {
      const dua = items.find((item) => item.externalId === lesson.externalId);
      expect(dua).toBeDefined();
      expect(dua && partsOf(dua, lesson.meanings).every((part) => part.meaning)).toBe(true);
    }
  });

  it("shows no meanings at all when they do not line up", () => {
    const dua = { arabic: "أ ب", latin: "a b", chunks: [] };
    expect(partsOf(dua, ["satu", "dua"]).map((part) => part.meaning)).toEqual([null]);
  });

  it("keeps a doa without divisions whole", () => {
    expect(partsOf({ arabic: "أ ب", latin: "a b", chunks: [] })).toEqual([
      { index: 0, arabic: "أ ب", latin: "a b", meaning: null, firstWord: 0, wordCount: 2 },
    ]);
  });
});
