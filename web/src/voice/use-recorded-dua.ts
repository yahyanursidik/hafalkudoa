import { useEffect, useState } from "react";

import { listRecordedDua, onRecordingsChange } from "./voice-store.js";

/** Which doa have a recording on this device, or null while that is unknown. */
export function useRecordedDua(): ReadonlySet<string> | null {
  const [recorded, setRecorded] = useState<ReadonlySet<string> | null>(null);

  useEffect(() => {
    let current = true;
    const load = (): void =>
      void listRecordedDua()
        .catch(() => new Set<string>())
        .then((found) => {
          if (current) {
            setRecorded(found);
          }
        });
    load();
    const unsubscribe = onRecordingsChange(load);
    return () => {
      current = false;
      unsubscribe();
    };
  }, []);

  return recorded;
}
