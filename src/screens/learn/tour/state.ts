"use client";

import { useSyncExternalStore } from "react";

/* Which tour is on, and how far it got. It survives a reload and a change of page, and ends with the tab. */
export type On = { id: string; at: number; /** They did something real */ did: boolean } | null;

const KEY = "rpm-tour";
let on: On | undefined;
const ears = new Set<() => void>();

function read(): On {
  if (on !== undefined) return on;
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as On;
    on = kept && typeof kept.id === "string" && typeof kept.at === "number" ? kept : null;
  } catch {
    on = null;
  }
  return on;
}
export function setTour(next: On) {
  on = next;
  try {
    if (next) sessionStorage.setItem(KEY, JSON.stringify(next));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Then it only lasts until a reload
  }
  ears.forEach((tell) => tell());
}
const listen = (tell: () => void) => {
  ears.add(tell);
  return () => void ears.delete(tell);
};
export const useTour = () => useSyncExternalStore(listen, read, () => null);
