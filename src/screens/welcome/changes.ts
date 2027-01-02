import { capture, dayIn, setThrive } from "@/lib/data/actions";
import { newCategory } from "@/lib/data/make";
import { nextColor, slotsOn } from "@/lib/data/select";
import type { Category, Data, Day, Thought } from "@/lib/data/types";
import { addDays, minuteNow, today } from "@/lib/dates";
import { areaOf, LIFE_AREAS, LOOSE } from "@/lib/grouping";
import { pieces } from "../capture/draft";
import { findHour, joinDay } from "../today/day";
import { likeCategory, makeGroups, type Made } from "../week/gather/make-groups";

/** What they wrote becomes separate thoughts */
export function split(draft: Data) {
  capture(draft, pieces(draft.words));
  draft.words = "";
}
/** Out, at any moment. What they wrote goes where the app keeps such things. */
export function leave(draft: Data) {
  split(draft);
  draft.welcomed = true;
}

/** The same groups as everywhere. When nothing clearly belongs together, what sounds like the part of life they picked starts one. */
export const makeFirstGroups = (category: Category) => async (data: Data, thoughts: Thought[]): Promise<Made[]> => {
  const made = await makeGroups(data, thoughts);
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
  const area = LIFE_AREAS.find((one) => one.name === group.name);
  if (!area) return;
  const taken = draft.categories.some((one) => one.color === area.color);
  const made = newCategory({ name: area.name, area: area.area, color: taken ? nextColor(draft) : area.color });
  draft.categories.push(made);
  group.categoryId = made.id;
}

/** When there's hardly any evening left, the first plan is for tomorrow */
export const firstDay = (data: Data): Day => (minuteNow() > data.settings.eveningTime - 30 ? addDays(today(), 1) : today());

/** The first Result gets its day and its hour, and the app opens */
export function begin(draft: Data, blockId: string, day: Day) {
  joinDay(draft, blockId, day);
  const slot = slotsOn(draft, day).find((one) => one.blockId === blockId);
  if (slot) findHour(draft, slot.id, day, day === today() ? minuteNow() : undefined);
  dayIn(draft, day).plannedOn = today();
  setThrive(draft, day, blockId, true);
  draft.welcomed = true;
  draft.seen.push("first-plan");
}
