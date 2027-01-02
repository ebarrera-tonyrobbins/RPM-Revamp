import { categoriesOf } from "@/lib/data/select";
import type { Category, Data, Thought } from "@/lib/data/types";
import { areaOf, groupByRules, LIFE_AREAS } from "@/lib/grouping";

/** A group before it's saved. ids are the thoughts that belong together. */
export type Made = { name: string; ids: string[]; categoryId: string };

/**
 * Makes groups out of thoughts. This is the one place to swap when AI does it: same thoughts in, same groups out.
 * It can take its time, and if it throws, nothing has changed yet.
 */
export async function makeGroups(data: Data, thoughts: Thought[]): Promise<Made[]> {
  // Two or more captured for the same category already belong together
  const own = categoriesOf(data)
    .map((category) => ({ name: category.name, categoryId: category.id, ids: thoughts.filter((thought) => thought.categoryId === category.id).map((thought) => thought.id) }))
    .filter((group) => group.ids.length > 1);
  const taken = new Set(own.flatMap((group) => group.ids));
  const rest = groupByRules(thoughts.filter((thought) => !taken.has(thought.id))).map((group) => {
    // The person's own name for it, like "Work" and not "Career"
    const category = categoriesOf(data).find((one) => one.id === likeCategory(data, group.name));
    return { ids: group.ids, name: category?.name || group.name, categoryId: category?.id ?? "" };
  });
  return [...own.map((group) => ({ ...group, ids: [...group.ids, ...rest.filter((one) => one.categoryId === group.categoryId).flatMap((one) => one.ids)] })), ...rest.filter((one) => !one.categoryId || !own.some((group) => group.categoryId === one.categoryId))];
}

/** Other everyday names for the common parts of life */
const SAME: Record<string, string> = { Love: "Relationship", Money: "Finances", Work: "Career" };

/** The common part of life most of a category's own words are about */
function aboutOf(category: Category) {
  const words = [category.vision, ...category.thrive.map((one) => one.text), ...category.oneYear.map((one) => one.text), ...category.ninetyDays.map((one) => one.text)];
  const found = words.flatMap((text) => areaOf(text)?.name ?? []);
  const count = (name: string) => found.filter((one) => one === name).length;
  return [...new Set(found)].sort((a, b) => count(b) - count(a))[0];
}

/** The person's own category for a common part of life, by its name, or else by what's written in it. Empty unless exactly one fits. */
export function likeCategory(data: Data, name: string) {
  // "Me" could be any of them
  if (name === "Me" || !LIFE_AREAS.some((area) => area.name === name)) return "";
  const all = categoriesOf(data);
  // "Financial Freedom" is about Finances
  const named = all.filter((category) => areaOf(category.name)?.name === name || SAME[category.name] === name || category.name.toLowerCase().includes(name.slice(0, 5).toLowerCase()));
  const fits = named.length ? named : all.filter((category) => aboutOf(category) === name);
  return fits.length === 1 ? fits[0].id : "";
}
