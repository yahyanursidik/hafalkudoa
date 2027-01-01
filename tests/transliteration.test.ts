import { describe, expect, it } from "vitest";

import { alignWords } from "../src/content/transliteration.js";

describe("Arabic to Latin word alignment", () => {
  it("matches several Arabic words joined into one Latin word", () => {
    const { matches } = alignWords(
      ["اَلْحَمْدُ", "لِلَّهِ", "الَّذِيْ", "أَحْيَانَا"],
      ["Alhamdulillaahil-ladzii", "ahyaanaa"],
    );

    expect(matches).toEqual([
      { arabic: 3, latin: 1 },
      { arabic: 4, latin: 2 },
    ]);
  });

  it("matches one Arabic word written as two in Latin", () => {
    const { matches } = alignWords(["وَبِكَ", "أَرْفَعُهُ،"], ["wa", "bika", "arfa'uhu,"]);

    expect(matches).toEqual([
      { arabic: 1, latin: 2 },
      { arabic: 2, latin: 3 },
    ]);
  });

  it("hears the article assimilate into a sun letter", () => {
    const { matches, mismatch } = alignWords(["مِنَ", "الشَّيْطَانِ", "الرَّجِيْمِ"], ["minasy-syaithoonir-rojiim."]);

    expect(matches).toEqual([{ arabic: 3, latin: 1 }]);
    expect(mismatch).toBeLessThan(0.1);
  });

  it("reports a high mismatch for Latin that belongs to another text", () => {
    const { mismatch } = alignWords(["بِاسْمِكَ", "رَبِّيْ", "وَضَعْتُ", "جَنْبِيْ،"], ["laa", "haula", "wa", "laa", "quwwata", "illaa", "billaah."]);

    expect(mismatch).toBeGreaterThan(0.4);
  });
});
