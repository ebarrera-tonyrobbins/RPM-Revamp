"use client";

import { useSyncExternalStore } from "react";
import { emptyData } from "./make";
import { Blocked, browserStorage, Unreadable } from "./storage";
import type { Data } from "./types";

/*
 * The one place screens read and change data.
 *   const data = useData();                       read
 *   update((draft) => { draft.vision = "…" });    change a copy, which is then saved
 *   update(change, "Moved to tomorrow");          also shows a short notice with Undo
 *   update(change, { merge: "vision" });          typing: one undo step per burst, not per letter
 */

const storage = browserStorage;

type State = {
  data: Data | null;
  status: "loading" | "ready" | "unreadable";
  /** Saving failed, for example because the browser is full or blocks storage */
  unsaved: boolean;
  /** The browser doesn't let the app keep anything, so it all lives in this page only */
  blocked: boolean;
  /** The saved text, when it couldn't be read */
  raw: string;
  notice: { text: string; undo: boolean } | null;
  canUndo: boolean;
};

const BLANK: State = { data: null, status: "loading", unsaved: false, blocked: false, raw: "", notice: null, canUndo: false };
let state = BLANK;
let started = false;
let past: Data[] = [];
let lastMerge = { key: "", at: 0 };
let timer = 0;
const listeners = new Set<() => void>();

const set = (change: Partial<State>) => {
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
};

async function read() {
  try {
    set({ data: (await storage.load()) ?? emptyData(), status: "ready" });
  } catch (error) {
    if (error instanceof Blocked) return set({ data: emptyData(), status: "ready", blocked: true });
    // Never write over something we couldn't read
    set({ status: "unreadable", raw: error instanceof Unreadable ? error.raw : "" });
  }
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  void read();
  storage.watch(() => {
    // What's on this page isn't saved anywhere else. Reading again would lose it.
    if (state.unsaved || waiting) return;
    past = [];
    set({ canUndo: false, notice: null });
    void read();
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  start();
  return () => void listeners.delete(listener);
};

/** Ten full years take a moment to save. Then it waits until someone pauses, and always saves before the page goes away. */
const SLOW = 12;
const PAUSE = 400;
let cost = 0;
let waiting = 0;
function saveNow() {
  window.clearTimeout(waiting);
  waiting = 0;
  if (!state.data || state.blocked) return;
  const from = performance.now();
  storage.save(state.data).then(
    () => state.unsaved && set({ unsaved: false }),
    () => !state.unsaved && set({ unsaved: true }),
  );
  cost = performance.now() - from;
}
if (typeof window !== "undefined") {
  const last = () => waiting && saveNow();
  window.addEventListener("pagehide", last);
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && last());
}

function write(data: Data, change: Partial<State> = {}) {
  set({ data, ...change });
  if (cost < SLOW) return saveNow();
  window.clearTimeout(waiting);
  waiting = window.setTimeout(saveNow, PAUSE);
}

/** A short message. It leaves by itself after a while. */
export function say(text: string, offerUndo = false) {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => set({ notice: null }), offerUndo ? 8000 : 5000);
  set({ notice: { text, undo: offerUndo } });
}

/** The message goes away, for example when something new opens */
export const hush = () => void (state.notice && set({ notice: null }));

export function update(change: (draft: Data) => void, options?: string | { message?: string; merge?: string }) {
  const current = state.data;
  if (!current) return;
  const { message, merge } = typeof options === "string" ? { message: options, merge: undefined } : (options ?? {});
  const next = structuredClone(current);
  change(next);
  const now = Date.now();
  const sameBurst = merge !== undefined && merge === lastMerge.key && now - lastMerge.at < 2000;
  lastMerge = { key: merge ?? "", at: now };
  if (!sameBurst) past = [...past.slice(-49), current];
  // An older notice would undo this newer change instead, so it goes away
  write(next, { canUndo: true, notice: null });
  if (message) say(message, true);
}

/** A change nobody made on purpose, like remembering a tip was seen. Undo skips it. */
export function quietly(change: (draft: Data) => void) {
  if (!state.data) return;
  const next = structuredClone(state.data);
  change(next);
  write(next);
}

export function undo() {
  const before = past.at(-1);
  if (!before) return;
  past = past.slice(0, -1);
  lastMerge = { key: "", at: 0 };
  write(before, { canUndo: past.length > 0, notice: null });
  // More than one step back, also without a keyboard
  say("Undone", past.length > 0);
}

/** Swaps everything, for an import, the sample or a fresh start. This can be undone too. */
export function replaceAll(data: Data, message?: string) {
  if (state.data) past = [...past.slice(-49), state.data];
  lastMerge = { key: "", at: 0 };
  write(data, { status: "ready", canUndo: past.length > 0, notice: null });
  if (message) say(message, true);
}

/** Erases everything for good, including what Undo remembers */
export async function eraseAll() {
  past = [];
  window.clearTimeout(waiting);
  waiting = 0;
  await storage.clear();
  // Words that were only half typed go too
  try {
    for (const key of Object.keys(sessionStorage)) if (key.startsWith("rpm-")) sessionStorage.removeItem(key);
  } catch {
    // Without access there was nothing to keep them in
  }
  set({ ...BLANK, blocked: state.blocked, data: emptyData(), status: "ready" });
}

export const getData = () => state.data;
export const useStore = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => BLANK,
  );
/** Everything the person has. Screens only render once it's loaded, so it's always there. */
export function useData(): Data {
  const { data } = useStore();
  if (!data) throw new Error("useData is only for screens inside the frame, which waits for the data");
  return data;
}
