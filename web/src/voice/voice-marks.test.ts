import { describe, expect, it } from "vitest";

import { partAt, rangeOf, usableMarks } from "./voice-marks.js";

const marks = [0, 1.5, 4];

describe("parts inside one recording", () => {
  it("knows which part is being read", () => {
    expect([0, 1.4, 1.5, 3.9, 9].map((seconds) => partAt(marks, seconds))).toEqual([0, 0, 1, 1, 2]);
  });

  it("gives every part its own stretch, up to the end of the recording", () => {
    expect(rangeOf(marks, 6, 0)).toEqual({ from: 0, to: 1.5 });
    expect(rangeOf(marks, 6, 1)).toEqual({ from: 1.35, to: 4 });
    expect(rangeOf(marks, 6, 2)).toEqual({ from: 3.85, to: 6 });
  });

  it("does not trust marks that no longer fit the doa", () => {
    expect(usableMarks(marks, 3)).toEqual(marks);
    expect(usableMarks(marks, 4)).toBeNull();
    expect(usableMarks([0, 2, 1], 3)).toBeNull();
    expect(usableMarks([1, 2, 3], 3)).toBeNull();
    expect(usableMarks([], 0)).toBeNull();
  });
});
