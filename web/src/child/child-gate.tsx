import { Outlet, useOutletContext } from "react-router";

import { useProgress } from "../components/progress-provider.js";
import type { ChildRecord } from "../content/progress.js";
import { WelcomePage } from "./welcome-page.js";

/** No child page opens before a companion has said who is learning. */
export function ChildGate() {
  const { child, state } = useProgress();
  return child && state.isSetUp ? <Outlet context={child satisfies ChildRecord} /> : <WelcomePage />;
}

export function useChild(): ChildRecord {
  return useOutletContext<ChildRecord>();
}
