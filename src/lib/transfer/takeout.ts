import { nameOfBlock } from "../data/select";
import type { Block, Category, Data } from "../data/types";
import { SECTIONS, type Kind, type Of } from "./format";
import { contentOf, readMark, recordsOf, type ImportRecord } from "./marks";
import { finder } from "./sort";
import { print } from "./values";

/* Takes out what an import brought, also long after. What the person worked on since stays, unless they say otherwise. */

export type Touched = { kind: Kind; id: string; name: string; why: string };
type There = { key: string; kind: Kind; one: Of<Kind>; changed: boolean };

/** Everything an import brought that's still here */
export function stillHere(data: Data, record: ImportRecord): There[] {
  const find = finder(data);
  return Object.entries(record.marks ?? {}).flatMap(([key, text]) => {
    const cut = key.indexOf(":");
    const [kind, id] = [key.slice(0, cut) as Kind, key.slice(cut + 1)];
    if (!(kind in SECTIONS)) return [];
    const one = find(kind, id);
    if (!one) return [];
    const real: Kind = kind === "blocks" && !("actions" in one) ? "wins" : kind;
    return [{ key, kind: real, one: one as Of<Kind>, changed: contentOf(real, one as never) !== readMark(text).here }];
  });
}

const nameOf = (kind: Kind, one: Of<Kind>) => (kind === "blocks" ? nameOfBlock(one as Block) : "name" in one ? one.name : "text" in one ? one.text : "result" in one ? one.result : "title" in one ? one.title : "") || "Something without a name";

/** What was changed or used since. That makes it the person's own by now. */
export function touchedIn(data: Data, record: ImportRecord): Touched[] {
  const there = stillHere(data, record);
  const ours = new Set(there.map(({ kind, one }) => `${kind} ${one.id}`));
  const found = new Map<string, Touched>();
  const keep = (kind: Kind, one: Of<Kind>, why: string) => void (found.has(`${kind} ${one.id}`) || found.set(`${kind} ${one.id}`, { kind, id: one.id, name: nameOf(kind, one), why }));
  const notOurs = (kind: Kind, id: string) => !ours.has(`${kind} ${id}`) || found.has(`${kind} ${id}`);

  const timed = new Set(data.slots.flatMap((slot) => (slot.blockId && notOurs("slots", slot.id) ? [slot.blockId] : [])));
  const planned = new Set(
    [...Object.entries(data.weeks).map(([day, plan]) => [`weeks:${day}`, plan] as const), ...Object.entries(data.days).map(([day, plan]) => [`days:${day}`, plan] as const)].flatMap(([key, plan]) => (record.marks?.[key] === print(JSON.stringify(plan)) ? [] : plan.blockIds)),
  );
  const handed = new Set(data.handoffs.flatMap((one) => (notOurs("handoffs", one.id) ? [one.blockId] : [])));
  for (const { kind, one, changed } of there) {
    if (changed) keep(kind, one, kind === "blocks" && (one as Block).achievedOn ? "You reached it" : "You changed it");
    else if (kind === "blocks" && planned.has(one.id)) keep(kind, one, "It's in one of your plans");
    else if (kind === "blocks" && timed.has(one.id)) keep(kind, one, "It has time on your calendar");
    else if (kind === "blocks" && handed.has(one.id)) keep(kind, one, "You handed something off");
  }
  // What something that stays belongs to stays with it
  const used = { projects: new Set(data.blocks.flatMap((one) => (one.projectId && notOurs("blocks", one.id) ? [one.projectId] : []))), people: new Set(data.handoffs.flatMap((one) => (notOurs("handoffs", one.id) || found.has(`blocks ${one.blockId}`) ? [one.personId] : []))) };
  for (const { kind, one } of there) if ((kind === "projects" && used.projects.has(one.id)) || (kind === "people" && used.people.has(one.id))) keep(kind, one, "Something else of yours is part of it");
  const parts = new Set((["blocks", "projects", "thoughts", "wins", "groups", "plans"] as const).flatMap((kind) => data[kind].flatMap((one) => (one.categoryId && notOurs(kind, one.id) ? [one.categoryId] : []))));
  for (const { kind, one } of there) if (kind === "categories" && parts.has(one.id)) keep(kind, one, "Something else of yours is part of it");
  return [...found.values()];
}

/** all also takes out what was changed or used since */
export function takeOut(draft: Data, id: string, all = false) {
  const record = recordsOf(draft).find((one) => one.id === id);
  if (!record) return;
  const stays = new Set(all ? [] : touchedIn(draft, record).map((one) => `${one.kind} ${one.id}`));
  const gone = Object.fromEntries((Object.keys(SECTIONS) as Kind[]).map((kind) => [kind, new Set<string>()])) as Record<Kind, Set<string>>;
  for (const { kind, one } of stillHere(draft, record)) if (!stays.has(`${kind} ${one.id}`)) gone[kind].add(one.id);
  for (const kind of Object.keys(SECTIONS) as Kind[]) (draft[kind] as { id: string }[]) = (draft[kind] as { id: string }[]).filter((one) => !gone[kind].has(one.id));

  // Block Time and hand-offs belong to their Result. Appointments and wins only lose the link.
  draft.slots = draft.slots.filter((slot) => !(slot.kind === "block" && gone.blocks.has(slot.blockId ?? "")));
  draft.handoffs = draft.handoffs.filter((one) => !gone.blocks.has(one.blockId) && !gone.people.has(one.personId));
  for (const one of [...draft.slots, ...draft.wins]) if (one.blockId && gone.blocks.has(one.blockId)) one.blockId = null;
  for (const one of draft.blocks) if (one.projectId && gone.projects.has(one.projectId)) one.projectId = null;
  for (const one of draft.thoughts) if (one.groupId && gone.groups.has(one.groupId)) one.groupId = null;
  for (const kind of ["blocks", "projects", "thoughts", "wins", "groups", "plans"] as const) for (const one of draft[kind]) if (gone.categories.has(one.categoryId)) one.categoryId = "";
  for (const part of ["weeks", "days"] as const)
    for (const day of Object.keys(draft[part])) if (record.marks?.[`${part}:${day}`] === print(JSON.stringify(draft[part][day]))) delete draft[part][day];
  const left = (ids: string[]) => ids.filter((one) => !gone.blocks.has(one));
  for (const plan of Object.values(draft.weeks)) Object.assign(plan, { blockIds: left(plan.blockIds), thrive: left(plan.thrive), ahead: plan.ahead.filter((one) => !gone.blocks.has(one.blockId)) });
  for (const plan of Object.values(draft.days)) plan.blockIds = left(plan.blockIds);

  // Words it wrote in blank places, as long as they're still the same
  for (const [id, places] of Object.entries(record.filled ?? {}))
    for (const [place, was] of Object.entries(places)) {
      const [field, itemId] = place.split(":") as [keyof Category & ("vision" | "purpose" | "roles"), string?];
      const where = id ? draft.categories.find((one) => one.id === id) : draft;
      if (!where) continue;
      if (itemId) {
        const category = where as Category;
        category[field as "roles"] = category[field as "roles"].filter((one) => !(one.id === itemId && print(one.text) === was));
      } else if (print((where as Category)[field as "vision"]) === was) (where as Category)[field as "vision"] = "";
    }
  draft.imports = draft.imports.filter((one) => one.id !== id);
}
