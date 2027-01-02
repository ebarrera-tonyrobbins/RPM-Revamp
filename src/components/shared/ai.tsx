"use client";

import { useEffect, useRef, useState } from "react";
import { useAi } from "@/lib/ai/client";
import { quietly, useData } from "@/lib/data/store";

/** Underlined words to press, on the light or on the page */
export const LINK = "press min-h-11 cursor-pointer text-left font-medium underline underline-offset-4 md:min-h-9";

/** Asked once, before any of their words leave the browser. Not answering is fine too: then the simple rules do it. */
export function AiInvite({ className = "" }: { className?: string }) {
  const { seen, settings } = useData();
  const { could } = useAi();
  if (!could || settings.ai || seen.includes("ai")) return null;
  const answer = (ai: boolean) =>
    quietly((draft) => {
      draft.settings.ai = ai;
      draft.seen.push("ai");
    });
  return (
    <div role="group" aria-label="Help from AI" className={`settle text-label text-pretty text-muted ${className}`}>
      <p>Want Claude, an AI, to help here? It reads your Results as you finish them, long thoughts as you capture them, and what you ask about. You decide what to use, and Settings turns it off.</p>
      <p className="flex gap-5 text-ink">
        <button type="button" className={LINK} onClick={() => answer(true)}>
          Yes, help me
        </button>
        <button type="button" className={`${LINK} font-normal!`} onClick={() => answer(false)}>
          No thanks
        </button>
      </p>
    </div>
  );
}

/** Only when it takes a moment. The simple rules are always one press away. */
export function Reading({ text = "Claude is reading them", onSkip }: { text?: string; onSkip: () => void }) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[60] flex justify-center md:bottom-8">
      <div className="settle pointer-events-auto flex max-w-md min-w-0 items-center gap-1 rounded-full bg-ink py-1 pr-1 pl-4 text-label text-surface shadow-float">
        <span className="min-w-0 py-2 pr-3">{text}…</span>
        <button type="button" onClick={onSkip} className="press min-h-11 shrink-0 cursor-pointer rounded-full bg-surface/15 px-4 font-medium outline-surface hover:bg-surface/25 md:min-h-9">
          Don&apos;t wait
        </button>
      </div>
    </div>
  );
}

/** One thing at a time that Claude can take a moment for. skip stops it, and whatever waits goes on without it. */
export function useWait() {
  const [slow, setSlow] = useState(false);
  const stop = useRef<AbortController | null>(null);
  useEffect(() => () => stop.current?.abort(), []);
  const during = async <T,>(work: (signal: AbortSignal) => Promise<T>): Promise<T> => {
    stop.current?.abort();
    const mine = (stop.current = new AbortController());
    const timer = window.setTimeout(() => setSlow(true), 900);
    try {
      return await work(mine.signal);
    } finally {
      window.clearTimeout(timer);
      if (stop.current === mine) setSlow(false);
    }
  };
  return { slow, during, skip: () => stop.current?.abort() };
}
