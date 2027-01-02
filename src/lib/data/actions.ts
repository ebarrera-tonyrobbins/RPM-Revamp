import { minuteNow, mondayOf, today } from "../dates";
import { CHOICES } from "../product-choices";
import { newAction, newBlock, newCategory, newDay, newId, newThought, newWeek } from "./make";
import { LIFE_AREAS } from "../grouping";
import { isFree, nextColor } from "./select";
import type { Block, Data, Day, Slot, Status, Win } from "./types";

/*
 * Changes more than one screen makes, so the method's rules live in one place.
 * Each one changes a draft. Use them inside update():  update((draft) => achieve(draft, id), "…")
 */

/** The day's plan, made if it isn't there yet */
export const dayIn = (draft: Data, day: Day) => (draft.days[day] ??= newDay());
/** The plan of the week a day is in, made if it isn't there yet */
export const weekIn = (draft: Data, day: Day) => (draft.weeks[mondayOf(day)] ??= newWeek());
const block = (draft: Data, id: string) => draft.blocks.find((one) => one.id === id);

/** Adds one of the common parts of life, in its own color when nobody has that yet. Returns its id, or the one that's already there. */
export function addCommon(draft: Data, name: string): string {
  const there = draft.categories.find((one) => one.name === name && !one.archived);
  if (there) return there.id;
  const area = LIFE_AREAS.find((one) => one.name === name);
  const taken = draft.categories.some((one) => one.color === area?.color);
  const made = newCategory({ name, area: area?.area, color: !area || taken ? nextColor(draft) : area.color });
  draft.categories.push(made);
  return made.id;
}

/** Captured thoughts go to the week unless the person picks a day */
export function capture(draft: Data, texts: string[], day: Day | null = null, categoryId = "") {
  draft.thoughts.unshift(...texts.map((text) => newThought(text, { day, categoryId })));
}

/** Turns thoughts into a Result's plan. They leave the captured list, since they now live in the Result. */
export function makeResult(draft: Data, thoughtIds: string[] = [], extra: Partial<Block> = {}): string {
  const taken = draft.thoughts.filter((thought) => thoughtIds.includes(thought.id));
  // Captured for one category, so the Result belongs there too
  const shared = taken.length > 0 && taken.every((thought) => thought.categoryId === taken[0].categoryId) ? taken[0].categoryId : "";
  const made = newBlock({ ...extra, categoryId: extra.categoryId || shared, actions: [...taken.map((thought) => newAction(thought.text)), ...(extra.actions ?? [])] });
  draft.blocks.push(made);
  draft.thoughts = draft.thoughts.filter((thought) => !thoughtIds.includes(thought.id));
  return made.id;
}

/** A group becomes a Result, and the group itself goes away */
export function groupToResult(draft: Data, groupId: string, extra: Partial<Block> = {}): string {
  const group = draft.groups.find((one) => one.id === groupId);
  const ids = draft.thoughts.filter((thought) => thought.groupId === groupId).map((thought) => thought.id);
  const id = makeResult(draft, ids, { categoryId: group?.categoryId ?? "", ...extra });
  draft.groups = draft.groups.filter((one) => one.id !== groupId);
  return id;
}

export function addToResult(draft: Data, blockId: string, thoughtIds: string[]) {
  const taken = draft.thoughts.filter((thought) => thoughtIds.includes(thought.id));
  block(draft, blockId)?.actions.push(...taken.map((thought) => newAction(thought.text)));
  draft.thoughts = draft.thoughts.filter((thought) => !thoughtIds.includes(thought.id));
}

/** Marks an action. Carrying it over also puts it back with the week's captured thoughts. */
export function mark(draft: Data, blockId: string, actionId: string, status: Status) {
  const action = block(draft, blockId)?.actions.find((one) => one.id === actionId);
  if (!action || action.status === status) return;
  // Changed their mind: its copy leaves the week's thoughts again
  if (action.status === "carried") {
    const copy = draft.thoughts.findIndex((thought) => thought.text === action.text);
    if (copy >= 0) draft.thoughts.splice(copy, 1);
  }
  if (status === "carried") draft.thoughts.unshift(newThought(action.text));
  // Done means it came back done, and its hand-off stays to say so. Anything else takes it back.
  const handed = draft.handoffs.find((handoff) => handoff.actionId === actionId);
  if (handed && status === "done") handed.status = "done";
  else if (action.status === "leveraged") draft.handoffs = draft.handoffs.filter((handoff) => handoff.actionId !== actionId);
  action.status = status;
  action.doneOn = status === "done" ? today() : null;
}

/** Got the Result. Actions left over are fine: the plan was a menu. */
export function achieve(draft: Data, id: string, day = today()) {
  const found = block(draft, id);
  if (!found || found.achievedOn) return;
  found.achievedOn = day;
  draft.wins.unshift({ id: newId(), day, kind: "win", text: found.result, categoryId: found.categoryId, blockId: id });
  // Time still ahead for it is free again
  const ahead = (slot: Slot) => slot.kind === "block" && slot.blockId === id && (slot.day === null || slot.day > day);
  found.freed = draft.slots.filter(ahead);
  draft.slots = draft.slots.filter((slot) => !ahead(slot));
}
export function reopen(draft: Data, id: string) {
  const found = block(draft, id);
  if (!found) return;
  found.achievedOn = null;
  // A day that has gone by in the meantime can't be used, so that time waits for a new one
  for (const slot of found.freed) draft.slots.push(slot.day !== null && slot.day < today() ? { ...slot, day: null, start: null } : slot);
  found.freed = [];
  draft.wins = draft.wins.filter((win) => win.blockId !== id || win.kind !== "win");
}

