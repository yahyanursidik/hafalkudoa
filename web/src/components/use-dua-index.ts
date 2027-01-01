import { useCallback, useEffect, useState } from "react";
import { loadDuaBundle, peekDuaBundle, type DuaBundle, type PublicDuaDetail } from "../content/dua-api.js";

export type DuaIndex = {
  readonly items: readonly PublicDuaDetail[];
  readonly byId: ReadonlyMap<string, PublicDuaDetail>;
  /** The learning paths name doa by their catalogue number. */
  readonly byExternalId: ReadonlyMap<string, PublicDuaDetail>;
};

export type DuaIndexState =
  | { readonly status: "loading" }
  | ({ readonly status: "ready" } & DuaIndex)
  | { readonly status: "error" };

const indexes = new WeakMap<DuaBundle, DuaIndexState>();

function indexOf(bundle: DuaBundle): DuaIndexState {
  const known = indexes.get(bundle);
  if (known) {
    return known;
  }
  const { items } = bundle;
  const index: DuaIndexState = {
    status: "ready",
    items,
    byId: new Map(items.map((item) => [item.id, item])),
    byExternalId: new Map(items.map((item) => [item.externalId, item])),
  };
  indexes.set(bundle, index);
  return index;
}

/** The catalogue is one cached file, so every page can ask for it freely. */
export function useDuaIndex(): DuaIndexState & { readonly retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<DuaIndexState>(() => {
    const bundle = peekDuaBundle();
    return bundle ? indexOf(bundle) : { status: "loading" };
  });

  useEffect(() => {
    let current = true;
    void loadDuaBundle()
      .then((bundle) => {
        if (current) {
          setState(indexOf(bundle));
        }
      })
      .catch(() => {
        if (current) {
          setState({ status: "error" });
        }
      });
    return () => {
      current = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }, []);

  return { ...state, retry };
}
