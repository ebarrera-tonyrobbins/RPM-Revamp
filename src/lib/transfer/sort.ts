import { emptyData, newCategory } from "../data/make";
import { nextColor } from "../data/select";
import type { Data, Day } from "../data/types";
import { addDays, today } from "../dates";
import { CHOICES } from "../product-choices";
import { factKey, factOf, type Found } from "./found";
import { SECTIONS, type Kind, type Of } from "./format";
import { contentOf, readMark, recordsOf, type ImportRecord } from "./marks";

/*
 * Looks at everything in a file next to what's already here, and says for each thing what it is and where it would go.
 * This only reads. bring.ts does what the person then chooses.
 */

/** same: nothing to do. changed: only the file changed. both: here and in the file. away: it came before, and the person took it out since. */
export type Fate = "new" | "same" | "changed" | "both" | "away";
/**
 * open: in play. aside: set aside, out of every plan. history: in the Journal. ahead: still to come on the calendar.
 * stays: it isn't brought in, and we say so.
 */
export type Place = "open" | "aside" | "history" | "ahead" | "stays";
export type One<K extends Kind = Kind> = { kind: K; key: string; item: Of<K>; fate: Fate; here: string | null; place: Place; /** A fingerprint of what the file says about it */ said: string };
export type Sorted = {
  found: Found;
  /** What it comes into. The invented plans make room, so then it's empty. */
  base: Data;
  /** Nothing of their own here yet */
  fresh: boolean;
  lists: { [K in Kind]: One<K>[] };
  /** The first day there's something from */
  first: Day | null;
};

/** Results without a part of life get this one, and it can be renamed or joined like any other */
export const NO_CATEGORY = "no-category";
/** More than this, without any dates, is an old pile and not this week's plan. The course expects seven to ten Results in a week. */
const MOST_UNDATED = { blocks: 10, thoughts: 30 };

export function baseFor(data: Data): Data {
  if (!data.sample) return data;
  const { theme, motion } = data.settings;
  const blank = emptyData();
  return { ...blank, settings: { ...blank.settings, theme, motion } };
}

/** Finds what's here by the id it has in the file */
export function finder(data: Data) {
  const maps = Object.fromEntries(
    (Object.keys(SECTIONS) as Kind[]).map((kind) => {
      const all = data[kind] as (Of<Kind> & { importId?: string })[];
      return [kind, new Map([...all.map((one) => [one.id, one] as const), ...all.flatMap((one) => (one.importId ? [[one.importId, one] as const] : []))])];
    }),
  ) as { [K in Kind]: Map<string, Of<K>> };
  return <K extends Kind>(kind: K, id: string): Of<K> | Of<"wins"> | undefined => maps[kind].get(id) ?? (kind === "blocks" ? maps.wins.get(`block:${id}`) : undefined);
}
/** What an earlier import remembered about something */
export function rememberer(data: Data) {
  const all = new Map<string, { record: ImportRecord; mark: string }>();
  for (const record of recordsOf(data)) for (const [key, mark] of Object.entries(record.marks ?? {})) all.set(key, { record, mark });
  const joined = new Map(recordsOf(data).flatMap((record) => Object.entries(record.joined ?? {})));
  return { of: (key: string) => all.get(key), joined };
}

const isFresh = (data: Data) => ![data.categories, data.projects, data.blocks, data.thoughts, data.wins, data.slots].some((list) => list.length) && !data.vision && !data.purpose;

