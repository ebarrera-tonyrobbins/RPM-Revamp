import { plain } from "./values";

/*
 * Every name we accept for a field, in JSON and as a column in a table. The first one is the name in our own format.
 * Capitals, spaces, accents and signs don't matter: "Completed On", "completed_on" and "completedOn" are the same.
 */
export const NAMES = {
  id: ["id", "uuid", "guid", "key", "block id", "category id number", "external id"],
  oldId: ["old id"],
  name: ["name", "title", "label", "full name", "display name", "person"],
  result: ["result", "results", "outcome", "ultimate outcome", "desired result", "specific result", "what do I really want", "what do I want", "what", "goal", "objective", "block", "block name", "rpm block", "title", "name", "resultado", "ergebnis", "résultat"],
  purpose: ["purpose", "why", "why do I want it", "why is it a must", "reason", "reasons", "my purpose", "ultimate purpose", "proposito", "warum", "pourquoi"],
  role: ["role", "roles", "identity"],
  actions: ["actions", "massive action plan", "map", "action plan", "plan", "action items", "actionItems", "tasks", "steps", "acciones"],
  action: ["action", "action item", "task", "action name", "action text", "step"],
  category: ["category", "category id", "category name", "categories", "area of life", "life area", "part of life", "categoria", "kategorie", "catégorie"],
  project: ["project", "project id", "project name", "projects"],
  by: ["by", "due", "due date", "due on", "deadline", "target date", "complete by"],
  must: ["must", "musts", "is must", "starred", "star", "priority", "is priority"],
  status: ["status", "state", "action status", "completed", "is completed", "complete", "is complete", "done", "is done", "achieved", "checked"],
  achievedOn: ["achieved on", "completed on", "completed at", "completion date", "date completed", "completed date", "finished on", "done on", "achieved", "complete date"],
  createdOn: ["created on", "created at", "created", "date created", "creation date", "start date"],
  plannedOn: ["planned on", "planned for", "week", "week of", "planned week", "date", "day", "scheduled for", "scheduled on", "scheduled date", "plan date"],
  minutes: ["minutes", "duration", "estimated time", "estimate", "total time", "time needed", "length", "how long", "action minutes"],
  hours: ["hours", "duration hours"],
  start: ["start", "start time", "starts at", "begins", "begin", "from"],
  end: ["end", "end time", "ends at", "until", "to"],
  day: ["day", "date", "on", "scheduled for", "scheduled on", "start", "start date", "starts at"],
  person: ["person", "person id", "leverage", "leveraged to", "leveraged by", "who", "assigned to", "assignee", "delegated to"],
  setAside: ["set aside", "resting", "on hold", "someday"],
  archived: ["archived", "is archived", "put away"],
  text: ["text", "title", "name", "action", "description", "content", "note", "task"],
  color: ["color", "colour", "category color"],
  area: ["area", "type", "kind", "side"],
  vision: ["vision", "ultimate vision"],
  roles: ["roles", "role", "identities"],
  thrive: ["thrive", "3 to thrive", "three to thrive", "focus"],
  resources: ["resources"],
  oneYear: ["one year", "one year outcomes", "one year goals", "1 year", "annual outcomes", "yearly goals"],
  ninetyDays: ["ninety days", "90 days", "90 day outcomes", "90 day goals", "quarterly outcomes", "quarterly goals"],
  ideas: ["ideas", "captured", "notes"],
  kind: ["kind", "type"],
  block: ["block", "block id", "result id", "result"],
} as const;
export type Field = keyof typeof NAMES;

const KNOWN = Object.fromEntries(Object.entries(NAMES).map(([field, names]) => [field, names.map(plain)])) as Record<Field, string[]>;

export type Raw = Record<string, unknown>;
/** Finds a value by any of its names. The order of the names decides when there are several. */
export type Get = (field: Field) => unknown;
export function getter(row: Raw): Get {
  const byName = new Map(Object.entries(row).map(([name, value]) => [plain(name), value]));
  return (field) => {
    for (const name of KNOWN[field]) {
      const value = byName.get(name);
      if (value !== undefined && value !== null && value !== "") return value;
    }
    return undefined;
  };
}

/** Which fields the columns of a table are. The best name wins, and each field is used once. */
const COLUMNS: Field[] = ["id", "result", "purpose", "role", "actions", "action", "category", "project", "by", "must", "status", "achievedOn", "createdOn", "plannedOn", "minutes", "hours", "start", "person", "setAside"];
export function columnsOf(cells: string[]): (Field | null)[] {
  const found: (Field | null)[] = cells.map(() => null);
  const names = cells.map(plain);
  const ranked = COLUMNS.flatMap((field) => KNOWN[field].map((name, rank) => ({ field, name, rank }))).sort((a, b) => a.rank - b.rank);
  for (const { field, name } of ranked) {
    const at = names.indexOf(name);
    if (at >= 0 && found[at] === null && !found.includes(field)) found[at] = field;
  }
  return found;
}

/** What the sections of a file can be called */
export const LISTS: Record<string, string[]> = Object.fromEntries(
  Object.entries({
    categories: ["categories", "areas", "life areas"],
    projects: ["projects"],
    people: ["people", "persons", "contacts", "leverage people"],
    blocks: ["blocks", "rpm blocks", "results", "outcomes"],
    actions: ["actions", "action items", "tasks"],
    time: ["time", "block time", "calendar", "slots", "schedule", "events", "appointments"],
    captured: ["captured", "capture", "captures", "capture items", "thoughts", "inbox"],
    wins: ["wins", "celebrations", "journal", "magic moments", "achievements", "history"],
    groups: ["groups"],
    handoffs: ["handoffs"],
    savedPlans: ["saved plans", "pathways to power"],
  }).map(([list, names]) => [list, names.map(plain)]),
);
