import { addDays, mondayOf, weekOf } from "../dates";
import { LIFE_COLORS, type Action, type Block, type Data, type Day, type Handoff, type Project, type Slot } from "./types";
import { newDay, newWeek } from "./make";

/* Questions screens ask about the data. They only read. */

/** Nothing left to do with this action: finished, handed off, moved on, or not needed after all */
export const settled = (action: Action) => action.status !== "open" && action.status !== "progress";
export const minutesOf = (actions: Action[]) => actions.reduce((sum, action) => sum + action.minutes, 0);
export const mustsOf = (block: Block) => block.actions.filter((action) => action.must);

export const findBlock = (data: Data, id: string | null) => data.blocks.find((block) => block.id === id);
export const findCategory = (data: Data, id: string | null | undefined) => data.categories.find((category) => category.id === id);
export const findPerson = (data: Data, id: string | null) => data.people.find((person) => person.id === id);
export const nameOfBlock = (block?: Block) => block?.result.trim() || "A Result without a name yet";

/** In play: not reached and not set aside */
export const openBlocks = (data: Data) => data.blocks.filter((block) => !block.achievedOn && !block.resting);
export const categoriesOf = (data: Data) => data.categories.filter((category) => !category.archived);

/** The class that gives something its part of life's color. Anything without a category is dusk. */
export const colorOf = (data: Data, categoryId?: string | null) => `life-${findCategory(data, categoryId ?? null)?.color ?? "dusk"}`;
/** The color used least so far, for a new category */
export const nextColor = (data: Data) => {
  const used = (color: string) => categoriesOf(data).filter((category) => category.color === color).length;
  return [...LIFE_COLORS].sort((a, b) => used(a) - used(b))[0];
};

/** How close a Result is, from 0 to 1. Only for the light behind it, never shown as a score. */
export const closeness = (block: Block) =>
  block.achievedOn ? 1 : block.actions.length ? (block.actions.filter(settled).length / block.actions.length) * 0.85 : 0;

const byTime = (a: Slot, b: Slot) => (a.start ?? -1) - (b.start ?? -1);
export const slotsOn = (data: Data, day: Day) => data.slots.filter((slot) => slot.day === day).sort(byTime);
export const slotsOf = (data: Data, blockId: string) =>
  data.slots.filter((slot) => slot.kind === "block" && slot.blockId === blockId).sort((a, b) => (a.day ?? "9").localeCompare(b.day ?? "9") || byTime(a, b));
/** Block Time that lost its day and waits for a new one */
export const waitingSlots = (data: Data) => data.slots.filter((slot) => slot.kind === "block" && slot.day === null);
/** Block Time from days gone by, for Results that weren't reached. It counts as used. Only the look back asks whether it happened. */
export const leftBehind = (data: Data, day: Day) => {
  const open = new Set(openBlocks(data).map((block) => block.id));
  return data.slots.filter((slot) => slot.kind === "block" && slot.day !== null && slot.day < day && open.has(slot.blockId ?? ""));
};
export const blockMinutesOn = (data: Data, day: Day) =>
  data.slots.filter((slot) => slot.kind === "block" && slot.day === day).reduce((sum, slot) => sum + slot.length, 0);

export const dayPlan = (data: Data, day: Day) => data.days[day] ?? newDay();
export const weekPlan = (data: Data, day: Day) => data.weeks[mondayOf(day)] ?? newWeek();

/** The day's Results, in the order their time comes, then the ones without an hour */
export function blocksOn(data: Data, day: Day): Block[] {
  const timed = slotsOn(data, day).filter((slot) => slot.kind === "block" && slot.start !== null);
  const loose = slotsOn(data, day).filter((slot) => slot.kind === "block" && slot.start === null);
  const ids = new Set([...timed, ...loose].map((slot) => slot.blockId).concat(dayPlan(data, day).blockIds));
  return [...ids].flatMap((id) => data.blocks.find((block) => block.id === id && !block.resting) ?? []);
}

/** The week's Results: the top ones first, then the rest of the plan, then anything with time this week */
export function blocksInWeek(data: Data, day: Day): Block[] {
  const days = new Set(weekOf(day));
  const plan = weekPlan(data, day);
  const ids = new Set([
    ...plan.thrive,
    ...plan.blockIds,
    ...data.slots.filter((slot) => slot.kind === "block" && slot.day && days.has(slot.day)).map((slot) => slot.blockId),
  ]);
  return [...ids].flatMap((id) => data.blocks.find((block) => block.id === id && !block.resting) ?? []);
}

/** Thoughts waiting for the week. Ones put on a day that has gone by come back here. */
export const weekThoughts = (data: Data, today: Day) => data.thoughts.filter((thought) => !thought.resting && (thought.day === null || thought.day < today));
export const dayThoughts = (data: Data, day: Day) => data.thoughts.filter((thought) => !thought.resting && thought.day === day);

export const projectBlocks = (data: Data, project: Project) => data.blocks.filter((block) => block.projectId === project.id);

/** Is a time free for this long? */
export const isFree = (data: Data, day: Day, start: number, length: number, except?: string) =>
  slotsOn(data, day).every((slot) => slot.id === except || slot.start === null || start + length <= slot.start || start >= slot.start + slot.length);

/** A project that was set aside. Working on one of its Results again is enough to bring it back. */
export const isAside = (data: Data, project: Project) => Boolean(project.resting) && !projectBlocks(data, project).some((block) => !block.achievedOn && !block.resting);

/** Someone who has a whole Result right now, or was asked to take it */
export const handedOver = (data: Data, blockId: string) => data.handoffs.find((one) => one.blockId === blockId && one.actionId === null && one.status !== "done");
/** "With Ana", or "Asking Ana" until she said yes */
export const withWhom = (data: Data, handoff: Handoff | undefined) => (handoff ? `${handoff.status === "asked" ? "Asking" : "With"} ${findPerson(data, handoff.personId)?.name.trim() || "someone"}` : "");

/** Check-ins that are due, today or before, for what's still in play */
export const checkInsDue = (data: Data, day: Day) =>
  data.handoffs
    .filter((handoff) => {
      const block = findBlock(data, handoff.blockId);
      return handoff.status !== "done" && block && !block.achievedOn && !block.resting;
    })
    .flatMap((handoff) => handoff.checkIns.filter((check) => !check.done && check.day <= day).map((check) => ({ handoff, check })));

/** The first moment this week's planning day comes around again */
export const nextPlanningDay = (data: Data, from: Day) => {
  for (let i = 0; i < 7; i++) {
    const day = addDays(from, i);
    if (new Date(`${day}T12:00`).getDay() === data.settings.planningDay) return day;
  }
  return from;
};
