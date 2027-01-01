import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
/** True when the visitor's device asks for less movement. */
export function useStill(): boolean {
  return useSyncExternalStore(
    (listener) => { const query = window.matchMedia?.(QUERY); query?.addEventListener?.("change", listener); return () => query?.removeEventListener?.("change", listener); },
    () => window.matchMedia?.(QUERY).matches ?? false,
    () => false,
  );
}
