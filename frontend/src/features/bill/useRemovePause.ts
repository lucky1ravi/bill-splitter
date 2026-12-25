import { useRef } from "react";

/** A second "Remove" tap this soon would hit the row that moved under the finger. */
const REMOVE_PAUSE_MS = 300;

/** For one list: says whether a "Remove" tap counts, and if it does, starts the pause. */
export function useRemovePause() {
  const removedAt = useRef(-Infinity);
  return () => {
    const now = performance.now();
    if (now - removedAt.current < REMOVE_PAUSE_MS) return false;
    removedAt.current = now;
    return true;
  };
}
