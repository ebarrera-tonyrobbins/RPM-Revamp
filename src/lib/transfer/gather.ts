import { newAction, newBlock, newCategory, newId, newProject, newThought } from "../data/make";
import type { Action, Day, Item, Slot } from "../data/types";
import { factKey, nothing, type Fact, type Found } from "./found";
import type { Kind, Of } from "./format";
import { contentOf } from "./marks";
import { getter, type Field, type Get, type Raw } from "./names";
import { asColor, asDay, asHour, asMinutes, asState, asText, asYes, plain, print, type Order } from "./values";

/* Turns rows, from JSON or from a table, into the app's own shapes. Nothing disappears here without a remark saying so. */

/** Words, also when they come as a list or as { text } */
export const words = (value: unknown, join = " "): string =>
  Array.isArray(value)
    ? value.map((one) => words(one)).filter(Boolean).join(join)
    : value && typeof value === "object"
      ? asText(getter(value as Raw)("text"))
      : asText(value);
const items = (value: unknown): Item[] =>
  (Array.isArray(value) ? value.map((one) => words(one)) : asText(value).split("\n")).filter(Boolean).map((text, i) => ({ id: `${i}-${newId()}`, text }));
const short = (text: string) => (text.length > 40 ? `${text.slice(0, 38).trimEnd()}…` : text);
const latest = (days: (Day | null | undefined)[]) => days.filter((day): day is Day => Boolean(day)).sort().at(-1) ?? null;
/** An id someone's database made, and not a name */
const idLike = (text: string) => /^\d+$|^[0-9a-f-]{16,}$|^[a-z0-9]{20,}$/i.test(text);

/** One cell or text with a whole plan in it: "★ Call Ana (30 min); [x] Book the room" */
export function splitActions(text: string): Raw[] {
  const clean = text.trim();
  if (!clean) return [];
  const by = clean.includes("\n") ? /\n+/ : clean.includes(" | ") ? / \| / : /;\s*/.test(clean) ? /;\s*/ : /•/;
  const parts = clean.split(by).map((part) => part.trim()).filter(Boolean);
  // A star in front of every line is a bullet, not a must
  const bullets = parts.length > 1 && parts.every((part) => /^\*\s/.test(part));
  return parts.map((part) => {
    let rest = part.replace(/^(?:[-•–]|\d+[.)])\s+/, "");
    if (bullets) rest = rest.replace(/^\*\s+/, "");
    const box = /^\[( |x|✓)?\]\s*|^([✓✔☑☐])\s*/i.exec(rest);
    if (box) rest = rest.slice(box[0].length);
    const star = /^[★⭐*]\s*|\s*[★⭐]$/u.exec(rest);
    if (star) rest = rest.replace(star[0], "");
    const time = /\s*[([]([^()[\]]*\d[^()[\]]*)[)\]]$/.exec(rest);
    const minutes = time ? asMinutes(time[1]) : null;
    if (minutes !== null) rest = rest.slice(0, time!.index);
    const done = box && /[x✓✔☑]/i.test(box[0]);
    return { text: rest.trim(), must: Boolean(star), ...(minutes !== null && { minutes }), ...(done && { status: "done" }) };
  });
}

