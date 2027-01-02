"use client";

import { useSyncExternalStore } from "react";
import { minuteNow, today } from "@/lib/dates";

const often = (tell: () => void) => {
  const timer = window.setInterval(tell, 20_000);
  document.addEventListener("visibilitychange", tell);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", tell);
  };
};
/** Minutes since midnight, kept current */
export const useMinute = () => useSyncExternalStore(often, minuteNow, () => 0);
/** Today's date, which changes at midnight even if the page stays open */
export const useToday = () => useSyncExternalStore(often, today, () => "2027-01-01");
