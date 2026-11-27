"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
/** true after the first client render — avoids hydration mismatch for persisted cart. */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
