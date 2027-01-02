import { removeBlock, rest } from "@/lib/data/actions";
import { categoriesOf, findCategory, projectBlocks } from "@/lib/data/select";
import type { Block, Category, Data, Project } from "@/lib/data/types";
import { openIn } from "./parts";

/* Putting a part of life away, putting two together, and deleting one. Each one changes a draft, like in lib/data/actions. */

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/* ---- Away, and back ---- */

/** Says that something was set aside together with its part of life, so it can come back with it. Kept with what was seen, because projects have no place for it yet. */
const withKey = (categoryId: string, id: string) => `with-${categoryId}-${id}`;
const wentWith = (data: Data, categoryId: string, id: string) => data.seen.includes(withKey(categoryId, id));

/** A project that was set aside with its part of life. Working on it again is enough to bring it back. */
export const isAside = (data: Data, project: Project) => wentWith(data, project.categoryId, project.id) && !projectBlocks(data, project).some((block) => !block.achievedOn && !block.resting);

/** What would keep running if the part of life were put away */
export const runningIn = (data: Data, categoryId: string): { results: Block[]; projects: Project[] } => ({
  results: openIn(data, categoryId),
  projects: data.projects.filter((project) => project.categoryId === categoryId && !project.achievedOn && !isAside(data, project)),
});

export function putAway(draft: Data, id: string, everything: boolean) {
  const found = findCategory(draft, id);
  if (!found) return;
  const { results, projects } = runningIn(draft, id);
  found.archived = true;
  if (!everything) return;
  draft.seen.push(...[...results, ...projects].map((one) => withKey(id, one.id)));
  results.forEach((block) => rest(draft, block.id));
}

/** What was set aside with it comes back too. Anything set aside on its own stays there. */
export function bringBack(draft: Data, id: string) {
  const found = findCategory(draft, id);
  if (!found) return;
  found.archived = false;
  for (const block of draft.blocks) if (block.resting && wentWith(draft, id, block.id)) block.resting = false;
  draft.seen = draft.seen.filter((key) => !key.startsWith(withKey(id, "")));
}
export const bringProjectBack = (draft: Data, project: Project) => {
  for (const block of projectBlocks(draft, project)) if (wentWith(draft, project.categoryId, block.id)) block.resting = false;
  draft.seen = draft.seen.filter((key) => key !== withKey(project.categoryId, project.id));
};

/* ---- Two become one ---- */

/** Everything that says which part of life it belongs to now says another one. "" is none. */
function moveAll(draft: Data, from: string, to: string) {
  const all = [draft.blocks, draft.projects, draft.wins, draft.groups, draft.thoughts, draft.plans].flat();
  const written = [...draft.groups, ...draft.thoughts].flatMap((one) => one.written ?? []);
  const before = draft.blocks.flatMap((block) => (block.before ? [...(block.before.group ? [block.before.group] : []), ...block.before.thoughts] : []));
  for (const one of [...all, ...written, ...before]) if (one.categoryId === from) one.categoryId = to;
  draft.seen = draft.seen.map((key) => (key.startsWith(withKey(from, "")) ? withKey(to, key.slice(withKey(from, "").length)) : key));
}

/** One text after the other, each ending like a sentence */
const both = (a: string, b: string) => {
  const [first, second] = [a.trim(), b.trim()];
  if (!first || !second || same(first, second)) return first || second;
  return `${/[.!?…”"]$/.test(first) ? first : `${first}.`} ${second}`;
};
const joined = <T extends { text: string }>(a: T[], b: T[]) => [...a, ...b.filter((one) => one.text.trim() && !a.some((other) => same(other.text, one.text)))];

/** The first goes into the second, which keeps its name and color. Nothing either of them says is lost. */
export function putTogether(draft: Data, fromId: string, intoId: string) {
  const [from, into] = [findCategory(draft, fromId), findCategory(draft, intoId)];
  if (!from || !into || from === into) return;
  into.vision = both(into.vision, from.vision);
  into.purpose = both(into.purpose, from.purpose);
  for (const part of ["roles", "thrive", "resources", "oneYear", "ninetyDays"] as const) into[part] = joined(into[part], from[part]);
  moveAll(draft, fromId, intoId);
  draft.categories = draft.categories.filter((one) => one.id !== fromId);
}

/** The first one with the same name, when this is a later one */
export const twinOf = (data: Data, category: Category): Category | undefined => {
  if (!category.name.trim() || category.archived) return;
  const first = categoriesOf(data).find((one) => same(one.name, category.name));
  return first?.id === category.id ? undefined : first;
};
export const twinKey = (category: Category) => `same-${category.id}`;

/* ---- Gone ---- */

/** Results and projects that point to it, also the ones that were reached or set aside */
export const livingIn = (data: Data, categoryId: string) => data.blocks.some((one) => one.categoryId === categoryId) || data.projects.some((one) => one.categoryId === categoryId);

/** to: where everything in it goes. null lets its open Results and projects go too. What was reached and remembered always stays. */
export function deletePart(draft: Data, id: string, to: string | null) {
  if (to === null) {
    for (const project of draft.projects.filter((one) => one.categoryId === id && !one.achievedOn)) {
      // A Result from another part of life goes on by itself. Thoughts that were only for this go with it.
      for (const block of projectBlocks(draft, project)) {
        if (!block.result.trim()) removeBlock(draft, block.id);
        else if (block.categoryId !== id || block.achievedOn) Object.assign(block, { projectId: null, must: false });
      }
      draft.projects = draft.projects.filter((one) => one.id !== project.id);
    }
    for (const block of draft.blocks.filter((one) => one.categoryId === id && !one.achievedOn)) removeBlock(draft, block.id);
  }
  moveAll(draft, id, to ?? "");
  draft.categories = draft.categories.filter((one) => one.id !== id);
}

/** "2 Results and a project" */
export function inWords(results: number, projects: number) {
  const say = (n: number, one: string) => (n === 1 ? `a ${one}` : `${n} ${one}s`);
  return [results && say(results, "Result"), projects && say(projects, "project")].filter(Boolean).join(" and ");
}
