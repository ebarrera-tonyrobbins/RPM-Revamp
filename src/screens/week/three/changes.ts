import { moveSlot, setThrive, weekIn } from "@/lib/data/actions";
import { findBlock, weekPlan } from "@/lib/data/select";
import type { Block, Data, Day } from "@/lib/data/types";
import { mondayOf, weekOf } from "@/lib/dates";

/** The week's top Results, in order. One that was set aside isn't one of them for now. */
export const topOf = (data: Data, week: Day): Block[] =>
  weekPlan(data, week)
    .thrive.flatMap((id) => findBlock(data, id) ?? [])
    .filter((block) => !block.resting);

/** Adds one at the end, when there's room */
export function addToTop(draft: Data, week: Day, id: string) {
  weekIn(draft, week).thrive = topOf(draft, week).map((block) => block.id);
  setThrive(draft, week, id, true);
}
/** Puts a Result at a place in the top list */
export function placeAt(draft: Data, week: Day, id: string, at: number) {
  const plan = weekIn(draft, week);
  plan.thrive = topOf(draft, week).map((block) => block.id);
  const rest = plan.thrive.filter((one) => one !== id);
  plan.thrive = rest.toSpliced(at, 0, id);
  if (!plan.blockIds.includes(id)) plan.blockIds.push(id);
}

/** Out of one week's plan. Its Block Time there doesn't disappear: it waits for a new day. */
export function leaveWeek(draft: Data, week: Day, id: string) {
  const plan = weekIn(draft, week);
  plan.blockIds = plan.blockIds.filter((one) => one !== id);
  plan.thrive = plan.thrive.filter((one) => one !== id);
  plan.ahead = plan.ahead.filter((one) => one.blockId !== id);
  const days = weekOf(mondayOf(week));
  for (const slot of draft.slots) if (slot.kind === "block" && slot.blockId === id && days.includes(slot.day ?? "")) moveSlot(draft, slot.id, { day: null });
}
