import { dailyTargetMet, dueDuaIds, type ChildRecord } from "./progress.js";

/**
 * What to offer when the app opens.
 *
 * One suggestion, never a list of competing calls to action: a child should
 * see a single next thing, and a parent should be able to say "ayo, yang ini".
 */
export type TodayPlan =
  | { readonly kind: "ulangi"; readonly duaId: string; readonly dueCount: number }
  | { readonly kind: "mulai"; readonly duaId: string }
  | { readonly kind: "lanjut"; readonly duaId: string }
  /** The daily target is met. Rest is part of remembering, so nothing calls. */
  | { readonly kind: "istirahat"; readonly dueCount: number }
  | { readonly kind: "selesai" };

export function planForToday(
  child: ChildRecord,
  candidateIds: readonly string[],
  now: Date = new Date(),
): TodayPlan {
  const candidates = new Set(candidateIds);
  const due = dueDuaIds(child, now).filter((id) => candidates.has(id));

  if (dailyTargetMet(child, now)) {
    return { kind: "istirahat", dueCount: due.length };
  }

  if (due[0]) {
    return { kind: "ulangi", duaId: due[0], dueCount: due.length };
  }

  const untouched = candidateIds.find((id) => child.items[id] === undefined);
  if (untouched) {
    return Object.keys(child.items).length === 0
      ? { kind: "mulai", duaId: untouched }
      : { kind: "lanjut", duaId: untouched };
  }

  return { kind: "selesai" };
}

/**
 * One line for the companion under the house. `label` names the suggested doa,
 * and `isInRoom` tells where it waits: in a room, or on the shelf of other doa.
 */
export function copyForPlan(plan: TodayPlan, label: string, isInRoom = true): string {
  const where = isInRoom ? "Ruangannya berbingkai kuning." : "Ada di “Doa lain”.";
  switch (plan.kind) {
    case "ulangi":
      return plan.dueCount === 1
        ? `Waktunya mengulang “${label}”. ${where}`
        : `Ada ${plan.dueCount} doa untuk diulang. Mulai dari “${label}”. ${where}`;
    case "mulai":
      return `Mulai dari “${label}”. ${where}`;
    case "lanjut":
      return `Doa berikutnya “${label}”. ${where}`;
    case "istirahat":
      return plan.dueCount === 0
        ? "Latihan hari ini sudah cukup. Saatnya mengamalkan."
        : `Latihan hari ini sudah cukup. ${plan.dueCount} doa lain boleh diulang besok.`;
    case "selesai":
      return "Semua doa di rumah ini sudah dipelajari. Ulangi yang mana saja.";
  }
}
