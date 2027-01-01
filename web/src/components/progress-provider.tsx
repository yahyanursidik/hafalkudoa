import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { LearningMode } from "../content/lessons.js";
import {
  activeChild,
  addChild,
  changeChild,
  clearProgress,
  defaultSettings,
  emptyProgressState,
  forgetDua,
  progressStorageKey,
  readProgress,
  recordReview,
  removeChild,
  selectChild,
  updateSettings,
  writeProgress,
  type AppSettings,
  type ChildRecord,
  type ProgressState,
  type RecallOutcome,
} from "../content/progress.js";

type ProgressContextValue = {
  readonly state: ProgressState;
  /** The child who is learning now, or undefined before the first setup. */
  readonly child: ChildRecord | undefined;
  readonly settings: AppSettings;
  /** True when the device actually keeps the record between visits. */
  readonly isSaved: boolean;
  readonly review: (duaId: string, outcome: RecallOutcome) => void;
  readonly changeSettings: (patch: Partial<AppSettings>) => void;
  readonly forget: (duaId: string) => void;
  /** Answers the first question: who learns, and at which level. */
  readonly setUp: (name: string, mode: LearningMode) => void;
  readonly addChild: (name: string, mode: LearningMode) => void;
  readonly editChild: (childId: string, patch: { readonly name?: string; readonly mode?: LearningMode }) => void;
  readonly removeChild: (childId: string) => void;
  readonly selectChild: (childId: string) => void;
  readonly resetAll: () => void;
};

const browserStorage = (): Storage | undefined => {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
};

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

export function ProgressProvider({
  children,
  initialState,
}: {
  readonly children: ReactNode;
  /** Replaces the saved record, for tests. */
  readonly initialState?: ProgressState;
}) {
  const [state, setState] = useState<ProgressState>(() => initialState ?? readProgress(browserStorage()));
  const [isSaved, setSaved] = useState(true);
  const latest = useRef(state);

  const update = useCallback((change: (current: ProgressState) => ProgressState) => {
    const next = change(latest.current);
    latest.current = next;
    setState(next);
    setSaved(writeProgress(browserStorage(), next));
  }, []);

  // A second tab writes the same record. Following it keeps one from undoing the other.
  useEffect(() => {
    const follow = (event: StorageEvent): void => {
      if (event.key === progressStorageKey || event.key === null) {
        latest.current = readProgress(browserStorage());
        setState(latest.current);
      }
    };
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, []);

  const value = useMemo<ProgressContextValue>(() => {
    const updateActive = (change: (child: ChildRecord) => ChildRecord): void =>
      update((current) => {
        const child = activeChild(current);
        return child ? changeChild(current, child.id, change) : current;
      });
    const child = activeChild(state);

    return {
      state,
      child,
      settings: child?.settings ?? defaultSettings,
      isSaved,
      review: (duaId, outcome) => updateActive((record) => recordReview(record, duaId, outcome)),
      changeSettings: (patch) => updateActive((record) => updateSettings(record, patch)),
      forget: (duaId) => updateActive((record) => forgetDua(record, duaId)),
      setUp: (name, mode) =>
        update((current) => {
          const waiting = activeChild(current);
          return waiting
            ? { ...changeChild(current, waiting.id, (record) => ({ ...record, name: name.trim(), mode })), isSetUp: true }
            : addChild(current, name, mode);
        }),
      addChild: (name, mode) => update((current) => addChild(current, name, mode)),
      editChild: (childId, patch) =>
        update((current) =>
          changeChild(current, childId, (record) => ({
            ...record,
            name: patch.name === undefined ? record.name : patch.name.trim(),
            mode: patch.mode ?? record.mode,
          })),
        ),
      removeChild: (childId) => update((current) => removeChild(current, childId)),
      selectChild: (childId) => update((current) => selectChild(current, childId)),
      resetAll: () => {
        clearProgress(browserStorage());
        latest.current = emptyProgressState();
        setState(latest.current);
      },
    };
  }, [isSaved, state, update]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const value = useContext(ProgressContext);
  if (!value) {
    throw new Error("useProgress must be used inside ProgressProvider.");
  }
  return value;
}
