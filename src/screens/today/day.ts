import { dayIn, freeTime, giveTime, mark, moveSlot, weekIn } from "@/lib/data/actions";
import { blocksInWeek, blocksOn, dayPlan, findBlock, leftBehind, minutesOf, mustsOf, openBlocks, settled, slotsOf, slotsOn, waitingSlots } from "@/lib/data/select";
import type { Action, Block, Data, Day, DayPlan, Slot, Status } from "@/lib/data/types";
import { newId } from "@/lib/data/make";
import { addDays, clock, today } from "@/lib/dates";

/* Everything Today has to work out about a day. No screen in here. */

export const openActions = (block: Block) => block.actions.filter((action) => !settled(action));
export const openMusts = (block: Block) => openActions(block).filter((action) => action.must);
/** It had musts, and all of them are done. Maybe the Result is there already. */
export const mustsDone = (block: Block) => mustsOf(block).length > 0 && !openMusts(block).length;
export const mustMinutes = (blocks: Block[]) => minutesOf(blocks.filter((block) => !block.achievedOn).flatMap(openMusts));
export const blockTimeOn = (data: Data, blockId: string, day: Day) => slotsOn(data, day).filter((slot) => slot.kind === "block" && slot.blockId === blockId);
export const isOver = (slot: Slot, day: Day, minute: number) => day < today() || (day === today() && slot.start !== null && slot.start + slot.length <= minute);

/** The day's Results. On a rough day, only the ones that still have a must, and the ones already reached. */
export function dayResults(data: Data, day: Day) {
  const all = blocksOn(data, day);
  return dayPlan(data, day).rough ? all.filter((block) => block.achievedOn || openMusts(block).length) : all;
}

/** Results that could join a day: this week's, 3 to Thrive first. Without a week plan, every open Result. */
export function canJoin(data: Data, day: Day) {
  const on = new Set(blocksOn(data, day).map((block) => block.id));
  const free = (block: Block) => !block.achievedOn && !block.resting && !on.has(block.id);
  const week = blocksInWeek(data, day).filter(free);
  return week.length ? week : openBlocks(data).filter(free);
}

/** Time enough for the musts, or for an hour when nobody knows yet */
export function usualLength(block?: Block) {
  const musts = block ? minutesOf(openMusts(block)) : 0;
  return musts ? Math.min(Math.max(Math.ceil(musts / 30) * 30, 30), 120) : 60;
}

/** Puts a Result on a day. Hours first: the clock time comes later. Time from earlier is used before new time is made. */
export function joinDay(draft: Data, blockId: string, day: Day) {
  const plan = dayIn(draft, day);
  if (!plan.blockIds.includes(blockId)) plan.blockIds.push(blockId);
  const week = weekIn(draft, day);
  if (!week.blockIds.includes(blockId)) week.blockIds.push(blockId);
  if (blockTimeOn(draft, blockId, day).length) return;
  const earlier = fromEarlier(draft).find((slot) => slot.blockId === blockId);
  if (earlier) moveSlot(draft, earlier.id, { day, start: null });
  else giveTime(draft, blockId, day, usualLength(findBlock(draft, blockId)));
}

/** Takes a Result off a day. Its time goes along, to another day or to wait for one. */
export function leaveDay(draft: Data, blockId: string, day: Day, to: Day | null) {
  const plan = dayIn(draft, day);
  plan.blockIds = plan.blockIds.filter((id) => id !== blockId);
  for (const slot of blockTimeOn(draft, blockId, day)) moveSlot(draft, slot.id, { day: to, start: null });
}

/** Gives Block Time the first free hour. Returns false when the day has no room, and then it has no hour yet. */
export function findHour(draft: Data, slotId: string, day: Day, from?: number) {
  const slot = draft.slots.find((one) => one.id === slotId);
  if (!slot) return false;
  moveSlot(draft, slotId, { day, start: null });
  slot.start = freeTime(draft, day, slot.length, from);
  return slot.start !== null;
}

/** Time from earlier that could use a day: what's waiting, and the last time a Result lost, unless it has time ahead or that day is closed */
export function fromEarlier(data: Data): Slot[] {
  const now = today();
  const lost = leftBehind(data, now)
    .filter((slot) => !data.days[slot.day!]?.closedOn && !slotsOf(data, slot.blockId!).some((one) => one.day === null || one.day >= now))
    .sort((a, b) => b.day!.localeCompare(a.day!));
  const waiting = waitingSlots(data).filter((slot) => openBlocks(data).some((block) => block.id === slot.blockId));
  return [...waiting, ...lost.filter((slot, i) => lost.findIndex((one) => one.blockId === slot.blockId) === i)];
}

/** The next six days, which all have a name of their own */
export const nextDays = (from: Day) => Array.from({ length: 6 }, (_, i) => addDays(from, i + 1));

