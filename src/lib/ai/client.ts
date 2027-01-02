"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getData, useStore } from "@/lib/data/store";
import type { AiState } from "./state";
import type { In, Out, StepName } from "./steps";

/*
 * How screens ask Claude. ask() gives back null whenever AI is off, missing, slow or wrong, and then the screen does
 * what it always did by hand or with the simple rules. So nothing ever depends on it.
 */

let state: AiState = "unknown";
let looking: Promise<void> | null = null;
const listeners = new Set<() => void>();
const set = (next: AiState) => {
  state = next;
  listeners.forEach((listener) => listener());
};
/** Finds out once, the first time anything wants to know */
const look = () => (looking ??= find());
async function find() {
  try {
    const answer = await fetch("/api/ai", { cache: "no-store" });
    set(answer.ok ? ((await answer.json()) as { state: AiState }).state : "unknown");
  } catch {
    // Offline, maybe. The next one who wants to know tries again.
    looking = null;
  }
}

/** could: Claude can help on this computer. on: and the person said yes. */
export function useAi() {
  const { data } = useStore();
  const now = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => "unknown" as const,
  );
  useEffect(() => void look(), []);
  return { state: now, could: now === "ready", on: now === "ready" && Boolean(data?.settings.ai) };
}
const aiOn = async () => {
  if (!getData()?.settings.ai) return false;
  await look();
  return state === "ready";
};

/** Asks for one step. null means: go on without it. */
export async function ask<K extends StepName>(step: K, input: In<K>, { wait = 20_000, signal }: { wait?: number; signal?: AbortSignal } = {}): Promise<Out<K> | null> {
  if (!(await aiOn())) return null;
  try {
    const answer = await fetch("/api/ai", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ step, input }),
      signal: AbortSignal.any([AbortSignal.timeout(wait), ...(signal ? [signal] : [])]),
    });
    const { output, state: now } = (await answer.json()) as { output?: Out<K>; state?: AiState };
    if (now) set(now);
    return answer.ok ? (output ?? null) : null;
  } catch {
    return null;
  }
}

/** Words Claude offers, tidied: no repeats, nothing empty, and never a quote of someone it must not quote */
export const offered = (texts: string[], theirs = ""): string[] => {
  const known = theirs.toLowerCase();
  return [...new Set(texts.map((text) => text.trim().replace(/\s*—\s*/g, ", ")))].filter((text) => text && !(/\b(tony|robbins)\b/i.test(text) && !known.includes("tony")));
};
