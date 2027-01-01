import { describe, expect, it } from "vitest";

import { getCatalogueDua, listCatalogue } from "../../../src/content/catalogue.js";
import { arabicWords, bareWord, findFamiliar } from "./familiar.js";

const ids = new Map(listCatalogue().map((item) => [item.externalId, item.id]));
const dua = (externalId: string) => getCatalogueDua(ids.get(externalId) ?? "");
const shared = (externalId: string, ...known: readonly string[]) => findFamiliar(dua(externalId), known.map(dua));

describe("comparing Arabic words", () => {
  it("ignores marks and alef variants but keeps the letters", () => {
    expect(bareWord("اَللَّهُمَّ")).toBe(bareWord("اللَّهُمَّ"));
    expect(bareWord("هَـٰذَا")).toBe("هذا");
    expect(bareWord("أَنْتَ،")).toBe("انت");
    expect(bareWord("(3x)")).toBe("");
  });
});

describe("what a child already knows", () => {
  it("finds the opening of the sneezing doa in the waking doa", () => {
    const familiar = shared("7", "189");
    expect([...(familiar?.words ?? [])]).toEqual([0, 1]);
    expect(familiar).toMatchObject({ title: "Doa Bersin", latin: "Alhamdulillaah" });
  });

  it("finds Bismillaah at the door in the eating doa", () => {
    expect(shared("128", "135")).toMatchObject({ latin: "Bismillaah", title: "Doa Sebelum Makan" });
  });

  it("finds the long shared ending of the clothes and after-meal doa", () => {
    const familiar = shared("139", "189", "12");
    expect(familiar?.title).toBe("Doa Mengenakan Pakaian");
    expect(familiar?.latin).toContain("min ghoiri haulin minnii, wa laa quwwah");
    expect(familiar?.words.size).toBeGreaterThan(6);
  });

  it("says nothing when the child knows no matching doa", () => {
    expect(shared("7")).toBeNull();
    expect(shared("9", "135", "189")).toBeNull();
    expect(shared("135", "135")).toBeNull();
  });

  it("points at words that exist, for every doa in the catalogue", () => {
    const known = ["135", "189", "2", "20", "95", "68", "197", "11"].map(dua);
    listCatalogue().forEach((item) => {
      const detail = getCatalogueDua(item.id);
      const familiar = findFamiliar(detail, known);
      const count = arabicWords(detail.arabic).length;
      familiar?.words.forEach((position) => expect(position).toBeLessThan(count));
      expect(familiar?.latin).not.toBe("");
    });
  });
});
