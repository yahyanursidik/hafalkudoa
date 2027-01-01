import { describe, expect, it } from "vitest";

import { firstHelpFor, footingFor, listensFor, mixed, paudSteps, partPages, sdSteps, seedOf } from "./lesson-flow.js";
import { newChild, recordReview } from "./progress.js";

const practised = (...outcomes: readonly ("lancar" | "sedikit" | "belum")[]) =>
  outcomes.reduce(
    (child, outcome, day) => recordReview(child, "dua-1", outcome, new Date(2026, 9, 5 + day)),
    newChild("anak-1", "", "paud"),
  ).items["dua-1"];

describe("how firmly a doa sits", () => {
  it("treats an unmet or forgotten doa as new", () => {
    expect(footingFor(undefined)).toBe("baru");
    expect(footingFor(practised("lancar", "belum"))).toBe("baru");
  });

  it("grows with recalls on different days", () => {
    expect(footingFor(practised("lancar"))).toBe("tumbuh");
    expect(footingFor(practised("lancar", "lancar", "lancar"))).toBe("kuat");
    expect(footingFor(practised("lancar", "lancar", "lancar", "sedikit"))).toBe("kuat");
  });
});

describe("PAUD steps", () => {
  it("lets a child hear the doa before anything is asked", () => {
    expect(paudSteps("baru", { hasMoment: true, sharesOpening: false })).toEqual(["dengar", "kapan", "arti", "bisa", "selesai"]);
    expect(paudSteps("baru", { hasMoment: true, sharesOpening: true })).toContain("sama");
    expect(listensFor("baru")).toBe(3);
  });

  it("shortens the lesson as the doa settles", () => {
    expect(paudSteps("tumbuh", { hasMoment: true, sharesOpening: true })).toEqual(["dengar", "kapan", "bisa", "selesai"]);
    expect(paudSteps("kuat", { hasMoment: true, sharesOpening: true })).toEqual(["bisa", "selesai"]);
  });

  it("skips the moment question when no picture belongs to the doa", () => {
    expect(paudSteps("baru", { hasMoment: false, sharesOpening: false })).toEqual(["dengar", "arti", "bisa", "selesai"]);
  });
});

describe("SD awal steps", () => {
  it("goes from meaning to recalling, with less help each time", () => {
    expect(sdSteps("baru", { hasMeanings: true })).toEqual(["mulai", "potong", "pasang", "pudar", "nilai", "selesai"]);
    expect(sdSteps("tumbuh", { hasMeanings: true })).toEqual(["pasang", "pudar", "nilai", "selesai"]);
    expect(sdSteps("kuat", { hasMeanings: true })).toEqual(["pudar", "nilai", "selesai"]);
    expect([firstHelpFor("baru"), firstHelpFor("tumbuh"), firstHelpFor("kuat")]).toEqual([0, 1, 2]);
  });

  it("does not ask for meanings the catalogue cannot divide", () => {
    expect(sdSteps("baru", { hasMeanings: false })).not.toContain("pasang");
  });
});

describe("parts on a screen", () => {
  it("keeps short doa whole and divides long ones evenly", () => {
    expect(partPages(1)).toEqual([[0]]);
    expect(partPages(4)).toEqual([[0, 1, 2, 3]]);
    expect(partPages(5)).toEqual([[0, 1, 2], [3, 4]]);
    expect(partPages(11).map((page) => page.length)).toEqual([4, 4, 3]);
  });

  it("covers every part once, in order", () => {
    for (let count = 1; count <= 40; count += 1) {
      const pages = partPages(count);
      expect(pages.flat()).toEqual(Array.from({ length: count }, (_, index) => index));
      expect(Math.max(...pages.map((page) => page.length))).toBeLessThanOrEqual(4);
      if (count > 1) {
        expect(Math.min(...pages.map((page) => page.length))).toBeGreaterThan(1);
      }
    }
  });
});

describe("mixed answers", () => {
  it("never shows the answers in the right order, and keeps them all", () => {
    for (let count = 2; count <= 4; count += 1) {
      const items = Array.from({ length: count }, (_, index) => index);
      for (let seed = 0; seed < 200; seed += 1) {
        const order = mixed(items, seed);
        expect(order).not.toEqual(items);
        expect([...order].sort()).toEqual(items);
      }
    }
  });

  it("stays put for one lesson and differs between lessons", () => {
    const items = [0, 1, 2, 3];
    expect(mixed(items, seedOf("128"))).toEqual(mixed(items, seedOf("128")));
    const orders = new Set(["128", "7", "11", "139", "12", "172"].map((id) => mixed(items, seedOf(id)).join()));
    expect(orders.size).toBeGreaterThan(2);
  });
});
