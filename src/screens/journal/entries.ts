import type { Data, Day, Win } from "@/lib/data/types";
import { addDays, daysBetween, format, fromDay, monthOf, toDay } from "@/lib/dates";

/* What the Journal is made of. These only read. */

export type Entry = {
  id: string;
  day: Day;
  kind: Win["kind"] | "result";
  text: string;
  /** Why a reached Result mattered */
  why: string;
  categoryId: string;
  /** Where a reached Result opens */
  from: { block: string } | { project: string } | null;
};
export type JournalDay = { day: Day; entries: Entry[]; learned: string; who: string };

const ORDER = { moment: 0, result: 1, win: 2 };

/** Everything worth remembering, newest day first. A reached Result speaks for itself, so the win that was noted with it isn't said twice. */
export function entriesOf(data: Data): Entry[] {
  const reached = data.blocks.filter((block) => block.achievedOn && block.result.trim());
  const told = new Set(reached.map((block) => block.id));
  return [
    ...data.wins
      .filter((win) => win.text.trim() && !(win.kind === "win" && win.blockId && told.has(win.blockId)))
      .map((win): Entry => ({ id: win.id, day: win.day, kind: win.kind, text: win.text, why: "", categoryId: win.categoryId, from: null })),
    ...reached.map((block): Entry => ({ id: `result-${block.id}`, day: block.achievedOn!, kind: "result", text: block.result, why: block.purpose, categoryId: block.categoryId, from: { block: block.id } })),
    ...data.projects
      .filter((project) => project.achievedOn && project.result.trim())
      .map((project): Entry => ({ id: `project-${project.id}`, day: project.achievedOn!, kind: "result", text: project.result, why: project.purpose, categoryId: project.categoryId, from: { project: project.id } })),
  ].sort((a, b) => b.day.localeCompare(a.day) || ORDER[a.kind] - ORDER[b.kind]);
}

/** The days that have something to tell. The other ones aren't mentioned. */
export function daysOf(data: Data): JournalDay[] {
  const days = new Map<Day, JournalDay>();
  const at = (day: Day) => days.get(day) ?? days.set(day, { day, entries: [], learned: "", who: "" }).get(day)!;
  for (const entry of entriesOf(data)) at(entry.day).entries.push(entry);
  for (const [day, plan] of Object.entries(data.days)) {
    if (plan.learned?.trim()) at(day).learned = plan.learned;
    if (plan.who?.trim()) at(day).who = plan.who;
  }
  return [...days.values()].sort((a, b) => b.day.localeCompare(a.day));
}

/* ---- Looking back ---- */

export type Span = { id: string; name: string; from: Day; to: Day };

/** A season, each year there's something from, and everything */
export function spansOf(days: Day[], now: Day): Span[] {
  const date = fromDay(now);
  const years = [...new Set(days.map((day) => day.slice(0, 4)))].sort().reverse();
  return [
    { id: "season", name: "The last three months", from: toDay(new Date(date.getFullYear(), date.getMonth() - 3, date.getDate())), to: now },
    ...years.map((year) => ({ id: year, name: year, from: `${year}-01-01`, to: `${year}-12-31` })),
    ...(years.length > 1 ? [{ id: "all", name: "All of it", from: "0000-01-01", to: "9999-12-31" }] : []),
  ];
}

/** Takes one from each part of life before it takes a second from any */
export function spread(entries: Entry[], most: number): Entry[] {
  const taken: Entry[] = [];
  for (let round = 0; taken.length < Math.min(most, entries.length); round++)
    for (const part of new Set(entries.map((entry) => entry.categoryId))) {
      const next = entries.filter((entry) => entry.categoryId === part)[round];
      if (next && taken.length < most) taken.push(next);
    }
  return entries.filter((entry) => taken.includes(entry));
}

/** The memory to start with. It's another one tomorrow, and never a judgement about which was best. */
export function opener(entries: Entry[], now: Day): Entry | undefined {
  const good = (kind: Entry["kind"]) => entries.filter((entry) => entry.kind === kind && entry.text.length <= 140);
  const from = [good("moment"), good("result"), good("win"), entries].find((list) => list.length) ?? [];
  return from[Math.floor(fromDay(now).getTime() / 86_400_000) % from.length];
}

