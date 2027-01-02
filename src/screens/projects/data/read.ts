import { closeness, projectBlocks } from "@/lib/data/select";
import type { Action, Block, Data, Day, Project, Slot } from "@/lib/data/types";
import { format, minuteNow } from "@/lib/dates";

/*
 * Questions about a project. It keeps three kinds of things, all as blocks with its projectId, so nothing else has to change:
 *   ideas    what came out of their head and has no place yet. They sit in one quiet block, set aside from every plan.
 *   groups   ideas that belong together and don't say what's wanted yet: a block without a Result.
 *   Results  everything that has its words.
 */
export const ideasId = (projectId: string) => `${projectId}-ideas`;
export const planId = (projectId: string) => `plan-${projectId}`;
export const nameOfProject = (project: Project) => project.result.trim() || "A project without a name";
export const openProjects = (data: Data) => data.projects.filter((project) => !project.achievedOn);

/** shaping is the group someone is writing in right now. It stays a group until they're done. */
export function partsOf(data: Data, project: Project, shaping: string | null = null) {
  const all = projectBlocks(data, project).filter((block) => block.id !== ideasId(project.id));
  const isGroup = (block: Block) => !block.achievedOn && (block.id === shaping || !block.result.trim());
  const results = all.filter((block) => !isGroup(block));
  return {
    ideas: data.blocks.find((block) => block.id === ideasId(project.id))?.actions ?? [],
    groups: all.filter(isGroup),
    results,
    open: results.filter((block) => !block.achievedOn && !block.resting),
    aside: results.filter((block) => !block.achievedOn && block.resting),
    reached: results.filter((block) => block.achievedOn),
  };
}

/** How open its light is. Never shown as a score. */
export function lightOf(data: Data, project: Project) {
  const { results } = partsOf(data, project);
  if (project.achievedOn) return 1;
  return results.length ? 0.2 + (results.reduce((sum, block) => sum + closeness(block), 0) / results.length) * 0.8 : 0.2;
}

/** A group is called by its first thought, until someone says what they want from it */
export const nameOfGroup = (block: Block) => {
  const [first, ...rest] = block.actions;
  return block.result.trim() || (first ? `${first.text}${rest.length ? ` and ${rest.length} more` : ""}` : "An empty group");
};

/** The next time it moves: Block Time or an appointment that's still ahead. Otherwise time that waits for a new day. */
export function timeOf(data: Data, blockId: string, now: Day): Slot | null {
  const mine = data.slots.filter((slot) => slot.blockId === blockId);
  const ahead = mine
    .filter((slot) => slot.day !== null && (slot.day > now || (slot.day === now && (slot.start === null || slot.start + slot.length > minuteNow()))))
    .sort((a, b) => a.day!.localeCompare(b.day!) || (a.start ?? 1440) - (b.start ?? 1440));
  return ahead[0] ?? mine.find((slot) => slot.kind === "block" && slot.day === null) ?? null;
}
export const handoffOf = (data: Data, blockId: string) => data.handoffs.find((one) => one.blockId === blockId && one.actionId === null);
const isOpen = (action: Action) => action.status === "open" || action.status === "progress";
export const nextAction = (block: Block) => block.actions.find((action) => action.must && isOpen(action)) ?? block.actions.find(isOpen);

/** "By March 16", with the year when it's another one. Gone by is only information. */
export const byWords = (day: Day, now: Day) =>
  `${day < now ? "Was for" : "By"} ${format(day, { month: "long", day: "numeric", year: day.slice(0, 4) === now.slice(0, 4) ? undefined : "numeric" })}`;

/** The one thing that would move a project now, in the order the course starts one */
export type Step =
  | { kind: "why" | "empty" | "gather" | "name" | "star" }
  | { kind: "aside"; block: Block }
  /** It needs time, or a new day for time it already had */
  | { kind: "time"; block: Block; waiting: Slot | null }
  | { kind: "result"; block: Block; slot: Slot | null }
  /** all: nothing is open anymore. Otherwise every must is reached. */
  | { kind: "reach"; all: boolean };

/** From how many thoughts on it helps to gather them, and from how many Results on it helps to star some */
export const ENOUGH = 3;
export const skipKey = (kind: "star" | "musts", projectId: string) => `${kind}-${projectId}`;

export function nextStep(data: Data, project: Project, now: Day, shaping: string | null = null): Step {
  const { ideas, groups, results, open, aside, reached } = partsOf(data, project, shaping);
  if (!project.purpose.trim()) return { kind: "why" };
  if (groups.length) return { kind: "name" };
  if (!results.length) return { kind: ideas.length >= ENOUGH ? "gather" : "empty" };
  if (!open.length) return reached.length ? { kind: "reach", all: true } : { kind: "aside", block: aside[0] };

  const musts = results.filter((block) => block.must && !block.resting);
  const skipped = (kind: "star" | "musts") => data.seen.includes(skipKey(kind, project.id));
  if (musts.length && musts.every((block) => block.achievedOn) && !skipped("musts")) return { kind: "reach", all: false };
  if (!musts.length && open.length >= ENOUGH && !skipped("star")) return { kind: "star" };

  const timed = open.map((block) => ({ block, slot: timeOf(data, block.id, now) }));
  // Someone else has the ones that were handed off
  const needs = timed.filter(({ block, slot }) => !slot?.day && !handoffOf(data, block.id));
  const ahead = timed.filter(({ slot }) => slot?.day).sort((a, b) => a.slot!.day!.localeCompare(b.slot!.day!) || (a.slot!.start ?? 1440) - (b.slot!.start ?? 1440));
  const must = needs.find(({ block }) => block.must);
  const pick = must ?? (ahead.length ? null : needs[0]);
  if (pick) return { kind: "time", block: pick.block, waiting: pick.slot };
  return { kind: "result", ...(ahead[0] ?? timed[0]) };
}