/* ---- What matters now ---- */

export type Now =
  /** An appointment is on */
  | { kind: "appointment"; slot: Slot & { start: number } }
  /** A Result: in its time, up next, waiting for an hour, or with its time gone by */
  | { kind: "now" | "next" | "loose" | "passed"; block: Block; slot: Slot | null }
  | { kind: "nothing" };

type Focus = Extract<Now, { block: Block }>;

/** Where one Result stands right now */
export function standing(data: Data, block: Block, day: Day, minute: number): Focus {
  const slots = blockTimeOn(data, block.id, day);
  const has = (test: (start: number, end: number) => boolean) => slots.find((slot) => slot.start !== null && test(slot.start, slot.start + slot.length));
  const on = has((start, end) => start <= minute && minute < end);
  const next = has((start) => start > minute);
  const loose = slots.find((slot) => slot.start === null);
  if (on) return { kind: "now", block, slot: on };
  if (next) return { kind: "next", block, slot: next };
  if (loose || !slots.length) return { kind: "loose", block, slot: loose ?? null };
  return { kind: "passed", block, slot: slots.at(-1)! };
}

export function nextUp(data: Data, day: Day, minute: number): Focus | undefined {
  const order = { now: 0, next: 1, loose: 2, passed: 3 };
  return dayResults(data, day)
    .filter((block) => !block.achievedOn)
    .map((block) => standing(data, block, day, minute))
    .sort((a, b) => order[a.kind] - order[b.kind] || (a.slot?.start ?? 0) - (b.slot?.start ?? 0))[0];
}

export function whatNow(data: Data, day: Day, minute: number): Now {
  const meeting = slotsOn(data, day).find((slot): slot is Slot & { start: number } => slot.kind === "appointment" && slot.start !== null && slot.start <= minute && minute < slot.start + slot.length);
  return meeting ? { kind: "appointment", slot: meeting } : (nextUp(data, day, minute) ?? { kind: "nothing" });
}

/* ---- A rough day ---- */

/** Keeps the musts. Results in away leave with their time, for a day or to wait for one. Results whose musts are done stay as they are. Time that has gone by gets a new hour if there's room before the evening. */
export function startRough(draft: Data, day: Day, minute: number, away: Record<string, Day | null>) {
  const plan = dayIn(draft, day);
  const open = blocksOn(draft, day).filter((block) => !block.achievedOn);
  plan.before = structuredClone(draft.slots.filter((slot) => slot.kind === "block" && slot.day === day));
  plan.blockIds = [...new Set([...plan.blockIds, ...open.map((block) => block.id)])];
  for (const block of open) {
    const slots = blockTimeOn(draft, block.id, day);
    const ahead = slots.filter((slot) => !isOver(slot, day, minute));
    const loose = ahead.length ? ahead : slots.slice(-1);
    if (block.id in away) loose.forEach((slot) => moveSlot(draft, slot.id, { day: away[block.id], start: null }));
    else if (!ahead.length && loose[0] && !mustsDone(block)) {
      const [{ id, length }] = loose;
      const fits = (minutes: number) => {
        moveSlot(draft, id, { length: minutes });
        findHour(draft, id, day, minute);
        const { start } = draft.slots.find((slot) => slot.id === id)!;
        return start !== null && start + minutes <= draft.settings.eveningTime;
      };
      const musts = Math.ceil(minutesOf(openMusts(block)) / 15) * 15;
      if (!fits(length) && !(musts < length && fits(musts))) moveSlot(draft, id, { start: null, length });
    }
  }
  plan.rough = true;
}

/** The full day again, with every hour where it was */
export function endRough(draft: Data, day: Day) {
  const plan = dayIn(draft, day);
  const reached = new Set(draft.blocks.filter((block) => block.achievedOn).map((block) => block.id));
  for (const was of plan.before ?? []) {
    const slot = draft.slots.find((one) => one.id === was.id);
    if (slot && !reached.has(slot.blockId ?? "")) Object.assign(slot, { day: was.day, start: was.start, length: was.length });
  }
  plan.before = null;
  plan.rough = false;
}

/* ---- Closing the day ---- */

/** The day after, or today when an older day is being closed */
export const dayAfter = (day: Day) => (day < today() ? today() : addDays(day, 1));

/** Where an unfinished Result goes if nobody says otherwise: the time it already has, or the day after */
export function goesTo(data: Data, blockId: string, day: Day): Day | null {
  const slots = slotsOf(data, blockId).filter((slot) => slot.day !== day);
  const ahead = slots.find((slot) => slot.day !== null && slot.day > day && slot.day >= today());
  if (ahead) return ahead.day;
  return slots.some((slot) => slot.day === null) ? null : dayAfter(day);
}

/** A mark for a leftover action that's probably right */
export const likelyMark = (action: Action, block: Block): Status => (block.achievedOn ? "notNeeded" : action.status === "progress" ? "progress" : "open");

