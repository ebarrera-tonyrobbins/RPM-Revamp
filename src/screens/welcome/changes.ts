import { newCategory } from "@/lib/data/make";
import { addCommon, capture, dayIn, setThrive } from "@/lib/data/actions";
import { findBlock, slotsOn } from "@/lib/data/select";
import type { Category, Data, Day, Thought } from "@/lib/data/types";
import { addDays, minuteNow, today } from "@/lib/dates";
import { areaOf, LIFE_AREAS, LOOSE } from "@/lib/grouping";
import { pieces } from "../capture/draft";
import { joinDay } from "../today/day";
import { likeCategory, makeGroups, type Made } from "../week/gather/make-groups";

/** The part of life it's about. Another choice later keeps what they already wrote there. */
export function pickPart(draft: Data, name: string, part?: Pick<Category, "area" | "color">) {
  const look = { name, area: part?.area ?? "Personal", color: part?.color ?? "violet" };
  if (draft.categories[0]) Object.assign(draft.categories[0], look);
  else draft.categories.push(newCategory(look));
}

/** What they wrote becomes separate thoughts */
export function split(draft: Data, thoughts = pieces(draft.words)) {
  capture(draft, thoughts);
  draft.words = "";
}
/** Out, at any moment. What they wrote goes where the app keeps such things. */
export function leave(draft: Data) {
  split(draft);
  draft.welcomed = true;
  if (draft.categories[0]?.vision.trim() || draft.thoughts.length || draft.blocks.length) draft.seen.push(LEFT);
}
/** In data.seen while a first visit waits to be picked up again */
export const LEFT = "left-early";
export function pickUp(draft: Data) {
  draft.welcomed = false;
  draft.seen = draft.seen.filter((one) => one !== LEFT);
}

/** The same groups as everywhere. When nothing clearly belongs together, what sounds like the part of life they picked starts one. */
export const makeFirstGroups = (category: Category) => async (data: Data, thoughts: Thought[], signal?: AbortSignal): Promise<Made[]> => {
  const made = await makeGroups(data, thoughts, signal);
  const first = (group: Made) => Number(group.categoryId === category.id);
  if (made.some((group) => group.name !== LOOSE)) return [...made].sort((a, b) => Number(a.name === LOOSE) - Number(b.name === LOOSE) || first(b) - first(a));
  const near = thoughts.filter((thought) => likeCategory(data, areaOf(thought.text)?.name ?? "") === category.id);
  const ids = (near.length ? near : thoughts).map((thought) => thought.id);
  const rest = thoughts.filter((thought) => !ids.includes(thought.id)).map((thought) => thought.id);
  return [{ name: category.name, ids, categoryId: category.id }, ...(rest.length ? [{ name: LOOSE, ids: rest, categoryId: "" }] : [])];
};

/** A Result always belongs to a part of life. A group about one they don't have yet brings it along. */
export function giveCategory(draft: Data, groupId: string) {
  const group = draft.groups.find((one) => one.id === groupId);
  if (!group || group.categoryId) return;
  const area = group.area || group.name;
  if (LIFE_AREAS.some((one) => one.name === area)) group.categoryId = addCommon(draft, area);
}

export type When = { day: Day; start: number | null };
const HOUR = 60;
const half = (minute: number) => Math.ceil(minute / 30) * 30;

/** Times worth offering for the first plan. The first is the one we'd choose: never in the next hour, never before their morning, and tomorrow when the evening is near. */
export function firstTimes(data: Data, minute = minuteNow()): When[] {
  const now = today();
  const { morningTime, eveningTime } = data.settings;
  const soon = Math.max(half(minute + HOUR), morningTime + 2 * HOUR);
  const left = [soon, soon + 2 * HOUR, soon + 4 * HOUR].filter((start) => start + HOUR <= eveningTime + 30);
  const tomorrow = addDays(now, 1);
  return [...left.map((start) => ({ day: now, start })), { day: tomorrow, start: 9 * HOUR }, { day: tomorrow, start: 18 * HOUR }, { day: left.length ? now : tomorrow, start: null }];
}

/** The first Result gets the day and the hour they said yes to, and the app opens */
export function begin(draft: Data, blockId: string, { day, start }: When) {
  joinDay(draft, blockId, day);
  const slot = slotsOn(draft, day).find((one) => one.blockId === blockId);
  if (slot) slot.start = start;
  delete findBlock(draft, blockId)?.before;
  dayIn(draft, day).plannedOn = today();
  setThrive(draft, day, blockId, true);
  draft.welcomed = true;
  draft.seen.push("first-plan");
}
