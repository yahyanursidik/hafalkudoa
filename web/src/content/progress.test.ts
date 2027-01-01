import { describe, expect, it } from "vitest";

import {
  activeChild,
  addChild,
  addDays,
  changeChild,
  childLabel,
  clearProgress,
  dailyTargetMet,
  dayKey,
  daysBetween,
  defaultSettings,
  describeDay,
  dueDuaIds,
  emptyProgressState,
  firstProgressStorageKey,
  forgetDua,
  intervalFor,
  lampFor,
  masteryThreshold,
  newChild,
  progressStorageKey,
  readProgress,
  recordReview,
  removeChild,
  selectChild,
  sessionsOn,
  statusOf,
  summarize,
  updateSettings,
  writeProgress,
  type ChildRecord,
} from "./progress.js";

const monday = new Date(2026, 9, 5, 9, 0, 0);
const tuesday = new Date(2026, 9, 6, 9, 0, 0);
const thursday = new Date(2026, 9, 8, 9, 0, 0);
const child = newChild("anak-1", "Aisyah", "paud");

function practise(record: ChildRecord, times: number, duaId = "dua-1"): ChildRecord {
  let current = record;
  for (let index = 0; index < times; index += 1) {
    current = recordReview(current, duaId, "lancar", new Date(2026, 9, 5 + index, 9, 0, 0));
  }
  return current;
}

describe("day arithmetic", () => {
  it("uses the child's local day, not UTC", () => {
    expect(dayKey(new Date(2026, 0, 1, 23, 30))).toBe("2026-01-01");
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(daysBetween("2026-02-28", "2026-03-01")).toBe(1);
  });
});

describe("review scheduling", () => {
  it("spaces a doa further out each time it is recalled", () => {
    expect(intervalFor(1)).toBe(1);
    expect(intervalFor(2)).toBe(2);
    expect(intervalFor(3)).toBe(4);
    expect(intervalFor(99)).toBe(30);
  });

  it("counts a doa as memorised after recalls on three days", () => {
    const record = practise(child, masteryThreshold);
    expect(statusOf(record, "dua-1")).toBe("hafal");
    expect(summarize(record, thursday).memorised).toBe(1);
  });

  it("does not call it memorised for three rounds on one day", () => {
    let record = child;
    for (let round = 0; round < 3; round += 1) {
      record = recordReview(record, "dua-1", "lancar", monday);
    }
    expect(statusOf(record, "dua-1")).toBe("belajar");
    expect(record.items["dua-1"]).toMatchObject({ streakOfRecalls: 1, reviews: 3, dueOn: "2026-10-06" });
  });

  it("brings a forgotten doa back tomorrow without erasing the practice", () => {
    const forgotten = recordReview(practise(child, 3), "dua-1", "belum", thursday);
    expect(statusOf(forgotten, "dua-1")).toBe("belajar");
    expect(forgotten.items["dua-1"]?.dueOn).toBe("2026-10-09");
    expect(forgotten.items["dua-1"]?.reviews).toBe(4);
  });

  it("keeps what was earned after a small slip, and asks again tomorrow", () => {
    const slipped = recordReview(practise(child, 3), "dua-1", "sedikit", thursday);
    expect(statusOf(slipped, "dua-1")).toBe("hafal");
    expect(slipped.items["dua-1"]).toMatchObject({ streakOfRecalls: 3, dueOn: "2026-10-09" });
  });

  it("keeps tomorrow's appointment when the retry after a slip goes well", () => {
    const slipped = recordReview(practise(child, 4), "dua-1", "sedikit", new Date(2026, 9, 15));
    const retried = recordReview(slipped, "dua-1", "lancar", new Date(2026, 9, 15));
    expect(retried.items["dua-1"]).toMatchObject({ streakOfRecalls: 4, dueOn: "2026-10-16" });
  });

  it("lists only doa whose review day has arrived", () => {
    const record = recordReview(child, "dua-1", "lancar", monday);
    expect(dueDuaIds(record, monday)).toEqual([]);
    expect(dueDuaIds(record, tuesday)).toEqual(["dua-1"]);
  });
});

