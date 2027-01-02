import { giveTime } from "@/lib/data/actions";
import { isFree, slotsOn } from "@/lib/data/select";
import { update } from "@/lib/data/store";
import type { Block, Data, Day } from "@/lib/data/types";
import { addDays, duration, minuteNow, today } from "@/lib/dates";
import { usualLength, weekday, weekend } from "./moves";

/* Hours for a whole row at once, the way the course writes "1 hour" across the week (Day 8, track 8) */

type Time = { day: Day; length: number; start: number | null };
export type Across = { label: string; description: string; times: Time[] };

const list = (words: string[]) => new Intl.ListFormat("en-US").format(words);
const on = (days: Day[]) => (days.length > 2 ? `on ${days.length} days` : `on ${list(days.map(weekday))}`);

/** The same Result, or one with the same words, since some come back every week */
function sameAs(data: Data, block: Block) {
  const words = (one: Block) => one.result.trim().toLowerCase();
  return new Set(data.blocks.filter((one) => one.id === block.id || (words(block) && words(one) === words(block))).map((one) => one.id));
}

/** What can be given in one go. Never on days gone by, and never on a day that already has time for it. */
export function acrossOf(data: Data, block: Block, days: Day[], now: Day): Across[] {
  const mine = (day: Day, ids: Set<string>) => slotsOn(data, day).filter((slot) => slot.kind === "block" && ids.has(slot.blockId ?? ""));
  const open = days.filter((day) => day >= now && !mine(day, new Set([block.id])).length);
  const ids = sameAs(data, block);
  const before = open.flatMap((day) => mine(addDays(day, -7), ids).map(({ length, start }) => ({ day, length, start })));
  const work = open.filter((day) => !weekend(day));
  const length = usualLength(data, block, days);
  const each = (some: Day[]) => some.map((day) => ({ day, length, start: null }));
  return [
    { label: "Same hours as last week", description: `${duration(sum(before))} ${on([...new Set(before.map((one) => one.day))])}`, times: before },
    { label: "Weekdays", description: `${duration(length)} each, ${on(work)}`, times: each(work) },
    { label: "Every day", description: `${duration(length)} each, ${on(open)}`, times: open.length > work.length ? each(open) : [] },
  ].filter((one) => one.times.length);
}
const sum = (times: Time[]) => times.reduce((all, one) => all + one.length, 0);

/** One step, so one Undo takes it all back. Returns the id of the first one. */
export function giveAcross({ times }: Across, block: Block): string {
  let first = "";
  const days = [...new Set(times.map((one) => one.day))];
  update((draft) => {
    for (const { day, length, start } of times) {
      // It keeps its hour when that's free, and otherwise waits for one
      const keeps = start !== null && isFree(draft, day, start, length) && (day !== today() || start > minuteNow());
      const made = giveTime(draft, block.id, day, length, keeps ? start : null);
      first ||= made.id;
    }
  }, `${duration(sum(times))} ${on(days)}`);
  return first;
}
