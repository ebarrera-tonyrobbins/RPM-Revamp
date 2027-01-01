"use client";

import { useSyncExternalStore } from "react";
import { addDays } from "./dates";
import { LIFE_COLORS, settled, type Block } from "./rpm";
import { sampleData, type Data } from "./sample";

/*
 * Stand-in for a real database. Everything lives in this browser only.
 * Screens read with useData() and change things with update().
 */

const KEY = "rpm-midfi-2";
let data: Data | null = null;
let before: Data | null = null;
let notice = "";
let timer = 0;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

function load(): Data {
  if (data) return data;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) data = JSON.parse(saved) as Data;
  } catch {
    // Storage can be blocked or hold something unreadable. Start from the sample instead.
  }
  return (data ??= sampleData());
}

function save(next: Data) {
  data = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Still works for this visit
  }
  tell();
}

function say(text: string) {
  notice = text;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    notice = "";
    tell();
  }, 6000);
}

/** Change a copy of the data. With a message, a short notice offers Undo. */
export function update(change: (draft: Data) => void, message?: string) {
  const current = load();
  const next = structuredClone(current);
  change(next);
  if (message) {
    before = current;
    say(message);
  } else if (notice) {
    // Undo would also drop this newer change, so the offer ends here
    notice = "";
  }
  save(next);
}

export function undo() {
  if (!before) return;
  notice = "";
  save(before);
  before = null;
}

export const replaceData = (next: Data) => {
  notice = "";
  save(next);
};

/** Null while the page is still being prepared on the server */
export const useStoredData = () => useSyncExternalStore(subscribe, load, () => null);
export const useData = () => useSyncExternalStore(subscribe, load, load);
export const useNotice = () =>
  useSyncExternalStore(
    subscribe,
    () => notice,
    () => "",
  );

const DAY_START = 6 * 60;
const DAY_END = 22 * 60;

/** The first open time on a day that fits, from a given hour. Falls back to the end of the day. */
export function freeTime(draft: Data, day: string, length: number, from = 9 * 60): number {
  const taken = draft.slots.filter((slot) => slot.day === day);
  const fits = (start: number) => taken.every((slot) => start + length <= slot.start || start >= slot.start + slot.length);
  for (let start = from; start + length <= DAY_END; start += 15) if (fits(start)) return start;
  for (let start = DAY_START; start < from; start += 15) if (fits(start)) return start;
  return DAY_END - length;
}

/** Results a day holds: anything with Block Time then */
export const blocksOn = (from: Data, day: string) => {
  const ids = new Set(
    from.slots
      .filter((slot) => slot.day === day && slot.blockId)
      .sort((a, b) => a.start - b.start)
      .map((slot) => slot.blockId),
  );
  return [...ids].flatMap((id) => from.blocks.find((block) => block.id === id) ?? []);
};

export function removeBlock(draft: Data, id: string) {
  draft.blocks = draft.blocks.filter((block) => block.id !== id);
  draft.slots = draft.slots.filter((slot) => slot.blockId !== id);
  draft.thrive = draft.thrive.filter((other) => other !== id);
}

/** Days from one date to another, used to word due dates */
export function daysUntil(day: string, from: string) {
  let n = 0;
  if (day < from) return -1;
  for (let at = from; at < day; at = addDays(at, 1)) n++;
  return n;
}

/** The life color of a category. Anything without one is dusk. */
export const colorOf = (from: Data, categoryId?: string) => `life-${from.categories.find((one) => one.id === categoryId)?.color ?? "dusk"}`;
/** How close a Result is, from 0 to 1 */
export const closeness = (block: Block) =>
  block.achieved ? 1 : block.actions.length ? (block.actions.filter(settled).length / block.actions.length) * 0.85 : 0;
/** The color used least so far, for a new category */
export const nextColor = (from: Data) =>
  [...LIFE_COLORS].sort((a, b) => from.categories.filter((one) => one.color === a).length - from.categories.filter((one) => one.color === b).length)[0];
