import { freeTime, giveTime } from "@/lib/data/actions";
import { handedOver, isFree, slotsOn } from "@/lib/data/select";
import { update } from "@/lib/data/store";
import type { Block, Data, Day, Slot } from "@/lib/data/types";
import { addDays, duration, minuteNow, today } from "@/lib/dates";
import { weekWords } from "../plan/which-week";
import { usualLength, weekday, weekend } from "./moves";

/* Hours for a whole row at once, the way the course writes "1 hour" across the week (Day 8, track 8), or for the whole week */

type Time = { blockId: string; day: Day; length: number; start: number | null };
export type Across = { label: string; description: string; times: Time[] };

const list = (words: string[]) => new Intl.ListFormat("en-US").format(words);
const on = (days: Day[]) => (days.length > 2 ? `on ${days.length} days` : `on ${list(days.map(weekday))}`);
const sum = (times: Time[]) => times.reduce((all, one) => all + one.length, 0);
const daysOf = (times: Time[]) => [...new Set(times.map((one) => one.day))];

/** The same Result, or one with the same words, since some come back every week */
function sameAs(data: Data, block: Block) {
  const words = (one: Block) => one.result.trim().toLowerCase();
  return new Set(data.blocks.filter((one) => one.id === block.id || (words(block) && words(one) === words(block))).map((one) => one.id));
}
const timeFor = (data: Data, day: Day, ids: Set<string>) => slotsOn(data, day).filter((slot) => slot.kind === "block" && ids.has(slot.blockId ?? ""));
/** Days that aren't over and have no time for it yet */
const openDays = (data: Data, block: Block, days: Day[], now: Day) => days.filter((day) => day >= now && !timeFor(data, day, new Set([block.id])).length);

/** What these Results had a week earlier, on the same days. An hour that's taken by now is left open, and a day without any room is left out. */
function asBefore(data: Data, blocks: Block[], days: Day[], now: Day): Time[] {
  const times: Time[] = [];
  const used = new Set<string>();
  for (const block of blocks) {
    const ids = sameAs(data, block);
    for (const day of openDays(data, block, days, now))
      for (const { id, length, start } of timeFor(data, addDays(day, -7), ids)) {
        if (used.has(id)) continue;
        used.add(id);
        const sofar = { ...data, slots: [...data.slots, ...times.map((one, i): Slot => ({ ...one, id: `new-${i}`, kind: "block", title: "" }))] };
        const keeps = start !== null && isFree(sofar, day, start, length) && (day !== today() || start > minuteNow());
        if (keeps || freeTime(sofar, day, length) !== null) times.push({ blockId: block.id, day, length, start: keeps ? start : null });
      }
  }
  return times;
}
const sameHours = (days: Day[], now: Day) => `Same hours as ${weekWords(addDays(days[0], -7), now)}`;

/** What can be given in one go. Never on days gone by, and never on a day that already has time for it. */
export function acrossOf(data: Data, block: Block, days: Day[], now: Day): Across[] {
  const open = openDays(data, block, days, now);
  const before = asBefore(data, [block], days, now);
  const work = open.filter((day) => !weekend(day));
  const length = usualLength(data, block, days);
  const each = (some: Day[]) => some.map((day) => ({ blockId: block.id, day, length, start: null }));
  return [
    { label: sameHours(days, now), description: `${duration(sum(before))} ${on(daysOf(before))}`, times: before },
    { label: "Weekdays", description: `${duration(length)} each, ${on(work)}`, times: each(work) },
    { label: "Every day", description: `${duration(length)} each, ${on(open)}`, times: open.length > work.length ? each(open) : [] },
  ].filter((one) => one.times.length);
}

/** The same for every Result that has no time this week yet. Rows someone already shaped stay as they are, and so do Results someone else has. */
export function weekAgain(data: Data, blocks: Block[], days: Day[], now: Day): Across | null {
  const empty = blocks.filter((block) => !block.achievedOn && !handedOver(data, block.id) && !days.some((day) => timeFor(data, day, new Set([block.id])).length));
  const times = asBefore(data, empty, days, now);
  if (!times.length) return null;
  const results = new Set(times.map((one) => one.blockId)).size;
  return { label: sameHours(days, now), description: `${duration(sum(times))} for ${results === 1 ? "one Result" : `${results} Results`}, ${on(daysOf(times))}`, times };
}

/** One step, so one Undo takes it all back. Returns the id of the first one. */
export function giveAcross({ times }: Across): string {
  let first = "";
  update((draft) => {
    for (const { blockId, day, length, start } of times) {
      const made = giveTime(draft, blockId, day, length, start);
      first ||= made.id;
    }
  }, `${duration(sum(times))} ${on(daysOf(times))}`);
  return first;
}
