import * as z from "zod/mini";

import { learningModes, type LearningMode } from "./lessons.js";

/**
 * Learning progress, kept on the family's own device.
 *
 * There is no account and nothing is sent anywhere: a child's practice record
 * is not content we have any business collecting. Everything here is pure, so
 * the scheduling rules can be tested without a browser.
 */

/** "sedikit" is a small slip: met again tomorrow, with nothing taken away. */
export const recallOutcomes = ["lancar", "sedikit", "belum"] as const;
export type RecallOutcome = (typeof recallOutcomes)[number];

export const duaStatuses = ["baru", "belajar", "hafal"] as const;
export type DuaStatus = (typeof duaStatuses)[number];

/** Days until the next review, by how many times it was recalled in a row. */
export const reviewIntervals = [1, 2, 4, 7, 15, 30] as const;

/** Recalled on this many different days in a row counts as memorised. */
export const masteryThreshold = 3;

const daySchema = z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/u));
const countSchema = z.int().check(z.nonnegative());

const duaProgressSchema = z.object({
  duaId: z.string().check(z.minLength(1)),
  status: z.catch(z.enum(duaStatuses), "baru"),
  streakOfRecalls: countSchema,
  reviews: countSchema,
  lastReviewedOn: daySchema,
  dueOn: daySchema,
});

export type DuaProgress = z.infer<typeof duaProgressSchema>;

export type AppSettings = {
  readonly arabicSize: "small" | "medium" | "large";
  readonly latinVisible: boolean;
  readonly latinFirst: boolean;
  readonly latinLarge: boolean;
  readonly translationVisible: boolean;
  readonly colorGuidance: boolean;
  readonly dailyTarget: number;
};

export const defaultSettings: AppSettings = {
  arabicSize: "medium",
  latinVisible: true,
  latinFirst: false,
  latinLarge: true,
  translationVisible: false,
  colorGuidance: false,
  dailyTarget: 1,
};

/**
 * Each setting falls back on its own. A setting added later, or one damaged
 * value, must never cost a family the record beside it.
 */
const settingsSchema = z.object({
  arabicSize: z.catch(z.enum(["small", "medium", "large"]), defaultSettings.arabicSize),
  latinVisible: z.catch(z.boolean(), defaultSettings.latinVisible),
  latinFirst: z.catch(z.boolean(), defaultSettings.latinFirst),
  latinLarge: z.catch(z.boolean(), defaultSettings.latinLarge),
  translationVisible: z.catch(z.boolean(), defaultSettings.translationVisible),
  colorGuidance: z.catch(z.boolean(), defaultSettings.colorGuidance),
  dailyTarget: z.catch(z.int().check(z.minimum(1), z.maximum(10)), defaultSettings.dailyTarget),
});

export type ChildRecord = {
  readonly id: string;
  readonly name: string;
  readonly mode: LearningMode;
  readonly items: Readonly<Record<string, DuaProgress>>;
  readonly settings: AppSettings;
  readonly lastPracticeOn: string | null;
  readonly sessionsByDay: Readonly<Record<string, number>>;
};

export type ProgressState = {
  readonly version: 2;
  /** False until a companion has picked a level, also after an update. */
  readonly isSetUp: boolean;
  readonly activeChildId: string | null;
  readonly children: readonly ChildRecord[];
};

export function emptyProgressState(): ProgressState {
  return { version: 2, isSetUp: false, activeChildId: null, children: [] };
}

export function newChild(id: string, name: string, mode: LearningMode): ChildRecord {
  return {
    id,
    name: name.trim(),
    mode,
    items: {},
    settings: { ...defaultSettings },
    lastPracticeOn: null,
    sessionsByDay: {},
  };
}

/* ---------- Days ---------- */

