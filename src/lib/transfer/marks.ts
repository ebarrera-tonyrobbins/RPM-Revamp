import type { Action, Data, Item } from "../data/types";
import type { Kind, Of } from "./format";
import { print } from "./values";

/*
 * What an import remembers about everything it brought: how it was when it came in, and what the file said.
 * That's how the same file is recognized later, and how we know what the person changed since.
 */

const texts = (items: Item[]) => items.map((item) => item.text);
const plan = (actions: Action[]) => actions.map((one) => [one.text, one.must, one.minutes, one.status, one.doneOn]);

/** What counts as a change, for each kind. Ids inside it and fields nobody sees don't. */
const SAYS: { [K in Kind]: (one: Of<K>) => unknown } = {
  categories: (one) => [one.name, one.area, one.color, one.vision, one.purpose, texts(one.roles), texts(one.thrive), texts(one.resources), texts(one.oneYear), texts(one.ninetyDays), one.archived],
  projects: (one) => [one.categoryId, one.result, one.purpose, one.by, one.achievedOn, plan(one.ideas)],
  people: (one) => [one.name],
  blocks: (one) => [one.categoryId, one.projectId, one.result, one.purpose, one.role, one.by, one.must, one.achievedOn, one.resting, plan(one.actions)],
  slots: (one) => [one.kind, one.blockId, one.title, one.day, one.start, one.length],
  thoughts: (one) => [one.text, one.day, one.groupId, one.categoryId, one.resting],
  wins: (one) => [one.day, one.kind, one.text, one.categoryId],
  groups: (one) => [one.name, one.categoryId],
  handoffs: (one) => [one.personId, one.blockId, one.actionId, one.why, one.due, one.status, one.checkIns.map((check) => [check.day, check.done])],
  plans: (one) => [one.name, one.purpose, one.categoryId, one.results],
};
export const contentOf = <K extends Kind>(kind: K, one: Of<K>) => print(JSON.stringify(SAYS[kind](one)));

/** One import, as the app's list keeps it, with what we need to find everything again */
export type ImportRecord = Data["imports"][number] & {
  /** By kind and the file's id: how it was here when it came in, and what the file said. With one value, both are the same. */
  marks?: Record<string, string>;
  /** Categories and people from the file that became part of one that was already here */
  joined?: Record<string, string>;
  /** Blank places it filled in categories that were already here, and what it wrote there */
  filled?: Record<string, Record<string, string>>;
};
export const recordsOf = (data: Data) => data.imports as ImportRecord[];

export const mark = (here: string, file: string) => (here === file ? here : `${here} ${file}`);
export const readMark = (text: string) => {
  const [here, file = here] = text.split(" ");
  return { here, file };
};
