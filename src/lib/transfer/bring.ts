import { achieve } from "../data/actions";
import { item as newItem, newId } from "../data/make";
import { isFree } from "../data/select";
import type { Block, Category, Data, Day, Item, LifeColor, Win } from "../data/types";
import { addDays, today } from "../dates";
import { factKey, factOf } from "./found";
import type { Kind, Of } from "./format";
import { contentOf, mark, readMark, type ImportRecord } from "./marks";
import { NO_CATEGORY, rememberer, type One, type Sorted } from "./sort";
import { plain, print } from "./values";

/* Brings a file in, the way the person chose. The page shows what comes out of this before anything is saved, so what they see is what they get. */

export type CategoryChoice = { /** Part of a category that's here, or of another one in the file ("file:" and its id) */ to?: string; name?: string; color?: LifeColor; out?: boolean };
export type Choices = {
  categories: Record<string, CategoryChoice>;
  /** One by one, where it's different from what we'd do */
  projects: Record<string, "in" | "out">;
  blocks: Record<string, "open" | "aside" | "out">;
  /** The id of someone who's already here, "new" or "out" */
  people: Record<string, string>;
  /** What they finished. wins: a line in the Journal. whole: with its why and actions. year: only the last one. */
  history: "wins" | "whole" | "year" | "none";
  /** What's still open and older than a few weeks */
  older: "all" | "year" | "none";
  /** What's still ahead on the calendar */
  times: boolean;
  /** Bring back what came before and was taken out since */
  back: boolean;
  /** For something that changed: take what the file says */
  theirs: Record<string, boolean>;
};

/** What most people would want */
export function usualChoices(sorted: Sorted): Choices {
  const choices: Choices = { categories: {}, projects: {}, blocks: {}, people: {}, history: "wins", older: "all", times: sorted.found.own, back: false, theirs: {} };
  const same = (list: { id: string; name: string }[], name: string) => (name.trim() ? list.find((one) => plain(one.name) === plain(name))?.id : undefined);
  const active = sorted.base.categories.filter((one) => !one.archived);
  for (const { item, fate } of sorted.lists.categories) {
    const to = fate === "new" ? same(active, item.name) : undefined;
    if (to) choices.categories[item.id] = { to };
  }
  for (const { item, fate } of sorted.lists.people) if (fate === "new") choices.people[item.id] = same(sorted.base.people, item.name) ?? "new";
  for (const list of Object.values(sorted.lists)) for (const { key, fate } of list as One[]) if (fate === "changed") choices.theirs[key] = true;
  return choices;
}

/** How many of everything, for the page to say */
export type Sum = {
  /** By the file's category */
  parts: Map<string, { open: number; aside: number; projects: number; wins: number }>;
  open: number;
  aside: number;
  thoughts: number;
  thoughtsAside: number;
  projects: number;
  history: number;
  times: number;
  people: number;
  updated: number;
  already: number;
  stays: { dropped: number; done: number; past: number; projects: number; history: number; older: number; times: number; left: number; away: number };
};
export type Brought = { data: Data; record: ImportRecord; sum: Sum };