export function sortOut(data: Data, found: Found, now: Day = today()): Sorted {
  const base = baseFor(data);
  const find = finder(base);
  const past = rememberer(base);
  const { own } = found;

  function fateOf<K extends Kind>(kind: K, item: Of<K>): Pick<One, "fate" | "here" | "said"> {
    const key = factKey(kind, item.id);
    const together = past.joined.get(key);
    const known = past.of(key);
    const importId = (item as { importId?: string }).importId;
    const file = contentOf(kind, item);
    const here = find(kind, together ?? item.id) ?? (importId ? find(kind, importId) : undefined);
    if (!here) return { fate: known && !together ? "away" : "new", here: null, said: file };
    // In the old app handing something off is part of its Result, so a change to that is already told there
    if (together || (kind === "handoffs" && !own)) return { fate: "same", here: here.id, said: file };
    const isWin = kind === "blocks" && !("actions" in here);
    const now = isWin ? contentOf("wins", here as Of<"wins">) : contentOf(kind, here as Of<K>);
    if (!known) return { fate: !own || now === file ? "same" : "both", here: here.id, said: file };
    const was = readMark(known.mark);
    return { fate: was.file === file ? "same" : now === was.here && !isWin ? "changed" : isWin ? "same" : "both", here: here.id, said: file };
  }

  // Old plans are measured from the day the file was made, so a file from last month still has its current week
  const from = addDays(found.madeOn < now ? found.madeOn : now, -CHOICES.freshStartAfterDays);
  const timeOf = new Map<string, Day>();
  for (const slot of found.slots) if (slot.blockId && slot.day && slot.day > (timeOf.get(slot.blockId) ?? "")) timeOf.set(slot.blockId, slot.day);
  const last = (kind: "blocks" | "thoughts", id: string) => [factOf(found, kind, id).last ?? "", timeOf.get(id) ?? ""].sort().at(-1) || null;
  const archived = new Set(found.categories.filter((one) => one.archived).map((one) => one.id));
  const putAway = new Set(found.projects.filter((one) => factOf(found, "projects", one.id).archived).map((one) => one.id));
  const loose = (one: Of<"blocks">) => !factOf(found, "blocks", one.id).done && !last("blocks", one.id);
  const undated = { blocks: found.blocks.filter(loose).length, thoughts: found.thoughts.filter((one) => !last("thoughts", one.id)).length };
  const recent = (kind: "blocks" | "thoughts", id: string) => {
    const day = last(kind, id);
    return day ? day >= from : undated[kind] <= MOST_UNDATED[kind];
  };

  const placeOf: { [K in Kind]?: (one: Of<K>) => Place } = {
    blocks: (one) => {
      const fact = factOf(found, "blocks", one.id);
      if (one.achievedOn || fact.done) return "history";
      if (own) return one.resting ? "aside" : "open";
      if (fact.dropped) return "stays";
      return one.resting || fact.archived || archived.has(one.categoryId) || putAway.has(one.projectId ?? "") || !recent("blocks", one.id) ? "aside" : "open";
    },
    thoughts: (one) => {
      const fact = factOf(found, "thoughts", one.id);
      if (fact.done || fact.dropped) return "stays";
      return one.resting || (!own && (archived.has(one.categoryId) || !recent("thoughts", one.id))) ? "aside" : "open";
    },
    projects: (one) => (one.achievedOn ? "history" : factOf(found, "projects", one.id).archived ? "stays" : "open"),
    slots: (one) => (!one.day || one.day >= now ? "ahead" : own ? "open" : "stays"),
    wins: () => "history",
  };
  const list = <K extends Kind>(kind: K, items: Of<K>[]): One<K>[] => items.map((item) => ({ kind, key: factKey(kind, item.id), item, ...fateOf(kind, item), place: placeOf[kind]?.(item) ?? "open" }));

  const categories = list("categories", found.categories.map((one) => ({ ...one })));
  // The ones without a color of their own keep the one they have here, or get one nobody has
  const colored: Data = { ...base, categories: [...base.categories] };
  const plainly = categories.filter((one) => !own && !factOf(found, "categories", one.item.id).color);
  for (const one of categories) if (one.fate === "new" && !plainly.includes(one)) colored.categories.push({ ...one.item, archived: false });
  for (const { item, here } of plainly) {
    item.color = base.categories.find((one) => one.id === here)?.color ?? nextColor(colored);
    colored.categories.push({ ...item, archived: false });
  }
  const lists = Object.fromEntries((Object.keys(SECTIONS) as Kind[]).map((kind) => [kind, kind === "categories" ? categories : list(kind, found[kind] as never)])) as unknown as Sorted["lists"];
  const lost = (one: One<"blocks"> | One<"projects">) => !one.item.categoryId && (one.place === "open" || one.place === "aside");
  if (!own && (lists.blocks.some(lost) || lists.projects.some(lost))) {
    // It's ours and not in the file, so the file never says anything new about it
    const [one] = list("categories", [newCategory({ id: NO_CATEGORY, name: "Not sorted yet", color: nextColor(colored) })]);
    lists.categories.push({ ...one, fate: one.here ? "same" : one.fate });
  }

  const days = [...found.blocks.flatMap((one) => [factOf(found, "blocks", one.id).last, one.achievedOn, factOf(found, "blocks", one.id).last && one.createdOn]), ...found.wins.map((one) => one.day)].filter((day): day is Day => Boolean(day)).sort();
  return { found, base, fresh: isFresh(base), lists, first: days[0] ?? null };
}
