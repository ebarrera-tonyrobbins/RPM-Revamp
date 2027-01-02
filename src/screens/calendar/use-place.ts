"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";
import { useToday } from "@/components/shared/use-now";
import type { Day } from "@/lib/data/types";
import { fromDay, toDay } from "@/lib/dates";

export type View = "day" | "week" | "month";
export type Size = "phone" | "tablet" | "desktop";

const watch = (tell: () => void) => {
  const queries = ["(width < 48rem)", "(width < 64rem)"].map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", tell));
  return () => queries.forEach((query) => query.removeEventListener("change", tell));
};
const sizeNow = (): Size => (window.matchMedia("(width < 48rem)").matches ? "phone" : window.matchMedia("(width < 64rem)").matches ? "tablet" : "desktop");
export const useSize = () => useSyncExternalStore(watch, sizeNow, (): Size => "desktop");

const isDay = (text: string | null): text is Day => Boolean(text && /^\d{4}-\d{2}-\d{2}$/.test(text) && toDay(fromDay(text)) === text);

/** Which view and which day, kept in the address. Today isn't written down, so a saved link opens on the day it's used. */
export function usePlace(size: Size) {
  const params = useSearchParams();
  const now = useToday();
  const asked = params.get("view");
  const view: View = asked === "day" || asked === "week" || asked === "month" ? asked : size === "phone" ? "day" : "week";
  const given = params.get("day");
  const day = isDay(given) ? given : now;

  /** Another view is a step Back can undo. Another day isn't, or Back would take forever. */
  const go = useCallback(
    (to: { view?: View; day?: Day }) => {
      const next = new URLSearchParams(window.location.search);
      next.set("view", to.view ?? view);
      if (to.day === now) next.delete("day");
      else if (to.day) next.set("day", to.day);
      const url = `?${next}`;
      if (to.view && to.view !== view) window.history.pushState(null, "", url);
      else window.history.replaceState(null, "", url);
    },
    [view, now],
  );
  return { view, day, now, go };
}
