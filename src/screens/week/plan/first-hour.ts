import { freeTime, giveTime, moveSlot } from "@/lib/data/actions";
import { slotsOf, weekPlan, findBlock } from "@/lib/data/select";
import type { Block, Data, Day, Slot } from "@/lib/data/types";
import { weekOf } from "@/lib/dates";
import { usualLength } from "../hours/moves";

/** The week's top Results that are still ahead, in order */
export const thriveOf = (data: Data, week: Day) => weekPlan(data, week).thrive.flatMap((id) => findBlock(data, id) ?? []).filter((block) => !block.resting && !block.achievedOn);
export const timesOf = (data: Data, block: Block, week: Day) => slotsOf(data, block.id).filter((slot) => slot.day && weekOf(week).includes(slot.day));

export type FirstHour = { slot?: Slot; day: Day; start: number; length: number };
/** A day and hour to lock in: the day it already has, or the first day with room where no other top Result has its time yet */
export function firstHour(data: Data, block: Block, week: Day, now: Day): FirstHour | null {
  const mine = timesOf(data, block, week).filter((slot) => slot.start === null && slot.day! >= now);
  for (const slot of mine) {
    const start = freeTime(data, slot.day!, slot.length);
    if (start !== null) return { slot, day: slot.day!, start, length: slot.length };
  }
  const days = weekOf(week).filter((day) => day >= now);
  const others = thriveOf(data, week).filter((one) => one.id !== block.id);
  const taken = new Set(others.flatMap((one) => timesOf(data, one, week).flatMap((slot) => (slot.start === null ? [] : slot.day))));
  const length = usualLength(data, block, days);
  for (const day of [...days.filter((one) => !taken.has(one)), ...days]) {
    const start = freeTime(data, day, length);
    if (start !== null) return { day, start, length };
  }
  return null;
}
export function lockIn(draft: Data, blockId: string, { slot, day, start, length }: FirstHour) {
  if (slot) moveSlot(draft, slot.id, { start });
  else giveTime(draft, blockId, day, length, start);
}