/** Local calendar day, because "hari ini" means the child's day, not UTC. */
export function dayKey(moment: Date): string {
  const year = moment.getFullYear();
  const month = `${moment.getMonth() + 1}`.padStart(2, "0");
  const day = `${moment.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(day: string, days: number): string {
  const [year, month, date] = day.split("-").map(Number);
  const moment = new Date(year ?? 1970, (month ?? 1) - 1, date ?? 1);
  moment.setDate(moment.getDate() + days);
  return dayKey(moment);
}

export function daysBetween(from: string, to: string): number {
  const parse = (day: string): number => {
    const [year, month, date] = day.split("-").map(Number);
    return new Date(year ?? 1970, (month ?? 1) - 1, date ?? 1).getTime();
  };
  return Math.round((parse(to) - parse(from)) / 86_400_000);
}

/* ---------- One child's practice ---------- */

export function intervalFor(streakOfRecalls: number): number {
  const index = Math.min(Math.max(streakOfRecalls - 1, 0), reviewIntervals.length - 1);
  return reviewIntervals[index] ?? 1;
}

/** A doa that was practised is never called new again, even after a bad day. */
export function statusFor(streakOfRecalls: number, reviews: number): DuaStatus {
  if (streakOfRecalls >= masteryThreshold) {
    return "hafal";
  }
  return reviews > 0 ? "belajar" : "baru";
}

export function statusOf(child: ChildRecord | undefined, duaId: string): DuaStatus {
  return child?.items[duaId]?.status ?? "baru";
}

/** 0 is off, 1 glows after the first practice, 2 shines once it is memorised. */
export type LampLevel = 0 | 1 | 2;

export function lampFor(child: ChildRecord | undefined, duaId: string): LampLevel {
  const status = statusOf(child, duaId);
  if (status === "baru") {
    return 0;
  }
  return status === "hafal" ? 2 : 1;
}

function nextStreak(existing: DuaProgress | undefined, outcome: RecallOutcome, today: string): number {
  const before = existing?.streakOfRecalls ?? 0;
  if (outcome === "belum") {
    return 0;
  }
  if (outcome === "sedikit") {
    return before;
  }
  // Only the first recall of a day counts: repeating it at once is not remembering it.
  return existing?.lastReviewedOn === today ? Math.max(before, 1) : before + 1;
}

/**
 * One finished practice round. "belum" is never a penalty: it just brings the
 * doa back tomorrow, so a child who forgets simply meets it again sooner.
 */
export function recordReview(
  child: ChildRecord,
  duaId: string,
  outcome: RecallOutcome,
  now: Date = new Date(),
): ChildRecord {
  const today = dayKey(now);
  const existing = child.items[duaId];
  const streakOfRecalls = nextStreak(existing, outcome, today);
  const reviews = (existing?.reviews ?? 0) + 1;
  const planned = addDays(today, outcome === "lancar" ? intervalFor(streakOfRecalls) : 1);
  // A slip earlier today keeps tomorrow's appointment, however well the retry went.
  const dueOn = existing?.lastReviewedOn === today && existing.dueOn < planned ? existing.dueOn : planned;

  const item: DuaProgress = {
    duaId,
    status: statusFor(streakOfRecalls, reviews),
    streakOfRecalls,
    reviews,
    lastReviewedOn: today,
    dueOn,
  };

  return {
    ...child,
    items: { ...child.items, [duaId]: item },
    lastPracticeOn: today,
    sessionsByDay: { ...child.sessionsByDay, [today]: (child.sessionsByDay[today] ?? 0) + 1 },
  };
}

export function sessionsOn(child: ChildRecord, now: Date = new Date()): number {
  return child.sessionsByDay[dayKey(now)] ?? 0;
}

export function dailyTargetMet(child: ChildRecord, now: Date = new Date()): boolean {
  return sessionsOn(child, now) >= child.settings.dailyTarget;
}

/** Doa whose review day has arrived, soonest first. */
export function dueDuaIds(child: ChildRecord, now: Date = new Date()): string[] {
  const today = dayKey(now);
  return Object.values(child.items)
    .filter((item) => daysBetween(item.dueOn, today) >= 0)
    .sort((left, right) => left.dueOn.localeCompare(right.dueOn) || left.duaId.localeCompare(right.duaId))
    .map((item) => item.duaId);
}

export function startedDuaIds(child: ChildRecord): string[] {
  return Object.values(child.items)
    .sort((left, right) => right.lastReviewedOn.localeCompare(left.lastReviewedOn))
    .map((item) => item.duaId);
}

export type ProgressSummary = {
  readonly started: number;
  readonly memorised: number;
  readonly learning: number;
  readonly dueToday: number;
};

export function summarize(child: ChildRecord, now: Date = new Date()): ProgressSummary {
  const items = Object.values(child.items);
  return {
    started: items.length,
    memorised: items.filter((item) => item.status === "hafal").length,
    learning: items.filter((item) => item.status === "belajar").length,
    dueToday: dueDuaIds(child, now).length,
  };
}

export function updateSettings(child: ChildRecord, patch: Partial<AppSettings>): ChildRecord {
  return { ...child, settings: { ...child.settings, ...patch } };
}

export function forgetDua(child: ChildRecord, duaId: string): ChildRecord {
  const { [duaId]: _removed, ...items } = child.items;
  void _removed;
  return { ...child, items };
}

/* ---------- The children on this device ---------- */

export function activeChild(state: ProgressState): ChildRecord | undefined {
  return state.children.find((child) => child.id === state.activeChildId) ?? state.children[0];
}

export function childLabel(child: ChildRecord, children: readonly ChildRecord[]): string {
  if (child.name) {
    return child.name;
  }
  return `Anak ${Math.max(0, children.findIndex((other) => other.id === child.id)) + 1}`;
}

export function addChild(state: ProgressState, name: string, mode: LearningMode): ProgressState {
  const highest = state.children.reduce((most, child) => Math.max(most, Number(child.id.replace(/\D/gu, "")) || 0), 0);
  const child = newChild(`anak-${highest + 1}`, name, mode);
  return { ...state, isSetUp: true, activeChildId: child.id, children: [...state.children, child] };
}

export function changeChild(
  state: ProgressState,
  childId: string,
  change: (child: ChildRecord) => ChildRecord,
): ProgressState {
  return { ...state, children: state.children.map((child) => (child.id === childId ? change(child) : child)) };
}

/** Removing the last child brings the first question back. */
export function removeChild(state: ProgressState, childId: string): ProgressState {
  const children = state.children.filter((child) => child.id !== childId);
  const stillThere = children.some((child) => child.id === state.activeChildId);
  return {
    ...state,
    children,
    isSetUp: children.length > 0,
    activeChildId: stillThere ? state.activeChildId : (children[0]?.id ?? null),
  };
}

export function selectChild(state: ProgressState, childId: string): ProgressState {
  return state.children.some((child) => child.id === childId) ? { ...state, activeChildId: childId } : state;
}

/* ---------- Storage ---------- */

export const progressStorageKey = "hafalku.progress.v2";
/** Written by versions up to 0.2. Read once, then left alone until a reset. */
export const firstProgressStorageKey = "hafalku.progress.v1";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** One unreadable doa is dropped on its own, never the whole record. */
function readItems(raw: unknown): Record<string, DuaProgress> {
  if (!isRecord(raw)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(raw).flatMap(([duaId, value]) => {
      const item = duaProgressSchema.safeParse(value);
      if (!item.success) {
        return [];
      }
      const { streakOfRecalls, reviews } = item.data;
      return [[duaId, { ...item.data, duaId, status: statusFor(streakOfRecalls, reviews) }]];
    }),
  );
}

function readSessions(raw: unknown): Record<string, number> {
  if (!isRecord(raw)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(raw).filter((entry): entry is [string, number] => Number.isInteger(entry[1]) && Number(entry[1]) >= 0),
  );
}

function readChild(raw: unknown, fallbackId: string): ChildRecord | undefined {
  if (!isRecord(raw)) {
    return undefined;
  }
  const lastPractice = daySchema.safeParse(raw.lastPracticeOn);
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : fallbackId,
    name: typeof raw.name === "string" ? raw.name : "",
    mode: z.catch(z.enum(learningModes), "sd").parse(raw.mode),
    items: readItems(raw.items),
    settings: settingsSchema.parse(isRecord(raw.settings) ? raw.settings : {}),
    lastPracticeOn: lastPractice.success ? lastPractice.data : null,
    sessionsByDay: readSessions(raw.sessionsByDay),
  };
}

/** Before 0.3 there was one unnamed child. Their practice comes along. */
function readFirstVersion(raw: unknown): ProgressState | undefined {
  if (!isRecord(raw) || raw.version !== 1) {
    return undefined;
  }
  const child = readChild({ ...raw, id: "anak-1" }, "anak-1");
  return child && { version: 2, isSetUp: false, activeChildId: child.id, children: [child] };
}

function readSecondVersion(raw: unknown): ProgressState | undefined {
  if (!isRecord(raw) || raw.version !== 2 || !Array.isArray(raw.children)) {
    return undefined;
  }
  const children = raw.children.flatMap((value, index) => readChild(value, `anak-${index + 1}`) ?? []);
  const activeChildId = children.find((child) => child.id === raw.activeChildId)?.id ?? children[0]?.id ?? null;
  return { version: 2, isSetUp: raw.isSetUp === true && children.length > 0, activeChildId, children };
}

/**
 * Storage can be unavailable or hold something older or corrupted. None of
 * that should ever block a child from opening a doa, so every failure falls
 * back to a clean state instead of throwing.
 */
export function readProgress(storage: Pick<Storage, "getItem"> | undefined): ProgressState {
  const read = (key: string): unknown => {
    try {
      return JSON.parse(storage?.getItem(key) ?? "null");
    } catch {
      return null;
    }
  };
  return readSecondVersion(read(progressStorageKey)) ?? readFirstVersion(read(firstProgressStorageKey)) ?? emptyProgressState();
}

export function writeProgress(storage: Pick<Storage, "setItem"> | undefined, state: ProgressState): boolean {
  try {
    storage?.setItem(progressStorageKey, JSON.stringify(state));
    return storage !== undefined;
  } catch {
    return false;
  }
}

/** Both keys go, or the old record would come back on the next visit. */
export function clearProgress(storage: Pick<Storage, "removeItem"> | undefined): void {
  [progressStorageKey, firstProgressStorageKey].forEach((key) => {
    try {
      storage?.removeItem(key);
    } catch {
      // Blocked storage holds nothing of ours to remove.
    }
  });
}

/* ---------- Words for days ---------- */

const indonesianMonths = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** "Besok" reads better to a child than a date, but a far-off day needs one. */
export function describeDay(day: string, today: string): string {
  const distance = daysBetween(today, day);
  if (distance <= 0) {
    return "Hari ini";
  }
  if (distance === 1) {
    return "Besok";
  }
  if (distance === 2) {
    return "Lusa";
  }
  if (distance <= 6) {
    return `${distance} hari lagi`;
  }
  const [, month, date] = day.split("-").map(Number);
  return `${date ?? 1} ${indonesianMonths[(month ?? 1) - 1] ?? ""}`.trim();
}
