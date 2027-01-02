import { upgrade } from "../data/storage";
import type { Before, Data, Group, Settings, Slot, Thought, Written } from "../data/types";
import type { Found } from "./found";
import type { Raw } from "./names";
import { asDay, asHour, asText } from "./values";

/* What only this app's own files have: weeks, days, and the small things it remembers. They come back as they were. */

const isRow = (value: unknown): value is Raw => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const rows = (value: unknown) => (Array.isArray(value) ? value.filter(isRow) : []);
const ids = (value: unknown) => (Array.isArray(value) ? value.filter((one): one is string => typeof one === "string") : []);

const slotFrom = (row: Raw): Slot => ({
  id: asText(row.id),
  kind: row.kind === "appointment" ? "appointment" : "block",
  blockId: asText(row.blockId) || null,
  title: asText(row.title),
  day: asDay(row.day),
  start: asHour(row.start),
  length: Number(row.length) || 60,
  ...(asText(row.importId ?? row.oldId) && { importId: asText(row.importId ?? row.oldId) }),
});
/** The app fills in whatever an older file doesn't have yet, the same way it does for what it saved itself */
const fillIn = (part: Partial<Record<keyof Data, unknown>>) => upgrade({ blocks: [], ...part });

const written = (value: unknown): Written | undefined => {
  if (!isRow(value)) return undefined;
  const { categoryId, result, purpose, role, actions } = fillIn({ blocks: [{ ...value, actions: rows(value.actions) }] }).blocks[0];
  return { categoryId, result, purpose, role, actions };
};
const thought = (row: Raw): Thought => {
  const [made] = fillIn({ thoughts: [row] }).thoughts;
  const more = written(row.written);
  if (more) made.written = more;
  else delete made.written;
  return made;
};
const group = (row: Raw): Group => {
  const more = written(row.written);
  return { id: asText(row.id), name: asText(row.name), categoryId: asText(row.categoryId), ...(more && { written: more }) };
};
const before = (row: Raw): Before => ({ group: isRow(row.group) ? group(row.group) : null, whole: row.whole === true, at: Number(row.at) || 0, thoughts: rows(row.thoughts).map(thought) });

export function addOwn(found: Found, file: Raw) {
  const from = (list: unknown) => new Map(rows(list).map((row) => [asText(row.id), row]));
  const blocks = from(file.blocks);
  for (const one of found.blocks) {
    const row = blocks.get(one.id) ?? {};
    one.freed = rows(row.freed).map(slotFrom);
    if (isRow(row.before)) one.before = before(row.before);
  }
  const categories = from(file.categories);
  for (const one of found.categories) {
    const more = rows(categories.get(one.id)?.outcomes);
    for (const item of [...one.oneYear, ...one.ninetyDays]) {
      const at = more.findIndex((row) => asText(row.text) === item.text);
      if (at < 0) continue;
      const [{ from: since, gotOn, became }] = more.splice(at, 1);
      if (asDay(since)) item.from = asDay(since)!;
      if (asDay(gotOn)) item.gotOn = asDay(gotOn)!;
      if (isRow(became) && (became.kind === "project" || became.kind === "result")) item.became = { kind: became.kind, id: asText(became.id) };
    }
  }
  const projects = from(file.projects);
  for (const one of found.projects) if (projects.get(one.id)?.resting === true) one.resting = true;
  const thoughts = from(file.captured);
  for (const one of found.thoughts) {
    const row = thoughts.get(one.id) ?? {};
    one.groupId = asText(row.groupId) || null;
    const more = written(row.written);
    if (more) one.written = more;
  }
  const slots = from(file.time);
  for (const one of found.slots) one.kind = slots.get(one.id)?.kind === "appointment" ? "appointment" : "block";

  found.groups = rows(file.groups).map(group);
  found.handoffs = rows(file.handoffs).map((row) => ({
    id: asText(row.id),
    personId: asText(row.personId),
    blockId: asText(row.blockId),
    actionId: asText(row.actionId) || null,
    why: asText(row.why),
    due: asDay(row.due),
    checkIns: rows(row.checkIns).flatMap((check) => {
      const day = asDay(check.day);
      return day ? { id: asText(check.id), day, done: check.done === true } : [];
    }),
    status: row.status === "done" || row.status === "agreed" ? row.status : "asked",
    createdOn: asDay(row.createdOn) ?? found.madeOn,
    ...(asText(row.message) && { message: asText(row.message) }),
    ...(asText(row.thanks) && { thanks: asText(row.thanks) }),
    ...(rows(row.freed).length && { freed: rows(row.freed).map(slotFrom) }),
    ...(row.keepsTime === true && { keepsTime: true }),
  }));
  found.plans = rows(file.savedPlans).map((row) => ({
    id: asText(row.id),
    name: asText(row.name),
    purpose: asText(row.purpose),
    categoryId: asText(row.categoryId),
    createdOn: asDay(row.createdOn) ?? found.madeOn,
    results: rows(row.results).map((one) => ({ result: asText(one.result), purpose: asText(one.purpose), must: one.must === true, actions: rows(one.actions).map((step) => ({ text: asText(step.text), must: step.must === true, minutes: Number(step.minutes) || 30 })) })),
  }));

  const byDay = (value: unknown) => Object.fromEntries(isRow(value) ? Object.entries(value).filter(([day, one]) => asDay(day) && isRow(one)) : []);
  const filled = fillIn({ weeks: byDay(file.weeks), days: byDay(file.days) });
  found.weeks = filled.weeks;
  for (const plan of Object.values(found.weeks)) Object.assign(plan, { blockIds: ids(plan.blockIds), thrive: ids(plan.thrive), ahead: rows(plan.ahead).map((one) => ({ blockId: asText(one.blockId), challenge: asText(one.challenge), backup: asText(one.backup) })) });
  found.days = filled.days;
  for (const plan of Object.values(found.days)) plan.blockIds = ids(plan.blockIds);

  found.words = asText(file.words);
  found.knowsRpm = file.knowsRpm === true;
  found.seen = ids(file.seen);
  found.imports = rows(file.imports).filter((one) => asText(one.id) && asDay(one.on)) as Data["imports"];
  found.settings = settings(file.settings);
}

/** Only values that still make sense, so an edited file can't break the app */
function settings(value: unknown): Partial<Settings> | null {
  if (!isRow(value)) return null;
  const blank = fillIn({}).settings;
  const good: Raw = {};
  for (const [name, usual] of Object.entries(blank)) if (typeof value[name] === typeof usual) good[name] = value[name];
  if (!["full", "light", "off"].includes(String(good.coaching))) delete good.coaching;
  if (!["system", "still"].includes(String(good.motion))) delete good.motion;
  if (!["system", "light", "dark"].includes(String(good.theme))) delete good.theme;
  if (good.photo && !String(good.photo).startsWith("data:image/")) delete good.photo;
  if (isRow(good.reminders)) good.reminders = Object.fromEntries(Object.entries(blank.reminders).map(([name, usual]) => [name, (good.reminders as Raw)[name] ?? usual]));
  return good;
}