export function gatherer({ own = false, order = "month", madeOn }: { own?: boolean; order?: Order; madeOn?: Day | null } = {}) {
  const found: Found = { ...nothing(), own, ...(madeOn && { madeOn }) };
  const taken = new Map<string, string>();
  const named = { categories: new Map<string, string>(), projects: new Map<string, string>(), people: new Map<string, string>() };
  const has = (kind: Kind, id: string) => taken.has(factKey(kind, id));
  const note = (where: string, text: string) => void found.notes.push({ where, text });
  const skip = (where: string, text: string) => void found.unread.push({ where, text });
  const learn = (kind: Kind, id: string, fact: Fact) => void found.facts.set(factKey(kind, id), fact);

  /** An id for something that came without one. The same words get the same id, so the same file is recognized later. */
  const idOf = (get: Get, kind: Kind, content: string) => asText(get("id")) || `~${print(`${kind} ${content}`)}`;
  /** Adds it. The same thing twice comes once. Two different things with the same id both come. */
  function put<K extends Kind>(kind: K, one: Of<K>, where: string, fact?: Fact): string | null {
    const said = contentOf(kind, one);
    const first = one.id;
    // Words without an id of their own can really be there twice
    for (let n = 2; has(kind, one.id); n++) {
      if (!first.startsWith("~") && taken.get(factKey(kind, first)) === said) return null;
      one.id = `${first}#${n}`;
    }
    if (one.id !== first && !first.startsWith("~")) note(where, `Something else has the same id, ${short(first)}. Both came along.`);
    taken.set(factKey(kind, one.id), said);
    (found[kind] as Of<K>[]).push(one);
    if (fact) learn(kind, one.id, fact);
    return one.id;
  }

  const day = (get: Get, field: Field, where: string): Day | null => {
    const value = get(field);
    const text = asText(value);
    if (!text || asYes(text) || /^(no|false|n|0|none|n\/a|-+|select date|\d{1,2}(:\d{2}){0,2}\s*([ap]m)?)$/i.test(text)) return null;
    const read = asDay(value, order);
    if (!read) note(where, `“${short(text)}” isn't a date we can read, so it came without one.`);
    return read;
  };
  const minutes = (get: Get, where: string, or: number) => {
    const value = get("minutes") ?? get("hours");
    if (value === undefined) return or;
    const read = asMinutes(value, get("minutes") === undefined ? "hours" : "minutes");
    if (read === null) note(where, `“${short(asText(value))}” isn't a length of time we can read, so it says ${or} minutes.`);
    return read || or;
  };
  const state = (get: Get, where: string) => {
    const value = get("status");
    const read = asState(value);
    if (read) return read;
    // "Completed" can hold the day it was completed on
    if (asDay(value, order)) return "done";
    note(where, `“${short(asText(value))}” isn't a status we know, so it came as open.`);
    return "open";
  };

  /** Finds what a row points to, by id or by name. A name nobody mentioned before makes a new one. */
  function point(kind: "categories" | "projects" | "people", value: unknown, where: string, make: (name: string) => string | null): string {
    const row = value && typeof value === "object" && !Array.isArray(value) ? getter(value as Raw) : null;
    const text = row ? asText(row("id")) || asText(row("name")) : asText(Array.isArray(value) ? value[0] : value);
    if (!text) return "";
    if (has(kind, text)) return text;
    const name = row ? asText(row("name")) || text : text;
    const known = named[kind].get(plain(name));
    if (known) return known;
    if (own || (idLike(name) && !row)) {
      if (!own) note(where, `It points to something that isn't in the file (${short(name)}).`);
      return "";
    }
    return make(name) ?? "";
  }
  const categoryOf = (get: Get, where: string) => point("categories", get("category"), where, (name) => category({ id: `name:${plain(name)}`, name }, where));
  const projectOf = (get: Get, where: string, categoryId: string) =>
    point("projects", get("project"), where, (name) => project({ id: `name:${plain(name)}`, name, category: categoryId }, where)) || null;
  const personOf = (value: unknown, where: string) => point("people", value, where, (name) => person({ id: `name:${plain(name)}`, name }, where));

  function category(row: Raw, where: string) {
    const get = getter(row);
    const name = words(get("name"));
    const own = { vision: words(get("vision"), "\n"), purpose: words(get("purpose"), "\n"), roles: items(get("roles")), thrive: items(get("thrive")), resources: items(get("resources")), oneYear: items(get("oneYear")), ninetyDays: items(get("ninetyDays")) };
    const id = idOf(get, "categories", name);
    if (!name && !found.own) {
      if (!get("id")) return (skip(where, "It has no name."), null);
      note(where, "It has no name yet. You can give it one here.");
    }
    const color = asColor(get("color"));
    const area = /prof|work|business|career/i.test(asText(get("area"))) ? "Professional" : "Personal";
    const archived = asYes(get("archived"));
    const made = put("categories", newCategory({ id, name, area, color: color ?? "coral", ...own, archived, ...oldId(get) }), where, { color: Boolean(color), archived });
    if (made && name && !named.categories.has(plain(name))) named.categories.set(plain(name), made);
    return made;
  }

  function project(row: Raw, where: string) {
    const get = getter(row);
    const result = words(get("result"));
    if (!result && !found.own) return (skip(where, "It has no Result and no name."), null);
    const dates = { achievedOn: day(get, "achievedOn", where), createdOn: day(get, "createdOn", where) };
    const stated = state(get, where);
    const done = !found.own && (stated === "done" || Boolean(dates.achievedOn));
    const achievedOn = dates.achievedOn ?? (done ? found.madeOn : null);
    const ideas = actions(get("ideas"), where).map(({ action }) => action);
    const made = put("projects", newProject({ id: idOf(get, "projects", result), categoryId: categoryOf(get, where), result, purpose: words(get("purpose"), "\n"), by: day(get, "by", where), achievedOn, ideas, ...oldId(get) }), where, {
      archived: asYes(get("archived")) || stated === "dropped",
      last: latest(Object.values(dates)),
    });
    if (made && result && !named.projects.has(plain(result))) named.projects.set(plain(result), made);
    return made;
  }

  function person(row: Raw, where: string) {
    const get = getter(row);
    const name = words(get("name"));
    if (!name && !found.own) return (skip(where, "It has no name."), null);
    const made = put("people", { id: idOf(get, "people", name), name, ...oldId(get) }, where);
    if (made && name && !named.people.has(plain(name))) named.people.set(plain(name), made);
    return made;
  }

  function actions(value: unknown, where: string): { action: Action; who: unknown }[] {
    const rows = Array.isArray(value) ? value.map((one): Raw => (one && typeof one === "object" ? (one as Raw) : { text: asText(one) })) : splitActions(asText(value));
    return rows.flatMap((row) => {
      const get = getter(row);
      const text = words(get("text"));
      if (!text && !found.own) return [];
      const stated = state(get, where);
      const who = get("person");
      const doneOn = day(get, "achievedOn", where);
      const status = stated === "dropped" ? "notNeeded" : stated === "open" && doneOn ? "done" : stated;
      return [{ who, action: newAction(text, { id: asText(get("id")) || newId(), must: asYes(get("must")), minutes: minutes(get, where, 30), status: who && !found.own && (status === "open" || status === "progress") ? "leveraged" : status, doneOn }) }];
    });
  }

  function block(row: Raw, where: string) {
    const get = getter(row);
    const result = words(get("result"));
    const purpose = words(get("purpose"), "\n");
    const plan = actions(get("actions") ?? get("action"), where);
    if (!found.own && !result && !purpose && !plan.length) return skip(where, "It's empty: no Result, no purpose and no actions.");
    const at = result ? `${where}, “${short(result)}”` : where;
    const categoryId = categoryOf(get, at);
    const dates = { achievedOn: day(get, "achievedOn", at), createdOn: day(get, "createdOn", at), plannedOn: found.own ? null : day(get, "plannedOn", at) };
    const by = day(get, "by", at);
    const stated = found.own ? "open" : state(get, at);
    // "Completed: 11/3/2024"
    const doneOn = dates.achievedOn ?? (stated === "done" ? asDay(get("status"), order) : null);
    // Nobody said it was reached, but there's nothing left to do for it either
    const over = !found.own && get("status") === undefined && plan.some(({ action }) => action.status === "done") && plan.every(({ action }) => action.status === "done" || action.status === "notNeeded");
    const done = Boolean(doneOn) || stated === "done" || over;
    const last = latest([...Object.values(dates), doneOn, ...plan.map(({ action }) => action.doneOn), by && by >= found.madeOn ? by : null]);
    if (!found.own && !result && !done) note(at, "It has no Result yet. It comes along without a name.");
    const made = newBlock({
      id: idOf(get, "blocks", [result, purpose, categoryId, dates.createdOn, dates.plannedOn, doneOn].join("|")),
      categoryId,
      projectId: projectOf(get, at, categoryId),
      result,
      purpose,
      role: words(get("role"), ", "),
      actions: plan.map(({ action }) => action),
      by,
      must: asYes(get("must")),
      achievedOn: doneOn ?? (done ? (latest([dates.plannedOn, ...plan.map(({ action }) => action.doneOn)]) ?? dates.createdOn) : null),
      resting: asYes(get("setAside")),
      createdOn: dates.createdOn ?? dates.plannedOn ?? doneOn ?? found.madeOn,
      ...oldId(get),
    });
    const id = put("blocks", made, at, { done, dropped: stated === "dropped", last, archived: asYes(get("archived")) });
    if (!id || found.own) return id;

    if (!done && stated !== "dropped")
      for (const { action, who } of plan)
        if (who) {
          const personId = personOf(who, at);
          if (Array.isArray(who) && who.length > 1) note(at, `“${short(action.text)}” was with ${who.length} people. It came with the first one.`);
          if (personId) put("handoffs", { id: `${id}/${action.id}`, personId, blockId: id, actionId: action.id, why: purpose, due: null, checkIns: [], status: action.status === "done" ? "done" : "agreed", createdOn: made.createdOn }, at);
        }
    const start = asHour(get("start"));
    if (start !== null && dates.plannedOn) put("slots", { id: `${id}/time`, kind: "block", blockId: id, title: "", day: dates.plannedOn, start, length: minutes(get, at, 60) }, at);
    return id;
  }

  /** An action on its own. Inside a Result it joins that plan. Without one it's a captured thought. */
  function action(row: Raw, where: string) {
    const get = getter(row);
    const into = get("block") === undefined ? undefined : found.blocks.find((one) => one.id === asText(get("block")));
    if (!into) return captured(row, where);
    into.actions.push(...actions([row], where).map((one) => one.action));
  }

  function captured(row: Raw, where: string) {
    const get = getter(row);
    const text = words(get("text"));
    if (!text && !found.own) return skip(where, "It has no words.");
    const dates = { createdOn: day(get, "createdOn", where), plannedOn: day(get, "plannedOn", where) };
    const stated = state(get, where);
    put(
      "thoughts",
      newThought(text, { id: idOf(get, "thoughts", [text, ...Object.values(dates)].join("|")), day: dates.plannedOn, categoryId: categoryOf(get, where), resting: asYes(get("setAside")), createdOn: dates.createdOn ?? dates.plannedOn ?? found.madeOn, ...oldId(get) }),
      where,
      { done: stated === "done", dropped: stated === "dropped", last: latest(Object.values(dates)) },
    );
  }

  function slot(row: Raw, where: string): Slot | null {
    const get = getter(row);
    const title = words(get("name"));
    const on = day(get, "day", where);
    const start = asHour(get("start"));
    const end = asHour(get("end"));
    const blockId = asText(get("block"));
    const known = has("blocks", blockId) ? blockId : null;
    const fixed = /appoint|event|meeting/i.test(asText(get("kind")));
    if (!found.own && !known && !title) return (skip(where, blockId ? "It's time for a Result that isn't in the file." : "It doesn't say what the time is for."), null);
    return {
      id: idOf(get, "slots", [title, blockId, on, start].join("|")),
      kind: fixed || !known ? "appointment" : "block",
      blockId: known,
      title,
      day: on,
      start,
      length: get("minutes") === undefined && end !== null && start !== null && end > start ? end - start : minutes(get, where, 60),
      ...oldId(get),
    };
  }
  const time = (row: Raw, where: string) => {
    const made = slot(row, where);
    if (made) put("slots", made, where);
  };

  function win(row: Raw, where: string) {
    const get = getter(row);
    const text = words(get("text"));
    if (!text && !found.own) return skip(where, "It has no words.");
    const on = day(get, "day", where) ?? day(get, "achievedOn", where) ?? day(get, "createdOn", where);
    if (!on) note(where, "It has no date. It goes on the day the file was made.");
    const block = asText(get("block"));
    put("wins", { id: idOf(get, "wins", `${on}|${text}`), day: on ?? found.madeOn, kind: /moment|magic/i.test(asText(get("kind"))) ? "moment" : "win", text, categoryId: categoryOf(get, where), blockId: has("blocks", block) ? block : null, ...oldId(get) }, where);
  }

  return { found, has, note, skip, category, project, person, block, action, captured, slot, time, win };
}
export type Gatherer = ReturnType<typeof gatherer>;

const oldId = (get: Get) => {
  const id = asText(get("oldId"));
  return id ? { importId: id } : {};
};