export function removeBlock(draft: Data, id: string) {
  draft.blocks = draft.blocks.filter((one) => one.id !== id);
  // Appointments stay. They only lose the link.
  draft.slots = draft.slots.filter((slot) => !(slot.kind === "block" && slot.blockId === id)).map((slot) => (slot.blockId === id ? { ...slot, blockId: null } : slot));
  draft.handoffs = draft.handoffs.filter((handoff) => handoff.blockId !== id);
  draft.wins.forEach((win) => win.blockId === id && (win.blockId = null));
  for (const plan of Object.values(draft.weeks)) {
    plan.blockIds = plan.blockIds.filter((one) => one !== id);
    plan.thrive = plan.thrive.filter((one) => one !== id);
    plan.ahead = plan.ahead.filter((one) => one.blockId !== id);
  }
  for (const plan of Object.values(draft.days)) plan.blockIds = plan.blockIds.filter((one) => one !== id);
}

/** Sets a Result aside: kept, but out of every plan */
export function rest(draft: Data, id: string, resting = true) {
  const found = block(draft, id);
  if (found) found.resting = resting;
  if (resting) draft.slots = draft.slots.filter((slot) => !(slot.kind === "block" && slot.blockId === id && (slot.day === null || slot.day >= today())));
}

/** The first open time that fits. null when the day has no room, and then the time simply has no hour yet. */
export function freeTime(data: Data, day: Day, length: number, from = Math.max(9 * 60, data.settings.morningTime)): number | null {
  const now = day === today() ? Math.ceil(minuteNow() / 15) * 15 : 0;
  const tries = (begin: number, end: number) => {
    for (let start = begin; start < end && start + length <= CHOICES.dayEnds; start += 15) if (isFree(data, day, start, length)) return start;
    return null;
  };
  const begin = Math.max(from, now);
  return tries(begin, CHOICES.dayEnds) ?? tries(Math.max(data.settings.morningTime, now), begin);
}

/** Gives a Result Block Time. Leave start out to choose the hour later. */
export function giveTime(draft: Data, blockId: string, day: Day, length = 60, start: number | null = null): Slot {
  const slot: Slot = { id: newId(), kind: "block", blockId, title: "", day, start, length };
  draft.slots.push(slot);
  return slot;
}
/** Block Time moves, it doesn't vanish. day null puts it with the time that's waiting for a new day. */
export function moveSlot(draft: Data, id: string, change: { day?: Day | null; start?: number | null; length?: number }) {
  const slot = draft.slots.find((one) => one.id === id);
  if (!slot) return;
  Object.assign(slot, change);
  if (slot.day === null) slot.start = null;
}
/** Letting go of Block Time on purpose. Always pair it with an Undo message. */
export const dropSlot = (draft: Data, id: string) => void (draft.slots = draft.slots.filter((slot) => slot.id !== id));

/** 3 to Thrive. Returns false when the list is already full, so the screen can say so instead of pushing one out. */
export function setThrive(draft: Data, day: Day, blockId: string, on: boolean): boolean {
  const plan = weekIn(draft, day);
  plan.thrive = plan.thrive.filter((id) => id !== blockId);
  if (!on) return true;
  if (plan.thrive.length >= CHOICES.thriveMost) return false;
  plan.thrive.push(blockId);
  if (!plan.blockIds.includes(blockId)) plan.blockIds.push(blockId);
  return true;
}

/** What might get in the way of a Result that week, and the backup plan */
export function planAhead(draft: Data, week: Day, blockId: string, change: { challenge?: string; backup?: string }) {
  const list = weekIn(draft, week).ahead;
  const found = list.find((one) => one.blockId === blockId);
  if (found) Object.assign(found, change);
  else list.push({ blockId, challenge: "", backup: "", ...change });
}

export const addWin = (draft: Data, text: string, kind: Win["kind"] = "win", extra: Partial<Win> = {}) =>
  void draft.wins.unshift({ id: newId(), day: today(), kind, text, categoryId: "", blockId: null, ...extra });

/** Someone is back after a long time. Nothing is deleted. Everything unfinished is set aside, so they start clear. */
export function freshStart(draft: Data) {
  const now = today();
  for (const one of draft.blocks) if (!one.achievedOn) one.resting = true;
  for (const thought of draft.thoughts) thought.resting = true;
  draft.groups = [];
  draft.thoughts.forEach((thought) => (thought.groupId = null));
  const ids = new Set(draft.blocks.filter((one) => one.resting).map((one) => one.id));
  draft.slots = draft.slots.filter((slot) => !(slot.kind === "block" && ids.has(slot.blockId ?? "") && (slot.day === null || slot.day >= now)));
}