describe("lamps", () => {
  it("glows after the first practice, whatever the outcome, and shines when memorised", () => {
    expect(lampFor(child, "dua-1")).toBe(0);
    expect(lampFor(recordReview(child, "dua-1", "belum", monday), "dua-1")).toBe(1);
    expect(lampFor(practise(child, 3), "dua-1")).toBe(2);
    expect(lampFor(undefined, "dua-1")).toBe(0);
  });
});

describe("daily rhythm", () => {
  it("counts sessions per day against the target", () => {
    const record = recordReview(child, "dua-1", "lancar", monday);
    expect(sessionsOn(record, monday)).toBe(1);
    expect(dailyTargetMet(record, monday)).toBe(true);
    expect(dailyTargetMet(updateSettings(record, { dailyTarget: 2 }), monday)).toBe(false);
    expect(sessionsOn(record, tuesday)).toBe(0);
  });
});

describe("several children on one device", () => {
  const family = addChild(addChild(emptyProgressState(), "Aisyah", "paud"), " Umar ", "sd");

  it("keeps each child's record apart", () => {
    const practised = changeChild(family, "anak-1", (record) => recordReview(record, "dua-1", "lancar", monday));
    expect(practised.children.map((record) => Object.keys(record.items).length)).toEqual([1, 0]);
  });

  it("opens with the child added last and can switch back", () => {
    expect(activeChild(family)).toMatchObject({ id: "anak-2", name: "Umar", mode: "sd" });
    expect(activeChild(selectChild(family, "anak-1"))?.name).toBe("Aisyah");
    expect(selectChild(family, "anak-99")).toBe(family);
  });

  it("never reuses the number of a child who is still here", () => {
    const next = addChild(removeChild(family, "anak-1"), "", "paud");
    expect(next.children.map((record) => record.id)).toEqual(["anak-2", "anak-3"]);
  });

  it("asks the first question again once the last child is removed", () => {
    const empty = removeChild(removeChild(family, "anak-1"), "anak-2");
    expect(empty).toEqual(emptyProgressState());
  });

  it("finds a name for a child whose name was left blank", () => {
    const unnamed = addChild(family, "  ", "paud");
    expect(childLabel(unnamed.children[2] ?? child, unnamed.children)).toBe("Anak 3");
  });
});

