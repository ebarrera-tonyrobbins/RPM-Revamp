import { groupToResult, makeResult, removeBlock, weekIn } from "@/lib/data/actions";
import { newId, newThought } from "@/lib/data/make";
import { findBlock, openBlocks, weekThoughts } from "@/lib/data/select";
import type { Block, Data, Day, Group, Thought } from "@/lib/data/types";
import { LOOSE } from "@/lib/grouping";
import type { Made } from "./make-groups";

/* What can happen to captured thoughts and their groups. Each one changes a draft, like in lib/data/actions. */

const MOST = 5;

/** The week's thoughts, by group. loose are the ones that aren't in a group. */
export function byGroup(data: Data, now: Day) {
  const all = weekThoughts(data, now);
  const known = new Set(data.groups.map((group) => group.id));
  return {
    all,
    loose: all.filter((thought) => !known.has(thought.groupId ?? "")),
    groups: data.groups.map((group) => ({ group, thoughts: all.filter((thought) => thought.groupId === group.id) })),
  };
}

/** Thoughts go somewhere else. A group that ends up empty goes away with them. */
export function takeOut(draft: Data, ids: string[], change: () => void) {
  const from = new Set(draft.thoughts.filter((thought) => ids.includes(thought.id)).map((thought) => thought.groupId));
  change();
  draft.groups = draft.groups.filter((group) => !from.has(group.id) || draft.thoughts.some((thought) => thought.groupId === group.id));
}

/** Out of the week's list, and out of its group */
export const change = (draft: Data, id: string, next: Partial<Thought>) =>
  takeOut(draft, [id], () => {
    const thought = draft.thoughts.find((one) => one.id === id);
    if (thought) Object.assign(thought, { groupId: null }, next);
  });
export const removeThought = (draft: Data, id: string) =>
  takeOut(draft, [id], () => void (draft.thoughts = draft.thoughts.filter((thought) => thought.id !== id)));

export function addGroup(draft: Data, name = "", categoryId = ""): string {
  const group: Group = { id: newId(), name, categoryId };
  const last = draft.groups.findIndex((one) => one.name === LOOSE);
  if (last < 0 || name === LOOSE) draft.groups.push(group);
  else draft.groups.splice(last, 0, group);
  return group.id;
}

/** Puts thoughts in their groups. Groups that are already there are used again, so nothing someone changed is lost. */
export function settleInto(draft: Data, made: Made[]) {
  for (const { name, ids, categoryId } of made) {
    const same = (wanted: string) => draft.groups.find((group) => group.name === wanted)?.id;
    const id = same(name) ?? (draft.groups.length < MOST ? addGroup(draft, name, categoryId) : (same(LOOSE) ?? addGroup(draft, LOOSE)));
    draft.thoughts.forEach((thought) => ids.includes(thought.id) && (thought.groupId = id));
  }
}

export function merge(draft: Data, from: string, into: string) {
  draft.thoughts.forEach((thought) => thought.groupId === from && (thought.groupId = into));
  draft.groups = draft.groups.filter((group) => group.id !== from);
}
/** The group goes, its thoughts stay. Without an id, all groups. */
export function ungroup(draft: Data, id?: string) {
  const gone = new Set(draft.groups.filter((group) => !id || group.id === id).map((group) => group.id));
  draft.thoughts.forEach((thought) => gone.has(thought.groupId ?? "") && (thought.groupId = null));
  draft.groups = draft.groups.filter((group) => !gone.has(group.id));
}

/** What a new Result was before, so it can go back to that */
export type Before = { group: Group | null; at: number; thoughts: Thought[] };

/** A group, or a single thought, starts becoming a Result. It isn't in the week yet: first it needs its why. */
export function startResult(draft: Data, from: { groupId: string } | { thoughtId: string }): { id: string; before: Before } {
  if ("groupId" in from) {
    const at = draft.groups.findIndex((group) => group.id === from.groupId);
    const before: Before = { group: { ...draft.groups[at] }, at, thoughts: draft.thoughts.filter((thought) => thought.groupId === from.groupId) };
    return { id: groupToResult(draft, from.groupId), before };
  }
  const thoughts = draft.thoughts.filter((thought) => thought.id === from.thoughtId);
  const at = draft.groups.findIndex((group) => group.id === thoughts[0]?.groupId);
  const group = at < 0 ? null : { ...draft.groups[at] };
  let id = "";
  takeOut(draft, [from.thoughtId], () => void (id = makeResult(draft, [from.thoughtId], { categoryId: group?.categoryId ?? "" })));
  return { id, before: { group, at, thoughts } };
}

/** Not a Result after all. Its actions are thoughts again, in the group they came from. */
export function backToThoughts(draft: Data, blockId: string, before?: Before) {
  const block = findBlock(draft, blockId);
  if (!block) return;
  const group = before?.group;
  if (group && !draft.groups.some((one) => one.id === group.id)) draft.groups.splice(before.at, 0, group);
  const back = block.actions.map((action) => before?.thoughts.find((thought) => thought.text === action.text) ?? newThought(action.text, { groupId: group?.id ?? null }));
  draft.thoughts.unshift(...back);
  removeBlock(draft, blockId);
}

export function joinWeek(draft: Data, week: Day, blockId: string) {
  const plan = weekIn(draft, week);
  if (!plan.blockIds.includes(blockId)) plan.blockIds.push(blockId);
}
export const hasBoth = (block: Block) => Boolean(block.result.trim() && block.purpose.trim());

/** Results someone started from a thought and left before saying why. They wait here, in no week yet. */
export function unfinished(data: Data) {
  const planned = new Set(Object.values(data.weeks).flatMap((plan) => plan.blockIds));
  const timed = new Set(data.slots.map((slot) => slot.blockId));
  return openBlocks(data).filter((block) => !hasBoth(block) && !block.projectId && !planned.has(block.id) && !timed.has(block.id));
}
