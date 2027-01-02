import { achieve, moveSlot, setThrive, weekIn } from "@/lib/data/actions";
import { blocksInWeek, openBlocks, slotsOf } from "@/lib/data/select";
import type { Block, Data, Day, Slot } from "@/lib/data/types";
import { addDays, weekOf } from "@/lib/dates";

/* A Result joining the week being planned, or staying out of it */

export const inWeek = (data: Data, week: Day, id: string) => blocksInWeek(data, week).some((block) => block.id === id);
/** The week's Results that say something. One without a word isn't a plan yet. */
export const resultsOf = (data: Data, week: Day) => blocksInWeek(data, week).filter((block) => block.result.trim());

export function join(draft: Data, week: Day, id: string) {
  const plan = weekIn(draft, week);
  if (!plan.blockIds.includes(id)) plan.blockIds.push(id);
  const block = draft.blocks.find((one) => one.id === id);
  if (block) block.resting = false;
}

/** Not that week after all. Time it already had there waits for a day, so it isn't lost. */
export function leave(draft: Data, week: Day, id: string) {
  const plan = weekIn(draft, week);
  const days = weekOf(week);
  setThrive(draft, week, id, false);
  plan.blockIds = plan.blockIds.filter((one) => one !== id);
  plan.ahead = plan.ahead.filter((one) => one.blockId !== id);
  for (const slot of slotsOf(draft, id)) if (slot.day && days.includes(slot.day)) moveSlot(draft, slot.id, { day: null });
}

/** Results still open from the week before, and loose ones from earlier. Ones inside a project show up with their project. */
export function stillOpen(data: Data, week: Day): Block[] {
  const before = new Set(blocksInWeek(data, addDays(week, -7)).map((block) => block.id));
  return openBlocks(data).filter((block) => before.has(block.id) || (!block.projectId && !inWeek(data, week, block.id)));
}
/** Put in the week before, or made in it, and never given a day. They would stay behind without anyone noticing. */
export function neverHadADay(data: Data, week: Day): Block[] {
  const days = weekOf(addDays(week, -7));
  const before = new Set(blocksInWeek(data, days[0]).map((block) => block.id));
  return stillOpen(data, week).filter((block) => block.result.trim() && (before.has(block.id) || days.includes(block.createdOn)) && !inWeek(data, week, block.id) && !slotsOf(data, block.id).some((slot) => slot.day));
}

/** This Result's Block Time in the week before, as far as it has gone by. It counts as used. Only the person can say that time didn't happen. */
export const behind = (data: Data, block: Block, week: Day, now: Day, minute = 0): Slot[] => {
  const days = weekOf(addDays(week, -7));
  return slotsOf(data, block.id).filter((slot) => slot.day && days.includes(slot.day) && (slot.day < now || (slot.day === now && slot.start !== null && slot.start + slot.length <= minute)));
};

/** They got it that week and only now say so. It joins that week's wins, on the last day it had time, and has no part in the week ahead. */
export function gotIt(draft: Data, week: Day, block: Block, now: Day, minute = 0) {
  const before = weekOf(addDays(week, -7)).filter((day) => day <= now);
  achieve(draft, block.id, behind(draft, block, week, now, minute).at(-1)?.day ?? before.at(-1) ?? now);
  leave(draft, week, block.id);
}
