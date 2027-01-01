/**
 * Where each part of a doa sits inside one continuous recording.
 *
 * The companion reads the whole doa in one breath, as it should sound, and
 * taps when moving on. The taps let a child replay a single part without the
 * recording ever being cut, because stopping mid-sentence changes how the last
 * letter is read.
 */
export type PartRange = { readonly from: number; readonly to: number };

/** Marks count only while they still fit the doa: same number of parts, in order. */
export function usableMarks(marks: readonly number[], partCount: number): readonly number[] | null {
  const fits =
    marks.length === partCount &&
    partCount > 0 &&
    marks[0] === 0 &&
    marks.every((mark, index) => index === 0 || mark > (marks[index - 1] ?? 0));
  return fits ? marks : null;
}

export function partAt(marks: readonly number[], seconds: number): number {
  let part = 0;
  marks.forEach((mark, index) => {
    if (seconds >= mark) {
      part = index;
    }
  });
  return part;
}

/** A tap comes a moment after the voice moves on, so each part starts a little early. */
const lead = 0.15;

export function rangeOf(marks: readonly number[], duration: number, part: number): PartRange {
  const start = marks[part] ?? 0;
  const end = marks[part + 1] ?? duration;
  return { from: Math.max(0, start - (part > 0 ? lead : 0)), to: Math.min(duration, end) };
}
