// hooks/useInterval.ts
"use client";
import { useEffect, useRef } from "react";

/** Calls `callback` every `delayMs`. Pass null to pause. */
export function useInterval(callback: () => void, delayMs: number | null) {
  const savedCallback = useRef(callback);

  // Always keep the latest callback in the ref.
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delayMs === null) return; // paused
    const id = setInterval(() => savedCallback.current(), delayMs);
    return () => clearInterval(id); // cleanup: stop the old timer
  }, [delayMs]);
}
