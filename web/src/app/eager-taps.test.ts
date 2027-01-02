import { describe, expect, it } from "vitest";

import { isEcho, type Tap } from "./eager-taps.js";

const at = (time: number, x = 60, y = 30): Tap => ({ x, y, time });

/** The taps that count, when each is compared with the one before it. */
function pressesIn(taps: readonly Tap[]): readonly number[] {
  return taps.flatMap((tap, index) => (isEcho(tap, taps[index - 1]) ? [] : [tap.time]));
}

describe("eager taps", () => {
  it("takes a double tap as one press", () => {
    expect(pressesIn([at(1000), at(1160)])).toEqual([1000]);
  });

  it("takes a small hand that keeps tapping as one press, however long it goes on", () => {
    expect(pressesIn([at(0), at(300), at(600), at(900), at(1200), at(1500)])).toEqual([0]);
  });

  it("allows for a finger that wanders a little", () => {
    expect(pressesIn([at(0, 60, 30), at(250, 78, 44)])).toEqual([0]);
  });

  it("hears the next press after a pause", () => {
    expect(pressesIn([at(0), at(700)])).toEqual([0, 700]);
  });

  it("hears a quick tap somewhere else, such as the way home right after entering a room", () => {
    expect(pressesIn([at(0, 180, 300), at(60, 60, 30)])).toEqual([0, 60]);
  });
});