/** Marks an action. Changing your mind about carrying it over also takes it out of the week's thoughts again. */
export function settle(draft: Data, blockId: string, actionId: string, status: Status) {
  const action = findBlock(draft, blockId)?.actions.find((one) => one.id === actionId);
  if (!action) return;
  if (action.status === "carried" && status !== "carried") {
    const at = draft.thoughts.findIndex((thought) => thought.text === action.text && thought.day === null);
    if (at >= 0) draft.thoughts.splice(at, 1);
  }
  mark(draft, blockId, actionId, status);
}

/** What closing a day changed, so opening it again can bring it back. It belongs in DayPlan (src/lib/data/types.ts). */
type Closing = Pick<DayPlan, "blockIds" | "before"> & {
  /** Block Time of the day's Results as it was, and the ids of what closing added */
  slots: Slot[];
  added: string[];
  /** Ids of leftovers that became "not needed", and of thoughts that went back to the week */
  actions: string[];
  thoughts: string[];
};
const closing = (plan: DayPlan) => plan as DayPlan & { closing?: Closing | null };

/** Everything gets a place. Unfinished Results go on with their plan, kept thoughts go back to the week, and the day is closed. */
export function closeDay(draft: Data, day: Day, chosen: Record<string, Day | null>) {
  const blocks = blocksOn(draft, day);
  const plan = dayIn(draft, day);
  const timeOf = () => draft.slots.filter((slot) => slot.kind === "block" && blocks.some((block) => block.id === slot.blockId));
  const was = structuredClone({
    blockIds: plan.blockIds,
    before: plan.before,
    slots: timeOf(),
    actions: blocks.filter((block) => block.achievedOn).flatMap((block) => openActions(block).map((action) => action.id)),
    thoughts: draft.thoughts.filter((thought) => thought.day === day).map((thought) => thought.id),
  });
  // The day keeps its Results, also when their time moves on
  plan.blockIds = [...new Set([...plan.blockIds, ...blocks.map((block) => block.id)])];
  for (const block of blocks) {
    if (block.achievedOn) {
      openActions(block).forEach((action) => settle(draft, block.id, action.id, "notNeeded"));
      continue;
    }
    const to = block.id in chosen ? chosen[block.id] : goesTo(draft, block.id, day);
    const elsewhere = slotsOf(draft, block.id).filter((slot) => slot.day === to);
    const last = blockTimeOn(draft, block.id, day).at(-1) ?? waitingSlots(draft).find((slot) => slot.blockId === block.id);
    if (elsewhere.length) continue;
    if (last) moveSlot(draft, last.id, { day: to, start: null });
    else if (to) giveTime(draft, block.id, to, usualLength(block));
  }
  for (const thought of draft.thoughts) if (thought.day === day) thought.day = null;
  plan.before = null;
  // Closing a closed day once more keeps what it was like before the first time
  if (!plan.closedOn) closing(plan).closing = { ...was, added: timeOf().flatMap((slot) => (was.slots.some((one) => one.id === slot.id) ? [] : slot.id)) };
  plan.closedOn = today();
}

/** The day as it was before it was closed: its Results, their hours, its thoughts. What the person said themselves, like "I got it", stays. */
export function openAgain(draft: Data, day: Day) {
  const plan = dayIn(draft, day);
  const was = closing(plan).closing;
  plan.closedOn = null;
  closing(plan).closing = null;
  if (!was) return;
  plan.blockIds = was.blockIds;
  plan.before = was.before;
  const planned = (id: string) => draft.slots.some((slot) => slot.id === id && slot.start !== null);
  draft.slots = draft.slots.filter((slot) => !was.added.includes(slot.id) || planned(slot.id));
  for (const old of was.slots.filter((slot) => slot.day === day || slot.day === null)) {
    const slot = draft.slots.find((one) => one.id === old.id);
    if (!slot || slot.day === old.day) continue;
    // It already got an hour on its new day. That stays, and this day gets its own time back.
    if (slot.start !== null) draft.slots.push({ ...old, id: newId() });
    else Object.assign(slot, old);
  }
  for (const action of draft.blocks.flatMap((block) => block.actions)) if (was.actions.includes(action.id) && action.status === "notNeeded") action.status = "open";
  for (const thought of draft.thoughts) if (was.thoughts.includes(thought.id) && thought.day === null) thought.day = day;
}

/** A thought kept for a day waits for the week again */
export const backToWeek = (draft: Data, id: string) => {
  const thought = draft.thoughts.find((one) => one.id === id);
  if (thought) thought.day = null;
};

/* ---- In words ---- */

export const span = (slot: Slot) => (slot.start === null ? "No hour yet" : `${clock(slot.start)} to ${clock(slot.start + slot.length)}`);
export const listOf = (words: string[]) => (words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
