"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const STEPS = ["start", "want", "words", "result"] as const;
export type Step = (typeof STEPS)[number];
const read = () => STEPS.find((step) => step === new URLSearchParams(window.location.search).get("at"));

/**
 * Where someone is on the first visit, so the browser's Back undoes the last thing they chose and doesn't leave the app.
 * have is how far what they wrote already goes. A reload, or coming back another day, starts there.
 */
export function useSteps(have: Step, onBack: (to: Step) => void) {
  const [step, setStep] = useState<Step>(() => read() ?? have);
  const back = useRef(onBack);
  useEffect(() => void (back.current = onBack));
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("path") && !url.searchParams.has("at") && step !== "start") {
      url.searchParams.set("at", step);
      window.history.replaceState(window.history.state, "", url);
    }
    const move = () => {
      if (new URLSearchParams(window.location.search).has("path") || window.location.pathname !== "/welcome") return;
      const to = read() ?? "start";
      back.current(to);
      setStep(to);
    };
    window.addEventListener("popstate", move);
    return () => window.removeEventListener("popstate", move);
    // Only once, for the address they came in with
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const go = useCallback((to: Step) => {
    setStep(to);
    window.history.pushState(null, "", to === "start" ? "/welcome" : `/welcome?at=${to}`);
  }, []);
  return [step, go] as const;
}