/** A month as it happened: a few things in large words, and everything else flowing after them */
export type Chapter = { month: string; name: string; big: Entry[]; rest: Entry[] };
const LARGE = { season: { moment: 3, result: 2 }, year: { moment: 1, result: 1 } };

export function chaptersOf(entries: Entry[], over: "season" | "year"): Chapter[] {
  const told = [...entries].reverse();
  const most = LARGE[over];
  return [...new Set(told.map((entry) => monthOf(entry.day)))].map((month) => {
    const all = told.filter((entry) => monthOf(entry.day) === month);
    const large = new Set([...spread(all.filter((entry) => entry.kind === "moment"), most.moment), ...spread(all.filter((entry) => entry.kind === "result"), most.result)]);
    // Something told at length needs its own room, while there is room
    if (over === "season") all.forEach((entry) => entry.text.length > 200 && large.add(entry));
    // A quiet month with only wins still gets its large words
    if (!large.size) spread(all, 2).forEach((entry) => large.add(entry));
    return { month, name: format(`${month}-01`, { month: "long" }), big: all.filter((entry) => large.has(entry)), rest: all.filter((entry) => !large.has(entry)) };
  });
}

/** Three memories from every year, from its beginning, its middle and its end. Magic moments before anything else. */
export function yearsOf(entries: Entry[]): { year: string; some: Entry[]; more: number }[] {
  const told = [...entries].reverse();
  return [...new Set(told.map((entry) => entry.day.slice(0, 4)))].map((year) => {
    const all = told.filter((entry) => entry.day.startsWith(year));
    const moments = all.filter((entry) => entry.kind === "moment");
    const from = moments.length >= 3 ? moments : all;
    const some = from.length <= 3 ? from : [1, 3, 5].map((sixth) => from[Math.floor((from.length * sixth) / 6)]);
    return { year, some, more: all.length - some.length };
  });
}

const daysIn = (data: Data, span: Span) => Object.keys(data.days).filter((day) => day >= span.from && day <= span.to).sort();

/** What they learned, spread over the whole time, each said once */
export function learnedOf(data: Data, span: Span, most = 6): { day: Day; text: string }[] {
  const said = daysIn(data, span)
    .map((day) => ({ day, text: data.days[day].learned?.trim() ?? "" }))
    .filter((one, i, all) => one.text && all.findIndex((other) => other.text === one.text) === i);
  return said.length <= most ? said : Array.from({ length: most }, (_, i) => said[Math.round((i * (said.length - 1)) / (most - 1))]);
}

/** Who someone was, in their own words, each said once. Of very many, the ones they said most. */
export function whoOf(data: Data, span: Span, most = 12): string[] {
  const times = new Map<string, { word: string; n: number }>();
  for (const day of daysIn(data, span))
    for (const word of (data.days[day].who ?? "").split(",").map((one) => one.trim()).filter(Boolean)) {
      const known = times.get(word.toLowerCase());
      if (known) known.n++;
      else times.set(word.toLowerCase(), { word, n: 1 });
    }
  const all = [...times.values()];
  const often = new Set([...all].sort((a, b) => b.n - a.n).slice(0, most));
  return all.filter((one) => often.has(one)).map((one) => one.word);
}

/** "Today", "Yesterday", "December 12". The year is only said when it could be mistaken for another. */
export function dateOf(day: Day, now: Day, year = daysBetween(day, now) >= 300): string {
  if (day === now) return "Today";
  if (day === addDays(now, -1)) return "Yesterday";
  return format(day, { month: "long", day: "numeric", year: year ? "numeric" : undefined });
}
/** The same, for the middle of a sentence */
export const onDate = (day: Day, now: Day) => {
  const name = dateOf(day, now);
  return name === "Today" || name === "Yesterday" ? name.toLowerCase() : `on ${name}`;
};
