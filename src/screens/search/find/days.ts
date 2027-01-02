import type { Day } from "@/lib/data/types";
import { addDays, addMonths, daysBetween, fromDay, mondayOf, toDay } from "@/lib/dates";
import { plain } from "./match";

/* "next Tuesday", "March 3", "in two weeks": words that mean a day, a week or a month */

export type When = { span: "day" | "week" | "month"; day: Day };

const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
/** "tue", "tues" and "tuesday" are all Tuesday, and so is a word somebody hasn't finished typing */
const nth = (names: string[], text = "", least = 3) => (text.length >= least ? names.findIndex((name) => name.startsWith(text)) : -1);
const number = (text: string) => (/^\d+$/.test(text) ? Number(text) : text === "a" ? 1 : NUMBERS.indexOf(text));

/** A date only if it exists: there's no February 30 */
function real(year: number, month: number, date: number): Day[] {
  const made = new Date(year, month, date);
  return made.getMonth() === month && made.getDate() === date ? [toDay(made)] : [];
}
/** Without a year it's the nearest one, and then the other side: December 30 is three days ago, and it's also next winter */
function near(now: Day, month: number, date: number): Day[] {
  const year = fromDay(now).getFullYear();
  return [year - 1, year, year + 1]
    .flatMap((one) => real(one, month, date))
    .sort((a, b) => Math.abs(daysBetween(now, a)) - Math.abs(daysBetween(now, b)))
    .slice(0, 2);
}
const days = (list: Day[]): When[] => [...new Set(list)].map((day) => ({ span: "day", day }));

/** What the words mean, best guess first. Nothing when they aren't a day. */
export function whenOf(text: string, now: Day): When[] {
  const said = plain(text)
    .replace(/(\d)(st|nd|rd|th)\b/g, "$1")
    .replace(/,|\bof\b/g, " ")
    .replace(/^\s*(go to|open|show me|show|plan|on|the)\s+/, "")
    .trim()
    .split(/\s+/);
  const [a, b, c] = said;
  const line = said.join(" ");
  const monday = mondayOf(now);

  if (line === "today" || line === "tonight") return days([now]);
  if (a.length > 3 && !b && "tomorrow".startsWith(a)) return days([addDays(now, 1)]);
  if (a.length > 3 && !b && "yesterday".startsWith(a)) return days([addDays(now, -1)]);

  const turn = { next: 1, this: 0, last: -1 }[a];
  if (turn !== undefined && b && !c) {
    if ("week".startsWith(b)) return [{ span: "week", day: addDays(monday, turn * 7) }];
    if (b.length > 1 && "month".startsWith(b)) return [{ span: "month", day: addMonths(now, turn) }];
    const weekday = nth(WEEKDAYS, b, 2);
    if (weekday < 0) return [];
    const inWeek = addDays(monday, weekday);
    // Some people say "next Friday" for this Friday. Both are there, with their dates.
    if (turn > 0) return days([addDays(inWeek, 7), ...(inWeek > now ? [inWeek] : [])]);
    if (turn < 0) return days([addDays(inWeek, -7), ...(inWeek < now ? [inWeek] : [])]);
    return days([inWeek]);
  }

  const weekday = b ? -1 : nth(WEEKDAYS, a);
  if (weekday >= 0) {
    const inWeek = addDays(monday, weekday);
    return days([inWeek < now ? addDays(inWeek, 7) : inWeek]);
  }

  // in 3 days, 3 weeks ago
  const [count, unit] = a === "in" ? [b, c] : c === "ago" ? [a, b] : ["", ""];
  if (count && unit && number(count) >= 0) {
    const way = a === "in" ? number(count) : -number(count);
    if (/^days?$/.test(unit)) return days([addDays(now, way)]);
    if (/^weeks?$/.test(unit)) return days([addDays(now, way * 7)]);
    return [];
  }

  const iso = line.match(/^(\d{4})-(\d\d?)-(\d\d?)$/);
  if (iso) return days(real(+iso[1], +iso[2] - 1, +iso[3]));
  const slashed = line.match(/^(\d\d?)\/(\d\d?)(?:\/(\d{2}|\d{4}))?$/);
  if (slashed) {
    const [month, date, year] = [+slashed[1] - 1, +slashed[2], slashed[3] && +slashed[3] + (slashed[3].length === 2 ? 2000 : 0)];
    return days(year ? real(year, month, date) : near(now, month, date));
  }

  // March 3, 3 March, March 3 2027, March
  const [name, date] = nth(MONTHS, a) >= 0 ? [a, b] : [b, a];
  const month = nth(MONTHS, name);
  if (month < 0 || said.length > 3) return [];
  if (!date) {
    const [closest] = near(now, month, 1);
    return [{ span: "month", day: closest }];
  }
  if (!/^\d\d?$/.test(date)) return [];
  if (c) return /^\d{4}$/.test(c) ? days(real(+c, month, +date)) : [];
  return days(near(now, month, +date));
}
