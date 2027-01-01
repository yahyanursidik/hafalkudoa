import { describe, expect, it } from "vitest";

import { newChild, recordReview, updateSettings } from "./progress.js";
import { copyForPlan, planForToday } from "./today.js";

const monday = new Date(2026, 9, 5, 9, 0, 0);
const tuesday = new Date(2026, 9, 6, 9, 0, 0);
const candidates = ["a", "b", "c"];
const fresh = newChild("anak-1", "", "paud");
const eager = updateSettings(fresh, { dailyTarget: 3 });

describe("today's single suggestion", () => {
  it("starts a child on the first doa of the path", () => {
    expect(planForToday(fresh, candidates, monday)).toEqual({ kind: "mulai", duaId: "a" });
  });

  it("offers the next untouched doa while the daily target is open", () => {
    const child = recordReview(eager, "a", "lancar", monday);
    expect(planForToday(child, candidates, monday)).toEqual({ kind: "lanjut", duaId: "b" });
  });

  it("stops calling once the daily target is met", () => {
    const child = recordReview(fresh, "a", "lancar", monday);
    expect(planForToday(child, candidates, monday)).toEqual({ kind: "istirahat", dueCount: 0 });
  });

  it("puts a review ahead of new material once it is due", () => {
    const child = recordReview(fresh, "a", "lancar", monday);
    expect(planForToday(child, candidates, tuesday)).toEqual({ kind: "ulangi", duaId: "a", dueCount: 1 });
  });

  it("says how much is still waiting when the day is done", () => {
    const child = recordReview(recordReview(fresh, "a", "lancar", monday), "b", "lancar", monday);
    expect(planForToday(recordReview(child, "a", "lancar", tuesday), candidates, tuesday)).toEqual({
      kind: "istirahat",
      dueCount: 1,
    });
  });

  it("ignores doa that are not in the offered path", () => {
    const child = recordReview(fresh, "zz", "lancar", monday);
    expect(planForToday(child, candidates, tuesday)).toEqual({ kind: "lanjut", duaId: "a" });
  });

  it("says so when the whole path has been covered", () => {
    const child = candidates.reduce((record, id) => recordReview(record, id, "lancar", monday), updateSettings(fresh, { dailyTarget: 5 }));
    expect(planForToday(child, candidates, monday)).toEqual({ kind: "selesai" });
  });
});

describe("the line for the companion", () => {
  it("names the doa instead of counting alone", () => {
    expect(copyForPlan({ kind: "mulai", duaId: "a" }, "Sebelum makan")).toContain("“Sebelum makan”");
    expect(copyForPlan({ kind: "ulangi", duaId: "a", dueCount: 4 }, "Sebelum makan")).toContain("Ada 4 doa");
  });

  it("never presses once the day is done", () => {
    expect(copyForPlan({ kind: "istirahat", dueCount: 0 }, "")).toContain("sudah cukup");
    expect(copyForPlan({ kind: "istirahat", dueCount: 2 }, "")).toContain("boleh diulang besok");
  });
});
