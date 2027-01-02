import { LIFE_AREAS } from "@/lib/grouping";
import { ask } from "./client";

export type AiGroup = { name: string; joins: number | null; category: number | null; area: string; thoughts: number[] };

/** Groups from Claude, checked: every thought in one place at most, no group of one, nothing that doesn't exist. null when it can't help. */
export async function aiGroups(
  input: { thoughts: string[]; categories?: { name: string; about: string }[]; there?: { name: string; thoughts: string[] }[]; project?: string },
  { signal, most }: { signal?: AbortSignal; most: number },
): Promise<AiGroup[] | null> {
  const { thoughts, categories = [], there = [], project = null } = input;
  const answer = await ask("groups", { thoughts, categories, there, project, areas: LIFE_AREAS.map((one) => one.name) }, { signal });
  if (!answer) return null;
  const taken = new Set<number>();
  const groups: AiGroup[] = [];
  for (const one of answer.groups) {
    const mine = [...new Set(one.thoughts)].filter((at) => at in thoughts && !taken.has(at));
    const joins = one.joins !== null && one.joins in there ? one.joins : null;
    const name = one.name.trim();
    if (mine.length < (joins === null ? 2 : 1) || (joins === null && (!name || groups.filter((group) => group.joins === null).length + there.length >= most))) continue;
    mine.forEach((at) => taken.add(at));
    groups.push({ name, joins, thoughts: mine, category: one.category !== null && one.category in categories ? one.category : null, area: LIFE_AREAS.find((area) => area.name === one.area)?.name ?? "" });
  }
  return groups.length ? groups : null;
}