export function bringIn(sorted: Sorted, choices: Choices, source: string, now: Day = today()): Brought {
  const { found, lists, base } = sorted;
  const { own } = found;
  const data = structuredClone(base);
  const past = rememberer(data);
  const marks: Record<string, string> = {};
  const record: ImportRecord = { id: newId(), on: now, source, count: 0, marks };
  const stays: Sum["stays"] = { dropped: 0, done: 0, past: 0, projects: 0, history: 0, older: 0, times: 0, left: 0, away: 0 };
  const sum: Sum = { parts: new Map(), open: 0, aside: 0, thoughts: 0, thoughtsAside: 0, projects: 0, history: 0, times: 0, people: 0, updated: 0, already: 0, stays };
  const part = (id: string) => sum.parts.get(id) ?? sum.parts.set(id, { open: 0, aside: 0, projects: 0, wins: 0 }).get(id)!;
  const year = addDays(now, -365);

  /** Where each thing from the file is now. null: it didn't come. */
  const places = new Map<string, string | null>();
  const at = (kind: Kind, id: string | null) => (id ? (places.get(factKey(kind, id)) ?? null) : null);
  const steps = new Map<string, string>();
  const ids = new Map<Kind, Set<string>>();
  const freeId = (kind: Kind, id: string) => {
    const used = ids.get(kind) ?? ids.set(kind, new Set((data[kind] as { id: string }[]).map((one) => one.id))).get(kind)!;
    const next = own && id && !used.has(id) ? id : newId();
    used.add(next);
    return next;
  };

  function add<K extends Kind>(one: One<K>, made: Of<K>) {
    (data[one.kind] as Of<K>[]).push(made);
    marks[one.key] = mark(contentOf(one.kind, made), one.said);
    places.set(one.key, made.id);
    record.count++;
  }
  /** True when it's here and stays as it is, or isn't wanted. What changed is written over, if they chose that. */
  function settledAlready<K extends Kind>(one: One<K>, make: () => Of<K>): boolean {
    if (one.fate === "new") return false;
    if (one.fate === "away") {
      if (choices.back) return false;
      stays.away++;
      places.set(one.key, null);
      return true;
    }
    places.set(one.key, one.here);
    const known = past.of(one.key);
    if (one.fate === "same") {
      sum.already++;
      return true;
    }
    const file = one.said;
    if (choices.theirs[one.key]) {
      const here = (data[one.kind] as Of<K>[]).find((other) => other.id === one.here);
      if (here) write(one.kind, here, make());
      const next = here && mark(contentOf(one.kind, here), file);
      if (next && known) known.record.marks![one.key] = next;
      sum.updated++;
    } else {
      // Not asked again until the file changes once more
      if (known) known.record.marks![one.key] = mark(readMark(known.mark).here, file);
      sum.already++;
    }
    return true;
  }
  function write<K extends Kind>(kind: K, here: Of<K>, made: Of<K>) {
    const keep = { id: here.id, ...("importId" in here && { importId: here.importId }), ...("createdOn" in here && { createdOn: here.createdOn }) };
    if (kind === "blocks") {
      const [old, next] = [here as Block, made as Block];
      const actions = next.actions.map((action) => ({ ...action, id: old.actions.find((other) => other.text === action.text)?.id ?? action.id }));
      const reached = !old.achievedOn && next.achievedOn;
      Object.assign(old, next, keep, { actions, freed: old.freed, achievedOn: reached ? null : next.achievedOn });
      // It was finished there in the meantime, with everything that belongs to that
      if (reached) achieve(data, old.id, reached);
    } else Object.assign(here, made, keep);
  }

  /* ---- Categories ---- */
  const choiceOf = (id: string) => choices.categories[id] ?? {};
  for (const one of lists.categories) {
    const { item } = one;
    const choice = choiceOf(item.id);
    const made = (): Category => ({ ...item, id: freeId("categories", item.id), name: choice.name ?? item.name, color: choice.color ?? item.color, ...(!own && { importId: item.id }) });
    if (one.fate === "new" && choice.out) {
      places.set(one.key, null);
      stays.left++;
    } else if (one.fate === "new" && choice.to?.startsWith("file:")) continue;
    else if (one.fate === "new" && choice.to && data.categories.some((other) => other.id === choice.to)) join(one, choice.to);
    else if (!settledAlready(one, made)) add(one, made());
  }
  // Ones that join another from the file, once those are there
  for (const one of lists.categories) {
    const to = choiceOf(one.item.id).to;
    if (places.has(one.key) || !to) continue;
    const target = at("categories", to.replace("file:", ""));
    if (target) join(one, target);
    else places.set(one.key, null);
  }
  function join(one: One<"categories">, id: string) {
    const here = data.categories.find((other) => other.id === id)!;
    const filled: Record<string, string> = {};
    for (const field of ["vision", "purpose"] as const)
      if (!here[field].trim() && one.item[field].trim()) {
        here[field] = one.item[field];
        filled[field] = print(here[field]);
      }
    for (const field of ["roles", "thrive", "resources", "oneYear", "ninetyDays"] as const)
      for (const { text } of one.item[field] as Item[]) {
        if (here[field].some((other) => plain(other.text) === plain(text))) continue;
        const made = newItem(text);
        here[field].push(made);
        filled[`${field}:${made.id}`] = print(text);
      }
    places.set(one.key, id);
    (record.joined ??= {})[one.key] = id;
    if (Object.keys(filled).length) (record.filled ??= {})[id] = { ...record.filled?.[id], ...filled };
  }
  const categoryOf = (id: string, needed: boolean) => (id ? { id: at("categories", id) ?? "", out: at("categories", id) === null } : needed && !own ? { id: at("categories", NO_CATEGORY) ?? "", out: at("categories", NO_CATEGORY) === null } : { id: "", out: false });
  const partOf = (id: string) => id || (own ? "" : NO_CATEGORY);

  /* ---- People ---- */
  for (const one of lists.people) {
    const choice = choices.people[one.item.id] ?? "new";
    const made = () => ({ ...one.item, id: freeId("people", one.item.id), ...(!own && { importId: one.item.id }) });
    if (one.fate === "new" && choice === "out") {
      places.set(one.key, null);
      stays.left++;
    } else if (one.fate === "new" && data.people.some((other) => other.id === choice)) {
      places.set(one.key, choice);
      (record.joined ??= {})[one.key] = choice;
    } else if (!settledAlready(one, made)) {
      add(one, made());
      sum.people++;
    }
  }

  /* ---- Projects ---- */
  /** A date that has gone by would only come in late */
  const still = (day: Day | null) => (own || (day && day >= now) ? day : null);
  const newActions = (actions: Block["actions"], of: string) =>
    actions.map((action) => {
      const id = own ? action.id : newId();
      steps.set(`${of}/${action.id}`, id);
      return { ...action, id };
    });
  for (const one of lists.projects) {
    const { item } = one;
    const category = categoryOf(item.categoryId, one.place !== "history");
    const wanted = choices.projects[item.id] ?? (one.place === "stays" ? "out" : "in");
    const tooOld = one.place === "history" && (choices.history === "none" || (choices.history === "year" && item.achievedOn! < year));
    if (one.fate === "new" && (category.out || wanted === "out" || tooOld)) {
      places.set(one.key, null);
      if (!category.out) stays[tooOld ? "history" : "projects"]++;
      continue;
    }
    const made = () => ({ ...item, id: freeId("projects", item.id), categoryId: category.id, by: item.achievedOn ? item.by : still(item.by), ideas: newActions(item.ideas, item.id), ...(!own && { importId: item.id }) });
    if (settledAlready(one, made)) continue;
    add(one, made());
    part(partOf(item.categoryId)).projects++;
    sum.projects++;
  }

  /* ---- Results ---- */
  for (const one of lists.blocks) {
    const { item } = one;
    const chosen = choices.blocks[item.id];
    const place = one.place === "open" || one.place === "aside" ? (chosen ?? one.place) : one.place;
    const category = categoryOf(item.categoryId, place !== "history");
    const day = item.achievedOn ?? found.madeOn;
    const made = (): Block => ({
      ...item,
      id: freeId("blocks", item.id),
      categoryId: category.id,
      projectId: at("projects", item.projectId),
      by: place === "history" ? item.by : still(item.by),
      resting: own ? (chosen ? chosen === "aside" : item.resting) : place === "aside",
      achievedOn: place === "history" ? day : null,
      actions: newActions(item.actions, item.id),
      ...(!own && { importId: item.id }),
    });
    if (one.fate === "new" || one.fate === "away") {
      const last = factOf(found, "blocks", item.id).last ?? item.createdOn;
      const reason =
        category.out || place === "out" ? "left" : place === "stays" ? "dropped" : place === "history" && (choices.history === "none" || (choices.history === "year" && day < year)) ? "history" : one.place === "aside" && !chosen && (choices.older === "none" || (choices.older === "year" && last < year)) ? "older" : null;
      if (reason) {
        places.set(one.key, null);
        stays[reason]++;
        continue;
      }
    }
    if (settledAlready(one, made)) continue;
    const counts = part(partOf(item.categoryId));
    if (place === "history" && !own && choices.history !== "whole") {
      const win: Win = { id: newId(), day, kind: "win", text: item.result || item.purpose || item.actions[0]?.text || "Something I finished", categoryId: category.id, blockId: null, importId: `block:${item.id}` };
      data.wins.push(win);
      marks[one.key] = mark(contentOf("wins", win), one.said);
      places.set(one.key, null);
      record.count++;
      counts.wins++;
      sum.history++;
      continue;
    }
    add(one, made());
    if (place === "history") {
      counts.wins++;
      sum.history++;
    } else {
      counts[place === "aside" ? "aside" : "open"]++;
      sum[place === "aside" ? "aside" : "open"]++;
    }
  }

  /* ---- Captured ---- */
  for (const one of lists.groups) {
    const category = categoryOf(one.item.categoryId, false);
    const made = () => ({ ...one.item, id: freeId("groups", one.item.id), categoryId: category.id });
    if (!settledAlready(one, made)) add(one, made());
  }
  for (const one of lists.thoughts) {
    const { item, place } = one;
    const category = categoryOf(item.categoryId, false);
    const on = item.day && item.day >= now ? item.day : null;
    const made = () => ({ ...item, id: freeId("thoughts", item.id), categoryId: category.id, groupId: own ? at("groups", item.groupId) : null, day: choices.times ? (own ? item.day : on) : null, resting: place === "aside", ...(!own && { importId: item.id }) });
    if (one.fate === "new" || one.fate === "away") {
      const reason = category.out ? "left" : place === "stays" ? "done" : place === "aside" && !own && (choices.older === "none" || (choices.older === "year" && item.createdOn < year)) ? "older" : null;
      if (reason) {
        stays[reason]++;
        continue;
      }
    }
    if (settledAlready(one, made)) continue;
    add(one, made());
    sum[place === "aside" ? "thoughtsAside" : "thoughts"]++;
  }

  /* ---- Time ---- */
  const blocks = new Map(data.blocks.map((one) => [one.id, one]));
  for (const one of lists.slots) {
    const { item, place } = one;
    if (one.fate === "new" || one.fate === "away") {
      const block = blocks.get(at("blocks", item.blockId) ?? "");
      const ready = block && !block.achievedOn && !block.resting;
      if (place === "stays") stays.past++;
      else if (place === "ahead" && !choices.times) stays.times++;
      else if (item.kind === "block" && !own && !ready) stays.times++;
      if (place === "stays" || (place === "ahead" && !choices.times) || (item.kind === "block" && (own ? !block : !ready))) continue;
    }
    const made = () => {
      const slot = { ...item, id: freeId("slots", item.id), blockId: at("blocks", item.blockId), ...(!own && { importId: item.id }) };
      // Something else is already at that hour, so it keeps its day and waits for an hour
      if (!own && slot.kind === "block" && slot.day && slot.start !== null && !isFree(data, slot.day, slot.start, slot.length)) slot.start = null;
      return slot;
    };
    if (settledAlready(one, made)) continue;
    add(one, made());
    if (place === "ahead") sum.times++;
  }

  /* ---- Journal ---- */
  // The Journal tells a reached Result by itself, so the win that was noted with it isn't said twice
  const told = new Set(own ? [] : lists.blocks.filter((one) => one.place === "history").map((one) => `${one.item.id} ${plain(one.item.result)}`));
  for (const one of lists.wins) {
    const { item } = one;
    if (told.has(`${item.blockId} ${plain(item.text)}`)) continue;
    const category = categoryOf(item.categoryId, false);
    if ((one.fate === "new" || one.fate === "away") && (category.out || choices.history === "none" || (choices.history === "year" && item.day < year))) {
      stays[category.out ? "left" : "history"]++;
      continue;
    }
    const made = () => ({ ...item, id: freeId("wins", item.id), categoryId: category.id, blockId: at("blocks", item.blockId), ...(!own && { importId: item.id }) });
    if (settledAlready(one, made)) continue;
    add(one, made());
    // A Result's own win isn't told twice
    if (!item.blockId) {
      part(item.categoryId).wins++;
      sum.history++;
    }
  }

  /* ---- With others, and plans to use again ---- */
  for (const one of lists.handoffs) {
    const [personId, blockId] = [at("people", one.item.personId), at("blocks", one.item.blockId)];
    if (!personId || !blockId) continue;
    const actionId = one.item.actionId && (steps.get(`${one.item.blockId}/${one.item.actionId}`) ?? (own ? one.item.actionId : null));
    // The Result was already here, and its actions are its own by now
    if (one.item.actionId && !actionId) continue;
    const made = () => ({ ...one.item, id: freeId("handoffs", one.item.id), personId, blockId, actionId, ...(!own && { importId: one.item.id }) });
    if (!settledAlready(one, made)) add(one, made());
  }
  for (const one of lists.plans) {
    const made = () => ({ ...one.item, id: freeId("plans", one.item.id), categoryId: categoryOf(one.item.categoryId, false).id });
    if (!settledAlready(one, made)) add(one, made());
  }

  /* ---- Everything that isn't a list ---- */
  for (const field of ["vision", "purpose"] as const) {
    const key = `life:${field}`;
    if (!found[field] || data[field].trim() === found[field]) continue;
    if (data[field].trim() && !choices.theirs[key]) continue;
    if (data[field].trim()) sum.updated++;
    else ((record.filled ??= {})[""] ??= {})[field] = print(found[field]);
    data[field] = found[field];
    record.count++;
  }
  const inside = (list: string[]) => list.flatMap((id) => at("blocks", id) ?? []);
  for (const [monday, plan] of Object.entries(found.weeks)) {
    if (data.weeks[monday]) continue;
    data.weeks[monday] = { ...plan, blockIds: inside(plan.blockIds), thrive: inside(plan.thrive), ahead: plan.ahead.flatMap((one) => (at("blocks", one.blockId) ? { ...one, blockId: at("blocks", one.blockId)! } : [])) };
    marks[`weeks:${monday}`] = print(JSON.stringify(data.weeks[monday]));
  }
  for (const [day, plan] of Object.entries(found.days)) {
    const here = data.days[day];
    if (here) {
      here.learned ||= plan.learned;
      here.who ||= plan.who;
      continue;
    }
    data.days[day] = { ...plan, blockIds: inside(plan.blockIds) };
    marks[`days:${day}`] = print(JSON.stringify(data.days[day]));
  }
  if (sorted.fresh) {
    if (found.settings) data.settings = { ...data.settings, ...found.settings };
    data.words = found.words;
  }
  data.settings.name ||= found.settings?.name || found.name;
  data.settings.email ||= found.settings?.email ?? "";
  data.seen = [...new Set([...data.seen, ...found.seen])];
  const known = new Set(data.imports.map((one) => one.id));
  data.imports.push(...found.imports.filter((one) => !known.has(one.id)));
  const changed = record.count || sum.updated || Object.keys(record.joined ?? {}).length;
  if (record.count || record.joined) data.imports.push(record);
  // From here on they're in, with the navigation around them
  if (changed) Object.assign(data, { welcomed: true, knowsRpm: true, sample: false, lastSeen: now });
  return { data, record, sum };
}
