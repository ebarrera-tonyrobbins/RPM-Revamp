import { upgrade } from "../data/storage";
import { exportAll } from "./export";
import { FORMAT, FORMAT_VERSION, THIS_APP } from "./format";
import { gatherer, words, type Gatherer } from "./gather";
import type { Found } from "./found";
import { getter, LISTS, type Raw } from "./names";
import { addOwn } from "./own";
import { asDay, asText, plain } from "./values";

/** The file is newer than this version of the app */
export class TooNew extends Error {}
/** It's JSON, but none of it looks like plans */
export class NoPlans extends Error {}

const isRow = (value: unknown): value is Raw => Boolean(value) && typeof value === "object" && !Array.isArray(value);
/** Said once about the file itself. They aren't plans. */
const ABOUT = ["format", "version", "app", "madeon", "exportedon", "exportedat", "vision", "purpose", "person", "user", "weeks", "days", "words", "knowsrpm", "seen", "imports", "settings", "sample", "comment", "timezone"];

/** What one of each is called, when we say where something was */
const ONE: [list: string, name: string, add: keyof Gatherer][] = [
  ["categories", "Category", "category"],
  ["people", "Person", "person"],
  ["projects", "Project", "project"],
  ["blocks", "Result", "block"],
  ["actions", "Action", "action"],
  ["time", "Time", "time"],
  ["captured", "Captured item", "captured"],
  ["wins", "Win", "win"],
];

export function readJson(value: unknown): Found {
  // A copy of what the app saved itself, like the one it offers when something went wrong
  if (isRow(value) && value.version === 3 && Array.isArray(value.blocks) && isRow(value.settings) && Array.isArray(value.slots)) return readJson(JSON.parse(exportAll(upgrade(value)).text));
  const file: Raw = Array.isArray(value) ? { blocks: value } : isRow(value) ? value : {};
  const lists = new Map<string, unknown>();
  const unknown: string[] = [];
  for (const [name, inside] of Object.entries(file)) {
    const list = Object.entries(LISTS).find(([, names]) => names.includes(plain(name)))?.[0];
    if (list && (Array.isArray(inside) || isRow(inside))) lists.set(list, [...rowsOf(lists.get(list)), ...rowsOf(inside)]);
    else if (!ABOUT.includes(plain(name)) && inside && typeof inside === "object" && Object.keys(inside).length) unknown.push(name);
  }
  if (!lists.size) {
    // Some apps put everything one level down
    const inner = Object.entries(file).find(([, one]) => isRow(one) && Object.keys(one).some((name) => Object.values(LISTS).some((names) => names.includes(plain(name)))));
    if (inner) return readJson(inner[1]);
    throw new NoPlans();
  }
  if (file.format === FORMAT && Number(file.version) > FORMAT_VERSION) throw new TooNew();
  const own = file.format === FORMAT && file.app === THIS_APP;
  const gather = gatherer({ own, madeOn: asDay(file.madeOn ?? file.exportedOn ?? file.exportedAt) });
  const { found } = gather;
  found.vision = words(file.vision, "\n");
  found.purpose = words(file.purpose, "\n");
  const who = file.person ?? file.user;
  found.name = isRow(who) ? words(getter(who)("name")) : asText(who);

  for (const [list, name, add] of ONE)
    rowsOf(lists.get(list)).forEach((row, i) => {
      const where = `${name} ${i + 1}`;
      if (isRow(row)) (gather[add] as (row: Raw, where: string) => unknown)(row, where);
      else if (typeof row === "string" && row.trim() && list !== "time") (gather[add] as (row: Raw, where: string) => unknown)({ [list === "captured" || list === "wins" || list === "actions" ? "text" : "name"]: row }, where);
      else gather.skip(where, "It isn't written in a way we can read.");
    });
  if (own) addOwn(found, file);
  else for (const list of ["groups", "handoffs", "savedPlans"]) if (rowsOf(lists.get(list)).length) unknown.push(list);
  if (unknown.length) gather.note("Other parts", `We don't have a place for ${new Intl.ListFormat("en-US").format(unknown.slice(0, 6).map((name) => `“${name}”`))}, so ${unknown.length === 1 ? "it stays" : "they stay"} in your file.`);
  return found;
}

/** A list, or things kept under their ids */
const rowsOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : isRow(value) ? Object.entries(value).map(([id, one]) => (isRow(one) ? { id, ...one } : one)) : []);
