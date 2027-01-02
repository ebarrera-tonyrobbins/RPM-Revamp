import { parseTable } from "./csv";
import { gatherer } from "./gather";
import type { Found } from "./found";
import { columnsOf, type Field, type Raw } from "./names";
import { asText, orderOf, plain } from "./values";

/** Nothing in the first lines names a column we know. These are the names that are there. */
export class NoColumns extends Error {
  constructor(public names: string[]) {
    super("No known columns");
  }
}

const DATES: Field[] = ["by", "achievedOn", "createdOn", "plannedOn", "status"];
/** What says which Result a line belongs to. The rest of the line is about one action. */
const ABOUT: Field[] = ["id", "category", "project", "result", "purpose", "createdOn", "plannedOn"];

/**
 * A table of blocks. Either one line for each Result with its plan in one cell, or one line for each action,
 * with the Result repeated or left blank on the lines after the first.
 */
export function readTable(text: string): Found {
  const { lines, broken } = parseTable(text);
  // Some exports start with a title or a date before the real first line
  const starts = lines.slice(0, 15).map((line) => columnsOf(line.cells));
  const good = starts.map((fields) => fields.filter((field) => field === "result" || field === "purpose" || field === "action" || field === "actions").length * 10 + fields.filter(Boolean).length);
  const first = good.indexOf(Math.max(...good));
  if (!lines.length || good[first] < 10) throw new NoColumns((lines[0]?.cells ?? []).filter(Boolean).slice(0, 8));

  const fields = starts[first];
  const at = (field: Field) => fields.indexOf(field);
  const body = lines.slice(first + 1);
  const gather = gatherer({ order: orderOf(body.flatMap((line) => DATES.flatMap((field) => (at(field) < 0 ? [] : (line.cells[at(field)] ?? ""))))) });
  const unused = lines[first].cells.filter((name, i) => name && !fields[i] && body.some((line) => line.cells[i]));
  if (unused.length) gather.note("Columns", `We don't have a place for ${new Intl.ListFormat("en-US").format(unused.map((name) => `“${name}”`))}, so ${unused.length === 1 ? "it stays" : "they stay"} in your file.`);
  for (const line of broken) gather.note(`Line ${line}`, "A quotation mark there never closes. We read the line as it is, so have a look at it.");

  const perAction = at("action") >= 0;
  type Group = { row: Raw; where: string; key: string; actions: Raw[] };
  const groups: Group[] = [];
  for (const { at: number, cells } of body) {
    const where = `Line ${number}`;
    const row: Raw = {};
    fields.forEach((field, i) => field && cells[i] && (row[field] = cells[i]));
    if (!Object.keys(row).length) {
      gather.skip(where, "It has nothing in the columns we know.");
      continue;
    }
    if (fields.length > 2 && cells.length > fields.length && cells.slice(fields.length).some(Boolean)) gather.note(where, "It has more cells than there are columns. A comma inside the text may have split it, so have a look at it.");
    if (!perAction) {
      gather.block(row, where);
      continue;
    }
    const last = groups.at(-1);
    const { action, minutes, hours, must, status, person, achievedOn, ...about } = row;
    const key = ABOUT.map((field) => plain(asText(row[field]))).join("|");
    const named = asText(row.result) || asText(row.purpose);
    const step: Raw | null = action ? { text: action, minutes, hours, must, status, person, achievedOn } : null;
    const same = last && (row.id && last.row.id ? row.id === last.row.id : key === last.key);
    const goesOn = last && !named && !row.id && (!row.category || row.category === last.row.category);
    if (step && (same || goesOn)) last!.actions.push(step);
    else if (!named && step) gather.captured({ ...about, ...step, category: row.category }, where);
    // Without an action, what's on the line is about the Result itself
    else groups.push({ row: step ? about : row, where, key, actions: step ? [step] : [] });
  }
  for (const { row, where, actions } of groups) gather.block({ ...row, actions: [...(Array.isArray(row.actions) ? row.actions : []), ...actions] }, where);
  return gather.found;
}
