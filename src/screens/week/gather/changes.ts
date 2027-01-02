import { groupToResult, makeResult, removeBlock, weekIn } from "@/lib/data/actions";
import { newId, newThought } from "@/lib/data/make";
import { findBlock, openBlocks, weekThoughts } from "@/lib/data/select";
import type { Before, Block, Data, Day, Group, Thought, Written } from "@/lib/data/types";
import { LOOSE } from "@/lib/grouping";
import type { Made } from "./make-groups";

/* What can happen to captured thoughts and their groups. Each one changes a draft, like in lib/data/actions. */

const MOST = 8;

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

/** One thought that was really two */
export function splitThought(draft: Data, id: string, before: string, after: string) {
  const at = draft.thoughts.findIndex((thought) => thought.id === id);
  if (at < 0) return;
  draft.thoughts[at].text = before;
  draft.thoughts.splice(at + 1, 0, { ...draft.thoughts[at], id: newId(), text: after, written: undefined });
}

export function addGroup(draft: Data, name = "", categoryId = "", extra: Pick<Group, "ai" | "area"> = {}): string {
  const group: Group = { id: newId(), name, categoryId, ...extra };
  const last = draft.groups.findIndex((one) => one.name === LOOSE);
  if (last < 0 || name === LOOSE) draft.groups.push(group);
  else draft.groups.splice(last, 0, group);
  return group.id;
}

/** Puts thoughts in their groups. Groups that are already there are used again, so nothing someone changed is lost. */
export function settleInto(draft: Data, made: Made[]) {
  for (const { name, ids, categoryId, ai, area } of made) {
    const same = (wanted: string) => draft.groups.find((group) => group.name === wanted)?.id;
    const id = same(name) ?? (draft.groups.length < MOST ? addGroup(draft, name, categoryId, { ...(ai && { ai }), ...(area && { area }) }) : (same(LOOSE) ?? addGroup(draft, LOOSE)));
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

/** A group, or a single thought, starts becoming a Result. It isn't in the week yet: first it needs its why. */
export function startResult(draft: Data, from: { groupId: string } | { thoughtId: string }): string {
  const whole = "groupId" in from;
  const thoughts = draft.thoughts.filter((thought) => (whole ? thought.groupId === from.groupId : thought.id === from.thoughtId));
  const groupId = whole ? from.groupId : thoughts[0]?.groupId;
  const at = draft.groups.findIndex((group) => group.id === groupId);
  const before: Before = structuredClone({ group: draft.groups[at] ?? null, whole, at, thoughts });
  let id = "";
  if (whole) id = groupToResult(draft, from.groupId);
  else takeOut(draft, [from.thoughtId], () => void (id = makeResult(draft, [from.thoughtId], { categoryId: before.group?.categoryId ?? "" })));
  const block = findBlock(draft, id)!;
  block.before = before;
  const written = whole ? before.group?.written : thoughts[0]?.written;
  if (written) resume(block, written);
  return id;
}

/** They were here before. Their words come back, and every action that's still there keeps its star and its minutes. */
function resume(block: Block, written: Written) {
  const { actions, ...words } = written;
  Object.assign(block, words);
  block.actions = block.actions.map((action) => actions.find((one) => one.text === action.text) ?? action);
}

/** Not this one, or not now. Its actions are thoughts again, where they came from, and what was written for it waits there too. */
export function backToThoughts(draft: Data, blockId: string) {
  const block = findBlock(draft, blockId);
  if (!block) return;
  const before = block.before;
  const { categoryId, result, purpose, role, actions } = block;
  const written: Written | undefined = result.trim() || purpose.trim() || actions.some((one) => one.must) ? structuredClone({ categoryId, result, purpose, role, actions }) : undefined;
  let group = before?.group ?? null;
  if (group && !draft.groups.some((one) => one.id === group!.id)) draft.groups.splice(before!.at, 0, (group = structuredClone(group)));
  const back = actions.map((action) => before?.thoughts.find((thought) => thought.text === action.text) ?? newThought(action.text, { groupId: group?.id ?? null })).map((thought) => structuredClone(thought));
  if (before?.whole) draft.groups.forEach((one) => one.id === group?.id && (one.written = written));
  else if (back.length) back[0].written = written;
  draft.thoughts.unshift(...back);
  removeBlock(draft, blockId);
}

export function joinWeek(draft: Data, week: Day, blockId: string) {
  const plan = weekIn(draft, week);
  if (!plan.blockIds.includes(blockId)) plan.blockIds.push(blockId);
  delete findBlock(draft, blockId)?.before;
}
export const hasBoth = (block: Block) => Boolean(block.result.trim() && block.purpose.trim());

/** Results someone started from a thought and left before saying why. They wait here, in no week yet. */
export function unfinished(data: Data) {
  const planned = new Set(Object.values(data.weeks).flatMap((plan) => plan.blockIds));
  const timed = new Set(data.slots.map((slot) => slot.blockId));
  return openBlocks(data).filter((block) => !hasBoth(block) && !block.projectId && !planned.has(block.id) && !timed.has(block.id));
}