describe("storage", () => {
  function memoryStorage(initial: Record<string, string> = {}) {
    const values = new Map(Object.entries(initial));
    return {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, next: string) => void values.set(key, next),
      removeItem: (key: string) => void values.delete(key),
      keys: () => [...values.keys()],
    };
  }

  const firstVersion = {
    version: 1,
    items: {
      "dua-1": { duaId: "dua-1", status: "hafal", streakOfRecalls: 3, reviews: 5, lastReviewedOn: "2026-10-05", dueOn: "2026-10-09" },
      "dua-2": { duaId: "dua-2", status: "baru", streakOfRecalls: 0, reviews: 2, lastReviewedOn: "2026-10-05", dueOn: "2026-10-06" },
    },
    settings: { ...defaultSettings, arabicSize: "large", latinLarge: false, dailyTarget: 3 },
    streakDays: 2,
    longestStreakDays: 4,
    lastPracticeOn: "2026-10-05",
    sessionsByDay: { "2026-10-05": 2 },
  };

  it("starts with large visible Latin for a new reader", () => {
    expect(newChild("anak-1", "", "sd").settings).toMatchObject({ latinVisible: true, latinLarge: true });
  });

  it("round-trips a family", () => {
    const storage = memoryStorage();
    const state = changeChild(addChild(emptyProgressState(), "Aisyah", "paud"), "anak-1", (record) => practise(record, 2));
    expect(writeProgress(storage, state)).toBe(true);
    expect(readProgress(storage)).toEqual(state);
  });

  it("brings the single child of version 0.2 along, practice and preferences included", () => {
    const state = readProgress(memoryStorage({ [firstProgressStorageKey]: JSON.stringify(firstVersion) }));
    expect(state.isSetUp).toBe(false);
    expect(activeChild(state)).toMatchObject({
      items: { "dua-1": firstVersion.items["dua-1"] },
      settings: { arabicSize: "large", latinLarge: false, dailyTarget: 3 },
      sessionsByDay: { "2026-10-05": 2 },
    });
    expect(statusOf(activeChild(state), "dua-2")).toBe("belajar");
  });

  it("prefers the new record once there is one", () => {
    const storage = memoryStorage({ [firstProgressStorageKey]: JSON.stringify(firstVersion) });
    writeProgress(storage, addChild(emptyProgressState(), "Umar", "sd"));
    expect(activeChild(readProgress(storage))?.name).toBe("Umar");
  });

  it("loses one damaged value, not the record around it", () => {
    const state = addChild(emptyProgressState(), "Aisyah", "paud");
    const practised = changeChild(state, "anak-1", (record) => practise(practise(record, 2), 1, "dua-2"));
    const damaged = JSON.parse(JSON.stringify(practised)) as { children: { items: Record<string, unknown>; settings: Record<string, unknown> }[] };
    const record = damaged.children[0];
    if (!record) {
      throw new Error("no child to damage");
    }
    record.items["dua-2"] = { duaId: "dua-2", status: "hafal" };
    record.settings = { dailyTarget: 99, arabicSize: "large" };

    const read = activeChild(readProgress(memoryStorage({ [progressStorageKey]: JSON.stringify(damaged) })));
    expect(Object.keys(read?.items ?? {})).toEqual(["dua-1"]);
    expect(read?.settings).toEqual({ ...defaultSettings, arabicSize: "large" });
    expect(read?.name).toBe("Aisyah");
  });

  it("starts clean rather than throwing on damaged or foreign data", () => {
    const read = (value: string) => readProgress(memoryStorage({ [progressStorageKey]: value }));
    expect(read("not json")).toEqual(emptyProgressState());
    expect(read(JSON.stringify({ version: 99 }))).toEqual(emptyProgressState());
    expect(read("[]")).toEqual(emptyProgressState());
    expect(readProgress(undefined)).toEqual(emptyProgressState());
  });

  it("survives storage that refuses to read or write", () => {
    const refuse = () => {
      throw new Error("blocked");
    };
    const blocked = { getItem: refuse, setItem: refuse, removeItem: refuse };
    expect(readProgress(blocked)).toEqual(emptyProgressState());
    expect(writeProgress(blocked, emptyProgressState())).toBe(false);
    expect(() => clearProgress(blocked)).not.toThrow();
  });

  it("removes everything we stored, the older record too", () => {
    const storage = memoryStorage({ [firstProgressStorageKey]: JSON.stringify(firstVersion) });
    writeProgress(storage, readProgress(storage));
    clearProgress(storage);
    expect(storage.keys()).toEqual([]);
  });
});

describe("removing a doa", () => {
  it("forgets just that doa", () => {
    const record = recordReview(practise(child, 2), "dua-2", "lancar", monday);
    expect(Object.keys(forgetDua(record, "dua-1").items)).toEqual(["dua-2"]);
  });
});

describe("day labels a child hears", () => {
  it("uses words for the near days and a date for the far ones", () => {
    expect(describeDay("2026-10-05", "2026-10-05")).toBe("Hari ini");
    expect(describeDay("2026-10-04", "2026-10-05")).toBe("Hari ini");
    expect(describeDay("2026-10-06", "2026-10-05")).toBe("Besok");
    expect(describeDay("2026-10-07", "2026-10-05")).toBe("Lusa");
    expect(describeDay("2026-10-10", "2026-10-05")).toBe("5 hari lagi");
    expect(describeDay("2026-11-04", "2026-10-05")).toBe("4 November");
  });
});
