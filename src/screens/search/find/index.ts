import { blocksOn, nameOfBlock, weekPlan } from "@/lib/data/select";
import type { Data, Day } from "@/lib/data/types";
import { addDays, format, fromDay } from "@/lib/dates";
import { captureIn, placesAndActions } from "./actions";
import { whenOf, type When } from "./days";
import { answers } from "./answers";
import { makeIndex, search, type Index } from "./match";
import { dayWords, thingsIn, type Thing } from "./things";

/* Everything in one place: the index of what there is, and what to show for what someone typed */

export type { Act, Thing } from "./things";
export type Finder = { index: Index<Thing>; data: Data; now: Day };

export const makeFinder = (data: Data, now: Day, dark = false): Finder => ({ index: makeIndex([...placesAndActions(now, dark), ...answers(), ...thingsIn(data, now)]), data, now });

const MOST = 24;
const ASKING = /^\s*(what|why|how|who|when|where|can|should|do|does|is)\b/i;
/** Actions of a Result that's already in the list would only repeat it. A few are enough to show there are more. */
const PER_RESULT = 3;

export function find({ index, data, now }: Finder, text: string): Thing[] {
  const asking = ASKING.test(text);
  const found = search(index, text)
    .map(({ entry, score }) => ({ thing: entry, score: score + (asking && entry.kind === "Learn RPM" ? 0.4 : 0) }))
    .sort((a, b) => b.score - a.score);
  const shown = new Map<string, number>();
  const things: Thing[] = [];
  for (const { thing } of found) {
    if (thing.act.do === "result") {
      const count = shown.get(thing.act.id) ?? 0;
      if (count >= PER_RESULT) continue;
      shown.set(thing.act.id, count + 1);
    }
    if (things.push(thing) === MOST) break;
  }
  const days = whenOf(text, now).map((when) => dayThing(data, when, now));
  // "mar" can be a name that isn't finished. "March" or "3/3" is a date.
  const sure = /\d/.test(text) || text.trim().length > 3;
  const kept = captureIn(text);
  return [...(kept ? [captureThing(kept)] : []), ...(sure ? days : []), ...things, ...(sure ? [] : days)];
}

/** Keeps the words as a thought. Offered whenever someone typed something, and the only thing when nothing was found. */
export const captureThing = (text: string): Thing => ({ id: "keep", kind: "", icon: "plus", title: `Capture “${text.trim()}”`, line: "It waits for your weekly plan", act: { do: "capture", text: text.trim() } });

function dayThing(data: Data, { span, day }: When, now: Day): Thing {
  if (span === "month") return { id: `month-${day}`, kind: "Month", icon: "week", title: format(day, { month: "long", year: "numeric" }), line: "The whole month on the calendar", act: { do: "go", path: `/week/calendar?view=month&day=${day}` } };
  if (span === "week") {
    const top = weekPlan(data, day).thrive.flatMap((id) => data.blocks.filter((block) => block.id === id).map(nameOfBlock));
    return { id: `week-${day}`, kind: "Week", icon: "week", title: weekWords(day, now), line: top.join(", ") || "Nothing planned yet", act: { do: "go", path: `/week?day=${day}` } };
  }
  const names = blocksOn(data, day).map(nameOfBlock);
  const times = data.slots.filter((slot) => slot.day === day && slot.kind === "appointment" && slot.title.trim()).map((slot) => slot.title);
  return { id: `day-${day}`, kind: "Day", icon: "today", title: day === now ? `Today, ${dayWords(day, now)}` : dayWords(day, now), line: [...names, ...times].join(", ") || (day < now ? "Nothing was planned" : "Nothing planned yet"), act: { do: "go", path: `/today?day=${day}` } };
}

const weekWords = (monday: Day, now: Day) => {
  const last = addDays(monday, 6);
  const same = monday.slice(0, 7) === last.slice(0, 7);
  const year = fromDay(last).getFullYear() === fromDay(now).getFullYear() ? "" : `, ${fromDay(last).getFullYear()}`;
  return `The week of ${format(monday, { month: "long", day: "numeric" })} to ${format(last, same ? { day: "numeric" } : { month: "long", day: "numeric" })}${year}`;
};

export type Part = { label: string; /** The label doesn't say what each one is */ mixed?: boolean; things: Thing[] };
/** Before someone types: what they opened lately, or else what matters this week */
export function atHand({ index, data, now }: Finder, lately: string[]): Part[] {
  const byId = new Map(index.entries.map((entry) => [entry.id, entry]));
  const pick = (ids: string[]) => ids.flatMap((id) => byId.get(id) ?? []);
  const recent = pick(lately).slice(0, 5);
  const top = pick(weekPlan(data, now).thrive.map((id) => `result-${id}`)).filter((one) => !recent.includes(one));
  const places = pick(recent.length || top.length ? ["/week/calendar", "/leverage", "/learn"] : ["capture", "/week", "/life", "/learn", "/settings"]);
  return [
    { label: "Opened lately", mixed: true, things: recent },
    { label: "This week's top Results", things: recent.length > 3 ? [] : top },
    { label: recent.length || top.length ? "Places" : "Good places to start", things: places },
  ].filter((part) => part.things.length);
}
