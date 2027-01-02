import type { Slot } from "@/lib/data/types";

/* The arithmetic of a calendar: minutes, and who sits beside whom */

export const MIDNIGHT = 24 * 60;
export const snap = (minutes: number) => Math.round(minutes / 15) * 15;
export const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), Math.max(min, max));

export type Timed = Slot & { start: number };
/** One slot and the share of the day's width it gets */
export type Placed = { slot: Timed; lane: number; span: number; of: number };
/** Slots there was no width left for. They're one tap away, in the day on its own. */
export type More = { start: number; end: number; slots: Timed[]; of: number };

const SHORT = 30;
/** With least, two short slots in a row count as longer than they are, so a finger can hit each one */
const meets = (a: Timed, b: Timed, least: number) => {
  const end = (one: Timed) => one.start + (a.length < SHORT && b.length < SHORT ? Math.max(one.length, least) : one.length);
  return a.start < end(b) && b.start < end(a);
};

/** Slots that overlap sit side by side, as many as stay readable. A slot with nothing to its right uses that room too. */
export function arrange(slots: Timed[], most: number, least = 0): { placed: Placed[]; more: More[] } {
  const placed: Placed[] = [];
  const more: More[] = [];
  let cluster: { slot: Timed; lane: number }[] = [];
  let end = -1;
  const close = () => {
    const lanes = Math.max(0, ...cluster.map((one) => one.lane)) + 1;
    const of = Math.min(lanes, most);
    const hidden = cluster.filter((one) => one.lane >= of).map((one) => one.slot);
    for (const { slot, lane } of cluster) {
      if (lane >= of) continue;
      let span = 1;
      while (lane + span < of && !cluster.some((other) => other.lane === lane + span && meets(slot, other.slot, least))) span++;
      placed.push({ slot, lane, span, of });
    }
    if (hidden.length)
      more.push({ slots: hidden, of, start: Math.min(...hidden.map((slot) => slot.start)), end: Math.max(...hidden.map((slot) => slot.start + slot.length)) });
    cluster = [];
  };
  for (const slot of [...slots].sort((a, b) => a.start - b.start || b.length - a.length || a.id.localeCompare(b.id))) {
    if (slot.start >= end) close();
    let lane = 0;
    while (cluster.some((one) => one.lane === lane && meets(one.slot, slot, least))) lane++;
    cluster.push({ slot, lane });
    end = Math.max(end, slot.start + Math.max(slot.length, least));
  }
  close();
  return { placed, more };
}
