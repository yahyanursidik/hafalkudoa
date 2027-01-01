import { describe, expect, it } from "vitest";

import { publicDuaDetailSchema } from "../src/api/dua.js";
import {
  catalogueChapters,
  catalogueGroups,
  catalogueTags,
  getCatalogueDua,
  listCatalogue,
  parseAudience,
} from "../src/content/catalogue.js";
import { buildChunks } from "../src/content/chunking.js";
import { AppError } from "../src/lib/errors.js";

/**
 * These run without a database. They are the gate that keeps a broken or
 * half-exported bundle from shipping, since the bundle is what users read.
 */
describe("shipped catalogue bundle", () => {
  const items = listCatalogue();

  it("ships the full reviewed catalogue", () => {
    expect(items.length).toBeGreaterThanOrEqual(200);
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
  });

  it("gives every doa the mandatory content, source included", () => {
    items.forEach((item) => {
      const detail = getCatalogueDua(item.id);
      expect(() => publicDuaDetailSchema.parse(detail)).not.toThrow();
      expect(detail.source.trim().length).toBeGreaterThan(0);
      expect(detail.arabic.trim().length).toBeGreaterThan(0);
    });
  });

  it("keeps chunk offsets inside the canonical Arabic they slice", () => {
    items.forEach((item) => {
      const detail = getCatalogueDua(item.id);
      detail.chunks.forEach((chunk) => {
        expect(chunk.arabicEnd).toBeGreaterThan(chunk.arabicStart);
        expect(chunk.arabicEnd).toBeLessThanOrEqual(detail.arabic.length);
        expect(detail.arabic.slice(chunk.arabicStart, chunk.arabicEnd).trim().length).toBeGreaterThan(0);
      });
    });
  });

  it("ships the chunks the current rules produce", () => {
    items.forEach((item) => {
      const detail = getCatalogueDua(item.id);
      expect(detail.chunks, `doa ${item.externalId}: run "npm run doa:rechunk"`).toEqual(
        buildChunks(detail.arabic, detail.latin),
      );
    });
  });

  /**
   * Read from the shipped text alone, without the chunker's own word lists:
   * "laa ilaaha" on its own denies what the whole sentence affirms.
   */
  it("never ends a chunk between a negation and the illaa that completes it", () => {
    const pause = /[،,.;:؛\n]/u;
    const bare = (word: string) => word.replace(/[^\u0621-\u064A]/gu, "");
    const negation = /^(لا|ولا|فلا|ما|وما|لم|ولم|لن|ولن)$/u;
    const exception = /^[("]*إ\u0650?لا/u;

    items.forEach((item) => {
      const { arabic, chunks } = getCatalogueDua(item.id);
      chunks.slice(0, -1).forEach((chunk) => {
        const before = arabic.slice(0, chunk.arabicEnd).split(pause).at(-1) ?? "";
        const after = arabic.slice(chunk.arabicEnd).split(pause)[0] ?? "";
        const isOpen = before.split(/\s+/u).some((word) => negation.test(bare(word)));
        const isCompletedLater = after.split(/\s+/u).some((word) => exception.test(word.replace(/[\u0651\u064E]/gu, "")));
        expect(isOpen && isCompletedLater, `doa ${item.externalId} ends a chunk at "${before.trim()}"`).toBe(false);
      });
    });
  });

  it("curates every doa and keeps a real child path", () => {
    expect(items.every((item) => item.curation !== null)).toBe(true);
    expect(listCatalogue("KIDS").length).toBeGreaterThan(50);
    expect(listCatalogue("KIDS").every((item) => item.curation?.audience === "KIDS")).toBe(true);
  });

  it("derives chapters, groups, and tags from the same bundle", () => {
    expect(catalogueChapters().length).toBeGreaterThan(0);
    expect(catalogueGroups().length).toBeGreaterThan(0);
    expect(catalogueTags().length).toBeGreaterThan(0);
    expect(catalogueChapters().reduce((total, chapter) => total + chapter.total, 0)).toBe(items.length);
  });

  it("answers 404 for an unknown or malformed id", () => {
    expect(() => getCatalogueDua("groups")).toThrow(AppError);
    expect(() => getCatalogueDua("11111111-1111-4111-8111-111111111111")).toThrow(AppError);
  });

  it("rejects an unknown audience filter", () => {
    expect(parseAudience("KIDS")).toBe("KIDS");
    expect(parseAudience("ALL")).toBeUndefined();
    expect(() => parseAudience("bogus")).toThrow(AppError);
  });
});
