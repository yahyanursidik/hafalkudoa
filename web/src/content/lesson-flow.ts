import type { DuaProgress } from "./progress.js";

/**
 * Which steps a lesson needs today.
 *
 * A new doa is heard and understood before it is asked for: young children
 * only profit from recalling once they have met the words a few times. A doa
 * that already sits well goes straight to recalling, with help one tap away.
 */
export type Footing = "baru" | "tumbuh" | "kuat";

export function footingFor(item: DuaProgress | undefined): Footing {
  if (!item || item.streakOfRecalls === 0) {
    return "baru";
  }
  return item.status === "hafal" ? "kuat" : "tumbuh";
}

export type PaudStep = "dengar" | "kapan" | "sama" | "arti" | "bisa" | "selesai";

export function paudSteps(
  footing: Footing,
  { hasMoment, sharesOpening }: { readonly hasMoment: boolean; readonly sharesOpening: boolean },
): readonly PaudStep[] {
  const when: readonly PaudStep[] = hasMoment ? ["kapan"] : [];
  if (footing === "kuat") {
    return ["bisa", "selesai"];
  }
  if (footing === "tumbuh") {
    return ["dengar", ...when, "bisa", "selesai"];
  }
  return ["dengar", ...when, sharesOpening ? "sama" : "arti", "bisa", "selesai"];
}

/** How often a PAUD child hears the doa before the next step steps forward. */
export function listensFor(footing: Footing): number {
  return footing === "baru" ? 3 : 1;
}

export type SdStep = "mulai" | "potong" | "pasang" | "pudar" | "nilai" | "selesai";

export function sdSteps(footing: Footing, { hasMeanings }: { readonly hasMeanings: boolean }): readonly SdStep[] {
  const match: readonly SdStep[] = hasMeanings ? ["pasang"] : [];
  if (footing === "kuat") {
    return ["pudar", "nilai", "selesai"];
  }
  if (footing === "tumbuh") {
    return [...match, "pudar", "nilai", "selesai"];
  }
  return ["mulai", "potong", ...match, "pudar", "nilai", "selesai"];
}

/** 0 shows Arabic and Latin, 1 only Arabic, 2 nothing until a part is tapped. */
export const helpLevels = ["Arab dan Latin", "Arab saja", "Tanpa teks"] as const;
export type HelpLevel = 0 | 1 | 2;

export function firstHelpFor(footing: Footing): HelpLevel {
  if (footing === "baru") {
    return 0;
  }
  return footing === "tumbuh" ? 1 : 2;
}

/** Screens hold at most four parts, and never leave a single one behind. */
export function partPages(count: number, most = 4): readonly (readonly number[])[] {
  const pageCount = Math.max(1, Math.ceil(count / most));
  const pages: number[][] = [];
  let next = 0;
  for (let page = 0; page < pageCount; page += 1) {
    const size = Math.ceil((count - next) / (pageCount - page));
    pages.push(Array.from({ length: size }, (_, index) => next + index));
    next += size;
  }
  return pages;
}

/** The same seed gives the same order, and the order is never the right answer. */
export function mixed<Item>(items: readonly Item[], seed: number): readonly Item[] {
  if (items.length < 2) {
    return items;
  }
  let state = (Math.abs(Math.trunc(seed)) * 2_654_435_761 + 1_013_904_223) >>> 0;
  const random = (): number => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return state / 2 ** 32;
  };
  const order = [...items];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const held = order[index] as Item;
    order[index] = order[other] as Item;
    order[other] = held;
  }
  const isUnchanged = order.every((item, index) => item === items[index]);
  return isUnchanged ? [...items.slice(1), items[0] as Item] : order;
}

/** A small stable number for a text, so a lesson keeps its order while it is open. */
export function seedOf(text: string): number {
  return [...text].reduce((total, letter) => (Math.imul(total, 31) + (letter.codePointAt(0) ?? 0)) >>> 0, 7);
}
