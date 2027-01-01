import { describe, expect, it } from "vitest";

import { getCatalogueDua, listCatalogue } from "../src/content/catalogue.js";
import { buildChunks } from "../src/content/chunking.js";

/** Real doa, looked up by their upstream number: the rules only make sense on recited text. */
function dua(number: string) {
  const listed = listCatalogue().find((item) => item.externalId === number);
  if (!listed) {
    throw new Error(`Doa ${number} is not in the bundle.`);
  }
  return getCatalogueDua(listed.id);
}

function pairs(number: string): [string, string][] {
  const { arabic, latin } = dua(number);
  return buildChunks(arabic, latin).map((chunk) => [arabic.slice(chunk.arabicStart, chunk.arabicEnd), chunk.latinSegment]);
}

describe("memorisation chunks", () => {
  it("gives every phrase the Latin that says the same words", () => {
    expect(pairs("1")).toEqual([
      ["بِاسْمِكَ رَبِّيْ وَضَعْتُ جَنْبِيْ،", "Bismika robbii wa dho'tu janbii,"],
      ["وَبِكَ أَرْفَعُهُ،", "wa bika arfa'uhu,"],
      ["إِنْ أَمْسَكْتَ نَفْسِيْ فَارْحَمْهَا،", "in amsakta nafsii farhamhaa,"],
      ["وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا", "wa in arsaltahaa fahfazhhaa"],
      ["بِمَا تَحْفَظُ بِهِ", "bimaa tahfazhu bihi"],
      ["عِبَادَكَ الصَّالِحِيْنَ", "'ibaadakash-sholihiin."],
    ]);
  });

  it("keeps a \"laa … illaa\" sentence in one chunk", () => {
    expect(pairs("128")).toEqual([
      ["بِسْمِ اللَّهِ،", "Bismillaah,"],
      ["تَوَكَّلْتُ عَلَى اللَّهِ،", "tawakkaltu 'alallaah,"],
      ["لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ", "laa haula wa laa quwwata illaa billaah."],
    ]);
  });

  it("pairs a phrase written out three times with its single \"(3x)\"", () => {
    expect(pairs("48")).toEqual(
      expect.arrayContaining([
        ["اَلْحَمْدُ لِلَّهِ، اَلْحَمْدُ لِلَّهِ، اَلْحَمْدُ لِلَّهِ،", "alhamdulillaah (3x),"],
        ["اَللَّهُ أَكْبَرُ، اَللَّهُ أَكْبَرُ، اَللَّهُ أَكْبَرُ،", "allaahu akbar (3x),"],
      ]),
    );
  });

  it("does not recite the Indonesian note some texts open with", () => {
    const { arabic, latin } = dua("209");
    const [first] = buildChunks(arabic, latin);

    expect(first?.arabicStart).toBeGreaterThan(0);
    expect(arabic.slice(first?.arabicStart, first?.arabicEnd)).toBe("اَلْحَمْدُ لِلَّهِ");
  });

  it("loses no word of either script", () => {
    listCatalogue().forEach((item) => {
      const { arabic, latin } = getCatalogueDua(item.id);
      const chunks = buildChunks(arabic, latin);
      const words = (text: string) => text.split(/\s+/u).filter(Boolean);

      expect(chunks.flatMap((chunk) => words(arabic.slice(chunk.arabicStart, chunk.arabicEnd)))).toEqual(
        words(arabic.slice(chunks[0]?.arabicStart)),
      );
      expect(chunks.flatMap((chunk) => words(chunk.latinSegment))).toEqual(words(latin));
    });
  });

  it("numbers chunks in order and cycles their colour groups", () => {
    const { arabic, latin } = dua("48");
    const chunks = buildChunks(arabic, latin);

    expect(chunks.map((chunk) => chunk.sequence)).toEqual(chunks.map((_chunk, index) => index));
    expect(chunks.slice(0, 6).map((chunk) => chunk.visualGroup)).toEqual([1, 2, 3, 4, 5, 1]);
  });

  it("does not split at all when the Latin is not this text", () => {
    const { arabic } = dua("1");
    const chunks = buildChunks(arabic, "satu dua tiga empat lima enam tujuh delapan sembilan sepuluh");

    expect(chunks).toHaveLength(1);
    expect(arabic.slice(chunks[0]?.arabicStart, chunks[0]?.arabicEnd)).toBe(arabic);
  });

  it("returns nothing for blank Arabic instead of inventing a chunk", () => {
    expect(buildChunks("   ", "apa pun")).toEqual([]);
  });
});
