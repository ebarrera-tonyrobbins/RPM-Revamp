import { moveSlot, setThrive, weekIn } from "@/lib/data/actions";
import { blocksInWeek, leftBehind, slotsOf } from "@/lib/data/select";
import type { Block, Data, Day } from "@/lib/data/types";
import { weekOf } from "@/lib/dates";

/* A Result joining the week being planned, or staying out of it */

export const inWeek = (data: Data, week: Day, id: string) => blocksInWeek(data, week).some((block) => block.id === id);

export function join(draft: Data, week: Day, id: string) {
  const plan = weekIn(draft, week);
  if (!plan.blockIds.includes(id)) plan.blockIds.push(id);
  const block = draft.blocks.find((one) => one.id === id);
  if (block) block.resting = false;
}

/** Not this week after all. Time it already had here waits for a new day, so it isn't lost. */
export function leave(draft: Data, week: Day, id: string) {
  const plan = weekIn(draft, week);
  const days = weekOf(week);
  setThrive(draft, week, id, false);
  plan.blockIds = plan.blockIds.filter((one) => one !== id);
  plan.ahead = plan.ahead.filter((one) => one.blockId !== id);
  for (const slot of slotsOf(draft, id)) if (slot.day && days.includes(slot.day)) moveSlot(draft, slot.id, { day: null });
}

/** Block Time from days gone by that this Result never got to use, or used without reaching the Result. Only the person knows which. */
export const behind = (data: Data, block: Block, week: Day, now: Day) => leftBehind(data, week < now ? week : now).filter((slot) => slot.blockId === block.id);
