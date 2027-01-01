import { describe, expect, it } from "vitest";

import { findDua, isAudienceFilter } from "./catalogue-view.js";
import { duaBundleSchema } from "./dua-api.js";
import { readFileSync } from "node:fs";

const { items } = duaBundleSchema.parse(
  JSON.parse(readFileSync(new URL("../../public/content/dua.json", import.meta.url), "utf8")),
);

describe("finding a doa in the catalogue", () => {
  it("shows everything until something is asked", () => {
    expect(findDua(items, "  ")).toHaveLength(items.length);
  });

  it("finds by title, whatever the letter case", () => {
    const found = findDua(items, "SEBELUM makan");
    expect(found.map((dua) => dua.externalId)).toContain("135");
  });

  it("finds by group and tag as well", () => {
    const tag = items.find((dua) => dua.tags.length > 0)?.tags[0] ?? "";
    expect(findDua(items, tag).length).toBeGreaterThan(0);
  });

  it("keeps to the chosen audience", () => {
    const forKids = findDua(items, "", "KIDS");
    expect(forKids.length).toBeGreaterThan(0);
    expect(forKids.length).toBeLessThan(items.length);
    expect(forKids.every((dua) => dua.curation?.audience === "KIDS")).toBe(true);
  });

  it("returns nothing rather than something close", () => {
    expect(findDua(items, "zzzz tidak ada")).toHaveLength(0);
  });

  it("only trusts known filters from the address bar", () => {
    expect(isAudienceFilter("KIDS")).toBe(true);
    expect(isAudienceFilter("ADULT")).toBe(false);
    expect(isAudienceFilter(null)).toBe(false);
  });
});
