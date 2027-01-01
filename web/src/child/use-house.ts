import { useDuaIndex } from "../components/use-dua-index.js";
import { useNow } from "../components/use-now.js";
import type { ChildRecord } from "../content/progress.js";
import { planForToday, type TodayPlan } from "../content/today.js";
import { candidateIds, houseFor, type House } from "./house.js";

type Closed<Status> = { readonly status: Status; readonly now: Date; readonly retry: () => void };

export type HouseState =
  | Closed<"loading">
  | Closed<"error">
  | {
      readonly status: "ready";
      readonly now: Date;
      readonly house: House;
      readonly plan: TodayPlan;
      /** The one doa to invite the child to, unless it is time to rest. */
      readonly suggestedId: string | undefined;
    };

export function useHouse(child: ChildRecord): HouseState {
  const index = useDuaIndex();
  const now = useNow();

  if (index.status !== "ready") {
    return { status: index.status, now, retry: index.retry };
  }
  const house = houseFor(child, index);
  const plan = planForToday(child, candidateIds(child, index, house), now);
  return { status: "ready", now, house, plan, suggestedId: "duaId" in plan ? plan.duaId : undefined };
}
