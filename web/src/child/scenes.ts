import type { LampLevel } from "../content/progress.js";

/**
 * Names that let one picture travel between pages: the room a child taps
 * grows into the room itself, and a framed picture grows into its lesson.
 */
export function roomScene(place: string): string {
  return `ruang-${place}`;
}

/** Named after the number of the doa, which is known before the list has loaded. */
export function duaScene(externalId: string): string {
  return `gambar-${externalId}`;
}

/** What a lamp says, for anyone who cannot see it. */
export const lampWords: Readonly<Record<LampLevel, string>> = {
  0: "belum dilatih",
  1: "sedang dihafal",
  2: "sudah hafal",
};
