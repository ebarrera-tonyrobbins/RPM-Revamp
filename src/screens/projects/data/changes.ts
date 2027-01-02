import { removeBlock } from "@/lib/data/actions";
import { newAction, newBlock, newProject, newThought } from "@/lib/data/make";
import { projectBlocks } from "@/lib/data/select";
import type { Action, Block, Data, Project, SavedPlan } from "@/lib/data/types";
import { today } from "@/lib/dates";
import { ideasId, partsOf, planId } from "./read";

/* What can happen to a project. Each one changes a draft, like in lib/data/actions. */

const find = (draft: Data, id: string) => draft.projects.find((one) => one.id === id)!;
const blockOf = (draft: Data, id: string) => draft.blocks.find((one) => one.id === id);

export function startProject(draft: Data, extra: Partial<Project>): string {
  const made = newProject(extra);
  draft.projects.unshift(made);
  return made.id;
}
/** Another part of life. The Results that followed the project keep following it. */
export function changeCategory(draft: Data, id: string, categoryId: string) {
  const project = find(draft, id);
  for (const block of projectBlocks(draft, project)) if (block.categoryId === project.categoryId) block.categoryId = categoryId;
  project.categoryId = categoryId;
}

/* ---- Thoughts inside a project ---- */

/** The block that keeps thoughts without a place. It's set aside, so it stays out of every plan. */
function keeper(draft: Data, projectId: string): Block {
  const there = blockOf(draft, ideasId(projectId));
  if (there) return Object.assign(there, { resting: true });
  // This Week lists what's set aside, so it says what it is
  const made = newBlock({ id: ideasId(projectId), projectId, categoryId: find(draft, projectId).categoryId, result: "Thoughts for a project", purpose: "They wait there until they become Results.", resting: true });
  draft.blocks.push(made);
  return made;
}
export const addIdeas = (draft: Data, projectId: string, texts: string[]) => void keeper(draft, projectId).actions.unshift(...texts.map((text) => newAction(text)));

function newGroup(draft: Data, projectId: string, actions: Action[]): string {
  const made = newBlock({ projectId, categoryId: find(draft, projectId).categoryId, resting: true, actions });
  draft.blocks.push(made);
  return made.id;
}
export const addGroup = (draft: Data, projectId: string) => newGroup(draft, projectId, []);

/** Takes thoughts from where they are. A group that ends up empty goes away with them. */
export function takeIdeas(draft: Data, projectId: string, ids: string[]): Action[] {
  const taken: Action[] = [];
  const { groups } = partsOf(draft, find(draft, projectId));
  for (const block of [keeper(draft, projectId), ...groups]) {
    const mine = block.actions.filter((action) => ids.includes(action.id));
    if (!mine.length && block.id !== ideasId(projectId)) continue;
    taken.push(...mine);
    block.actions = block.actions.filter((action) => !ids.includes(action.id));
    if (!block.actions.length && (block.id === ideasId(projectId) || !block.purpose.trim())) removeBlock(draft, block.id);
  }
  return taken;
}
/** to: a group or a Result of this project, "new" for a new group, "loose" for no group */
export function moveIdeas(draft: Data, projectId: string, ids: string[], to: string) {
  const taken = takeIdeas(draft, projectId, ids);
  if (to === "new") newGroup(draft, projectId, taken);
  else if (to === "loose") keeper(draft, projectId).actions.push(...taken);
  else blockOf(draft, to)?.actions.push(...taken);
}
export function settleIdeas(draft: Data, projectId: string, groups: string[][]) {
  for (const ids of groups) newGroup(draft, projectId, takeIdeas(draft, projectId, ids));
}
/** The group goes, its thoughts stay. Without an id, all groups. */
export function ungroup(draft: Data, projectId: string, id?: string) {
  for (const group of partsOf(draft, find(draft, projectId)).groups) {
    if (id && group.id !== id) continue;
    if (group.actions.length) keeper(draft, projectId).actions.push(...group.actions);
    removeBlock(draft, group.id);
  }
}
export function joinGroups(draft: Data, from: string, into: string) {
  blockOf(draft, into)?.actions.push(...(blockOf(draft, from)?.actions ?? []));
  removeBlock(draft, from);
}
/** A group says what it's after, and from then on it's a Result */
export function nameGroup(draft: Data, id: string, result: string) {
  const block = blockOf(draft, id);
  if (block) Object.assign(block, { result, resting: !result.trim() });
}
/** A thought that was a Result all along */
export function ideaToResult(draft: Data, projectId: string, id: string): string {
  const [idea] = takeIdeas(draft, projectId, [id]);
  return addResult(draft, projectId, idea.text);
}
export const ideasToWeek = (draft: Data, projectId: string, ids: string[]) => void draft.thoughts.unshift(...takeIdeas(draft, projectId, ids).map((idea) => newThought(idea.text)));

