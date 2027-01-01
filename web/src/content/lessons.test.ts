import { describe, expect, it } from "vitest";

import { getCatalogueDua, listCatalogue } from "../../../src/content/catalogue.js";
import {
  isPlaceId,
  lessonFor,
  lessonsIn,
  paudPath,
  pictureIds,
  placeIds,
  sameOpeningIds,
  sdPath,
  type Lesson,
} from "./lessons.js";

const ids = new Map(listCatalogue().map((item) => [item.externalId, item.id]));

function catalogueDua(externalId: string) {
  const id = ids.get(externalId);
  if (!id) {
    throw new Error(`doa ${externalId} is not in the catalogue`);
  }
  return getCatalogueDua(id);
}

const squeeze = (text: string): string => text.replace(/\s+/gu, " ").trim();
const paths: readonly (readonly [string, readonly Lesson[]])[] = [
  ["PAUD", paudPath],
  ["SD awal", sdPath],
];

describe.each(paths)("%s path", (_name, path) => {
  it("offers twelve different doa that the catalogue really holds", () => {
    expect(path).toHaveLength(12);
    expect(new Set(path.map((lesson) => lesson.externalId)).size).toBe(12);
    path.forEach((lesson) => expect(() => catalogueDua(lesson.externalId)).not.toThrow());
  });

  it("gives every room of the house something to learn", () => {
    placeIds.forEach((place) => {
      expect(path.some((lesson) => lesson.place === place), place).toBe(true);
    });
  });
});

describe("meanings beside each chunk", () => {
  it.each(sdPath.map((lesson) => [lesson.externalId, lesson] as const))(
    "doa %s only divides the catalogue translation, never rewrites it",
    (externalId, lesson) => {
      const dua = catalogueDua(externalId);
      expect(lesson.meanings).toHaveLength(dua.chunks.length);
      expect(lesson.meanings.join(" ")).toBe(squeeze(dua.translation));
    },
  );
});

describe("PAUD questions", () => {
  it("never offers a wrong picture whose doa has the same words", () => {
    const arabicByPicture = new Map(paudPath.map((lesson) => [lesson.picture, catalogueDua(lesson.externalId).arabic]));
    paudPath.forEach((lesson) => {
      const own = catalogueDua(lesson.externalId).arabic;
      lesson.decoys.forEach((decoy) => {
        expect(decoy).not.toBe(lesson.picture);
        expect(arabicByPicture.get(decoy), `${lesson.externalId} with ${decoy}`).not.toBe(own);
      });
      expect(new Set(lesson.decoys).size).toBe(2);
    });
  });

  it("joins three moments only because their Arabic is identical", () => {
    const texts = sameOpeningIds.map((externalId) => catalogueDua(externalId).arabic);
    expect(new Set(texts).size).toBe(1);
  });
});

describe("looking up lessons", () => {
  it("keeps the learning order inside a room", () => {
    expect(lessonsIn("paud", "tidur").map((lesson) => lesson.externalId)).toEqual(["2", "6"]);
    expect(lessonsIn("sd", "keluarga").map((lesson) => lesson.externalId)).toEqual(["197", "172", "214"]);
  });

  it("answers per mode, because the two paths differ", () => {
    expect(lessonFor("paud", "135")?.label).toBe("Sebelum makan");
    expect(lessonFor("sd", "135")).toBeUndefined();
  });

  it("uses every picture at least once and no unknown room", () => {
    const used = new Set([...paudPath, ...sdPath].map((lesson) => lesson.picture));
    expect([...pictureIds].filter((picture) => !used.has(picture))).toEqual([]);
    expect(isPlaceId("dapur")).toBe(false);
    expect(isPlaceId("makan")).toBe(true);
  });
});
