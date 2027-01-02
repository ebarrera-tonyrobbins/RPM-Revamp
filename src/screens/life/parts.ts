import { blocksInWeek, categoriesOf, findCategory, nextColor, openBlocks, weekPlan } from "@/lib/data/select";
import { newCategory } from "@/lib/data/make";
import type { Block, Category, Data, Day, LifeColor, Outcome } from "@/lib/data/types";
import { addDays } from "@/lib/dates";

export type Area = Category["area"];
export const AREAS: Area[] = ["Personal", "Professional"];
/** "The last few weeks", in days. Our product choice. */
const LATELY = 21;

export const nameOfPart = (category: Pick<Category, "name">) => category.name.trim() || "A category without a name";
export const inArea = (data: Data, area: Area) => categoriesOf(data).filter((category) => category.area === area);

export type Alive = { when: string; text: string; why?: string; blockId?: string; more: number };

/** What moves a part of life right now: a Result this week, or else what they want in 90 days */
export function aliveIn(data: Data, category: Category, now: Day): Alive | null {
  const first = weekPlan(data, now).thrive;
  const week = blocksInWeek(data, now)
    .filter((block) => block.categoryId === category.id && !block.achievedOn)
    .sort((a, b) => Number(first.includes(b.id)) - Number(first.includes(a.id)));
  const open = week.length ? week : openIn(data, category.id);
  if (week.length || (open.length && !category.ninetyDays.some((one) => !one.gotOn))) {
    const [block] = open;
    return { when: week.length ? "This week" : "Waiting for a week", text: block.result.trim() || "A Result without a name yet", why: block.purpose, blockId: block.id, more: open.length - 1 };
  }
  const ahead = (one: Outcome) => one.text.trim() && !one.gotOn;
  const soon = category.ninetyDays.find(ahead);
  const later = category.oneYear.find(ahead);
  if (!soon && !later) return null;
  return { when: soon ? "In 90 days" : "In a year", text: (soon ?? later)!.text, more: 0 };
}

export const openIn = (data: Data, categoryId: string): Block[] => openBlocks(data).filter((block) => block.categoryId === categoryId);

/** It had attention once, and not in the last few weeks. Something that was only just named never counts as quiet. */
export function quietLately(data: Data, categoryId: string, now: Day): boolean {
  if (openIn(data, categoryId).length) return false;
  const days = [...data.blocks.filter((block) => block.categoryId === categoryId).map((block) => block.achievedOn ?? block.createdOn), ...data.wins.filter((win) => win.categoryId === categoryId).map((win) => win.day)];
  return days.length > 0 && days.every((day) => day < addDays(now, -LATELY));
}

/** Nothing would be lost if it were deleted */
export function isBare(data: Data, category: Category) {
  const own = [category.vision, category.purpose, ...[category.roles, category.thrive, category.resources, category.oneYear, category.ninetyDays].flat().map((one) => one.text)];
  const points = [...data.blocks, ...data.projects, ...data.wins, ...data.groups, ...data.plans].some((one) => one.categoryId === category.id);
  return !points && own.every((text) => !text.trim());
}

/* ---- Changes ---- */

export function edit(draft: Data, id: string, change: Partial<Category>) {
  const found = findCategory(draft, id);
  if (found) Object.assign(found, change);
}

/** The color it would like, as long as no other part has it */
export const colorFor = (data: Data, wish?: LifeColor) => (wish && !categoriesOf(data).some((one) => one.color === wish) ? wish : nextColor(data));

/** Its first letter makes it. Until then it isn't saved. */
export function nameIt(draft: Data, id: string, name: string, area: Area, color?: LifeColor) {
  if (findCategory(draft, id)) return edit(draft, id, { name });
  draft.categories.push(newCategory({ id, name, area, color: colorFor(draft, color) }));
}

/** Puts a category at a place among the ones on its side of life. It can change sides. */
export function place(draft: Data, id: string, area: Area, at: number) {
  const moved = findCategory(draft, id);
  if (!moved) return;
  moved.area = area;
  const others = draft.categories.filter((one) => one.id !== id);
  const next = others.filter((one) => one.area === area && !one.archived)[at];
  draft.categories = others.toSpliced(next ? others.indexOf(next) : others.length, 0, moved);
}

export const remove = (draft: Data, id: string) => void (draft.categories = draft.categories.filter((one) => one.id !== id));