/* ---- Its Results ---- */

export function addResult(draft: Data, projectId: string, result: string): string {
  const made = newBlock({ projectId, categoryId: find(draft, projectId).categoryId, result });
  draft.blocks.push(made);
  return made.id;
}
/** A Result that was already there becomes part of the project, after the others */
export function joinProject(draft: Data, projectId: string, blockId: string) {
  const block = blockOf(draft, blockId);
  if (!block) return;
  Object.assign(block, { projectId, must: false });
  draft.blocks = [...draft.blocks.filter((one) => one !== block), block];
}
export const leaveProject = (draft: Data, blockId: string) => void Object.assign(blockOf(draft, blockId) ?? {}, { projectId: null, must: false });

/** Puts a Result where another one is. Everything that isn't in this list keeps its place. */
export function placeAt(draft: Data, list: string[], id: string, at: number) {
  const order = list.filter((one) => one !== id).toSpliced(at, 0, id);
  const moved = order.map((one) => blockOf(draft, one)!);
  const places = draft.blocks.flatMap((block, i) => (list.includes(block.id) ? [i] : []));
  places.forEach((place, i) => (draft.blocks[place] = moved[i]));
}

/* ---- Reached, and after ---- */

const winId = (projectId: string) => `project-${projectId}`;

/** Got the big Result. What's left over is fine: it was never a list to finish. */
export function reach(draft: Data, id: string) {
  const project = find(draft, id);
  if (project.achievedOn) return;
  project.achievedOn = today();
  draft.wins.unshift({ id: winId(id), day: today(), kind: "win", text: project.result, categoryId: project.categoryId, blockId: null });
}
export function reopenProject(draft: Data, id: string) {
  find(draft, id).achievedOn = null;
  draft.wins = draft.wins.filter((win) => win.id !== winId(id));
}

/** Its Results stay as Results of their own, and its thoughts go to the week, unless everything goes */
export function removeProject(draft: Data, id: string, everything = false) {
  const { ideas, groups, results } = partsOf(draft, find(draft, id));
  if (everything) results.forEach((block) => removeBlock(draft, block.id));
  else {
    results.forEach((block) => leaveProject(draft, block.id));
    draft.thoughts.unshift(...[...ideas, ...groups.flatMap((group) => group.actions)].map((idea) => newThought(idea.text)));
  }
  [ideasId(id), ...groups.map((group) => group.id)].forEach((one) => removeBlock(draft, one));
  draft.projects = draft.projects.filter((one) => one.id !== id);
}

/* ---- Plans that worked ---- */

/** What a project would be as a plan: its Results with their whys, musts and actions. Dates and marks stay behind. */
export function planOf(data: Data, project: Project): SavedPlan {
  return {
    id: planId(project.id),
    name: project.result,
    purpose: project.purpose,
    categoryId: project.categoryId,
    results: partsOf(data, project).results.map(({ result, purpose, must, actions }) => ({
      result,
      purpose,
      must,
      // Not needed last time, so not in the plan
      actions: actions.filter((action) => action.status !== "notNeeded" && action.text.trim()).map((action) => ({ text: action.text, must: action.must, minutes: action.minutes })),
    })),
    createdOn: today(),
  };
}
export function keepPlan(draft: Data, projectId: string) {
  const plan = planOf(draft, find(draft, projectId));
  const at = draft.plans.findIndex((one) => one.id === plan.id);
  if (at < 0) draft.plans.unshift(plan);
  else draft.plans[at] = { ...plan, name: draft.plans[at].name };
}
export function startFromPlan(draft: Data, plan: SavedPlan): string {
  const id = startProject(draft, { result: plan.name, purpose: plan.purpose, categoryId: plan.categoryId });
  for (const one of plan.results) draft.blocks.push(newBlock({ ...one, projectId: id, categoryId: plan.categoryId, actions: one.actions.map(({ text, ...rest }) => newAction(text, rest)) }));
  return id;
}

/* ---- Arriving on a new project's page ---- the cursor goes where the next words are wanted */
type Arrival = { id: string; field: "why" | "result" };
let arrival: Arrival | null = null;
export const arriveAt = (id: string, field: Arrival["field"]) => void (arrival = { id, field });
export const arrivalOf = (id: string) => (arrival?.id === id ? arrival.field : null);
export const arrived = () => void (arrival = null);
