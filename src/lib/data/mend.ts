import { emptyData, newAction, newBlock, newCategory, newDay, newId, newProject, newThought, newWeek } from "./make";
import { today } from "../dates";
import { LIFE_COLORS, type Data, type Group, type Handoff, type Person, type SavedPlan, type Slot, type Win } from "./types";

/*
 * Makes sure what was saved has the shape the screens expect. Older saves get what was added since.
 * Something damaged loses only the part that can't be read, never everything around it.
 */

type Raw = Record<string, unknown>;
type Fix = (value: unknown) => unknown;

const isRaw = (value: unknown): value is Raw => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const isDay = (value: unknown) => typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value) && !Number.isNaN(Date.parse(value));
/** Wherever these names appear, they hold a day */
const DAYS = new Set(["day", "by", "on", "due", "from", "gotOn", "doneOn", "achievedOn", "createdOn", "plannedOn", "closedOn", "lastSeen"]);

/** Returns the data, and whether something in it was damaged and had to be left out */
export function mend(saved: unknown): { data: Data; damaged: boolean } {
  let damaged = false;
  const broken = <T>(instead: T) => {
    damaged = true;
    return instead;
  };

  /** One thing with the same fields as a blank one. Fields it doesn't know stay as they are. */
  const like = <T extends object>(blank: T, one: unknown, fixes: Partial<Record<string, Fix>> = {}): T => {
    const from = isRaw(one) ? one : broken({});
    const made = { ...blank, ...from } as Raw;
    for (const key of new Set([...Object.keys(blank), ...Object.keys(fixes), ...Object.keys(from)])) {
      const value = made[key];
      const base = (blank as Raw)[key];
      const fix = fixes[key];
      if (value === undefined) {
        if (base === undefined) delete made[key];
        else made[key] = base;
      } else if (fix) made[key] = fix(value);
      else if (DAYS.has(key)) {
        if (value !== null || (base !== null && base !== undefined)) made[key] = isDay(value) ? value : broken(base);
        if (made[key] === undefined) delete made[key];
      } else if (base === undefined) continue;
      else if (base === null) made[key] = value === null || typeof value === "string" ? value : broken(null);
      else if (typeof base === "string") made[key] = typeof value === "string" ? value : typeof value === "number" ? broken(String(value)) : broken(base);
      else if (typeof base === "number") made[key] = typeof value === "number" && Number.isFinite(value) ? value : broken(base);
      else if (typeof base === "boolean") made[key] = typeof value === "boolean" ? value : broken(base);
      else if (Array.isArray(base)) made[key] = texts(value);
    }
    return made as T;
  };
  const list =
    <T>(each: (one: unknown) => T) =>
    (value: unknown): T[] => {
      if (!Array.isArray(value)) return broken([]);
      const good = value.filter(isRaw);
      if (good.length < value.length) broken(null);
      return good.map(each);
    };
  const texts = (value: unknown): string[] => {
    if (!Array.isArray(value)) return broken([]);
    const good = value.filter((one): one is string => typeof one === "string");
    return good.length < value.length ? broken(good) : good;
  };
  const byDay =
    <T>(each: (one: unknown) => T) =>
    (value: unknown): Record<string, T> =>
      isRaw(value) ? Object.fromEntries(Object.entries(value).flatMap(([day, one]) => (isDay(day) && isRaw(one) ? [[day, each(one)]] : broken([])))) : broken({});
  const one =
    <T extends string>(...all: readonly T[]) =>
    (value: unknown): T => (all.includes(value as T) ? (value as T) : broken(all[0]));
  const maybe =
    <T>(each: (value: unknown) => T, none: null | undefined = null) =>
    (value: unknown): T | null | undefined => (value === null || value === undefined ? none : isRaw(value) || Array.isArray(value) ? each(value) : broken(none));
  const words = (value: unknown) => (typeof value === "string" ? value : broken(""));

  const minutes = (value: unknown) => (value === null || (typeof value === "number" && Number.isFinite(value)) ? value : broken(null));
  const action = (value: unknown) => like(newAction(""), value, { status: one("open", "done", "progress", "leveraged", "notNeeded", "carried") });
  const actions = list(action);
  const slot = (value: unknown): Slot => like<Slot>({ id: newId(), kind: "block", blockId: null, title: "", day: null, start: null, length: 60 }, value, { kind: one("block", "appointment"), start: minutes });
  const slots = list(slot);
  const written = maybe((value) => like({ categoryId: "", result: "", purpose: "", role: "", actions: [] }, value, { actions }), undefined);
  const group = (value: unknown): Group => like<Group>({ id: newId(), name: "", categoryId: "" }, value, { written });
  const thought = (value: unknown) => like(newThought(""), value, { written });
  const before = maybe((value) => like({ group: null, whole: false, at: 0, thoughts: [] }, value, { group: maybe(group), thoughts: list(thought) }), undefined);
  const became = maybe((value) => value, undefined);
  const items = list((value) => like({ id: newId(), text: "" }, value, { became }));

  if (!isRaw(saved) || !("blocks" in saved || "categories" in saved || "thoughts" in saved)) throw new Error("Not RPM data");
  const data = like<Data>(emptyData(), saved, {
    settings: (value) =>
      like(emptyData().settings, value, {
        coaching: one("full", "light", "off"),
        motion: one("system", "still"),
        theme: one("system", "light", "dark"),
        reminders: (inside) => like(emptyData().settings.reminders, inside),
      }),
    blocks: list((value) => like(newBlock(), value, { actions, freed: slots, before })),
    categories: list((value) => like(newCategory(), value, { area: one("Personal", "Professional"), color: one(...LIFE_COLORS), roles: items, thrive: items, resources: items, oneYear: items, ninetyDays: items })),
    projects: list((value) => like(newProject(), value, { ideas: actions })),
    groups: list(group),
    thoughts: list(thought),
    slots,
    weeks: byDay((value) => like(newWeek(), value, { ahead: list((inside) => like({ blockId: "", challenge: "", backup: "" }, inside)) })),
    days: byDay((value) =>
      like(newDay(), value, {
        before: maybe(slots),
        closing: maybe((inside) => like({ blockIds: [], before: null, slots: [], added: [], actions: [], thoughts: [] }, inside, { before: maybe(slots), slots })),
      }),
    ),
    wins: list((value) => like<Win>({ id: newId(), day: today(), kind: "win", text: "", categoryId: "", blockId: null }, value, { kind: one("win", "moment") })),
    people: list((value) => like<Person>({ id: newId(), name: "" }, value)),
    handoffs: list((value) =>
      like<Handoff>({ id: newId(), personId: "", blockId: "", actionId: null, why: "", due: null, checkIns: [], status: "asked", createdOn: today() }, value, {
        checkIns: list((inside) => like({ id: newId(), day: today(), done: false }, inside)),
        status: one("asked", "agreed", "done"),
        freed: slots,
        message: words,
        thanks: words,
      }),
    ),
    plans: list((value) =>
      like<SavedPlan>({ id: newId(), name: "", purpose: "", categoryId: "", results: [], createdOn: today() }, value, {
        results: list((inside) => like({ result: "", purpose: "", must: false, actions: [] }, inside, { actions: list((way) => like({ text: "", must: false, minutes: 30 }, way)) })),
      }),
    ),
    imports: list((value) => like({ id: newId(), on: today(), source: "", count: 0 }, value)),
  });
  return { data, damaged };
}

/** Fills in anything an older save doesn't have yet */
export const upgrade = (saved: unknown): Data => mend(saved).data;
