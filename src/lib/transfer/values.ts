import type { Day, LifeColor, Status } from "../data/types";
import { toDay } from "../dates";

/* Reads single values, whatever way another app or a spreadsheet wrote them. null means it couldn't be understood. */

/** "Completed On", "completed_on" and "completedOn" are the same name. So are names with and without accents. */
export const plain = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

export const asText = (value: unknown): string => (typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : typeof value === "number" || typeof value === "boolean" ? String(value) : "");

const YES = ["yes", "y", "true", "1", "x", "done", "complete", "completed", "must", "high", "on", "si", "sí", "oui", "ja", "sim", "✓", "✔", "★", "*", "☑", "[x]"];
export const asYes = (value: unknown) => value === true || (typeof value === "number" && value > 0) || YES.includes(asText(value).toLowerCase());

/** 3/11/2024 is March 11 in one country and November 3 in another */
export type Order = "month" | "day";
/** Looks at every date in a file. One 25/3 is enough to know the day comes first. */
export function orderOf(dates: string[]): Order {
  const pairs = dates.flatMap((text) => /^\s*(\d{1,2})[/-](\d{1,2})[/-]\d{2,4}/.exec(text)?.slice(1, 3).map(Number) as [number, number] | undefined ?? []);
  const firsts = pairs.filter((_, i) => i % 2 === 0);
  return firsts.some((n) => n > 12) ? "day" : "month";
}

function valid(year: number, month: number, day: number): Day | null {
  const full = year < 100 ? 2000 + year : year;
  const date = new Date(full, month - 1, day);
  return full >= 1970 && full <= 2200 && date.getMonth() === month - 1 && date.getDate() === day ? toDay(date) : null;
}
/** How spreadsheets count days */
const sheetDay = (n: number) => toDay(new Date(1899, 11, 30 + Math.floor(n)));

export function asDay(value: unknown, order: Order = "month"): Day | null {
  if (value instanceof Date) return toDay(value);
  const text = asText(value);
  if (!text) return null;
  if (/^\d+(\.\d+)?$/.test(text)) {
    const n = Number(text);
    if (n > 20_000 && n < 80_000) return sheetDay(n);
    if (/^(19|20)\d{6}$/.test(text)) return valid(+text.slice(0, 4), +text.slice(4, 6), +text.slice(6));
    if (n > 1e8 && n < 1e10) return toDay(new Date(n * 1000));
    if (n > 1e11 && n < 1e13) return toDay(new Date(n));
    return null;
  }
  const iso = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T ](.+))?$/.exec(text);
  if (iso) {
    const day = valid(+iso[1], +iso[2], +iso[3]);
    // A moment in another time zone is the day it was where the person lives. Midnight sharp only means a date.
    if (day && iso[4] && /(z|[+-]\d\d:?\d\d)$/i.test(iso[4]) && !/^00:00(:00(\.0+)?)?z$/i.test(iso[4])) {
      const moment = new Date(text);
      if (!Number.isNaN(moment.getTime())) return toDay(moment);
    }
    return day;
  }
  const short = /^(\d{1,2})([/.-])(\d{1,2})[/.-](\d{2,4})\b/.exec(text);
  if (short) {
    const [first, second, year] = [+short[1], +short[3], +short[4]];
    const dayFirst = short[2] === "." || order === "day" ? first <= 31 && second <= 12 : first > 12;
    return dayFirst ? valid(year, second, first) : valid(year, first, second);
  }
  // "Nov 3, 2024" and "3 November 2024"
  if (/[a-z]{3}/i.test(text) && /\d{4}/.test(text)) {
    const date = new Date(text.replace(/(\d)(st|nd|rd|th)\b/i, "$1"));
    if (!Number.isNaN(date.getTime())) return valid(date.getFullYear(), date.getMonth() + 1, date.getDate());
  }
  return null;
}

/** "07:30", "7:30 PM" or "2026-11-03T07:30", as minutes after midnight */
export function asHour(value: unknown): number | null {
  if (typeof value === "number") return value >= 0 && value < 1440 ? Math.round(value) : null;
  const text = asText(value);
  if (/(z|[+-]\d\d:\d\d)$/i.test(text) && /T\d/.test(text)) {
    const at = new Date(text);
    if (!Number.isNaN(at.getTime())) return at.getHours() * 60 + at.getMinutes();
  }
  const found = /(?:^|[T ])(\d{1,2})(?::(\d{2}))?(?::\d{2})?(?:\.\d+)?\s*([ap])?\.?m?\.?$/i.exec(text);
  if (!found || (!found[2] && !found[3])) return null;
  const half = found[3]?.toLowerCase();
  const hour = half ? (+found[1] % 12) + (half === "p" ? 12 : 0) : +found[1];
  const at = hour * 60 + Number(found[2] ?? 0);
  return at < 1440 ? at : null;
}

/** "45", "45 min", "1h 30m", "1:30" or "1.5 hours", as minutes */
export function asMinutes(value: unknown, unit: "minutes" | "hours" = "minutes"): number | null {
  const text = asText(value).toLowerCase().replace(",", ".");
  const clock = /^(\d{1,2}):(\d{2})(:\d{2})?$/.exec(text);
  const hours = /(\d+(?:\.\d+)?)\s*(?:h|hours?|hrs?|std)\b|(\d+(?:\.\d+)?)h/.exec(text);
  const minutes = /(\d+(?:\.\d+)?)\s*(?:m|min|mins|minutes?)\b/.exec(text);
  const bare = /^\d+(?:\.\d+)?$/.test(text);
  const total = clock ? +clock[1] * 60 + +clock[2] : bare ? +text * (unit === "hours" ? 60 : 1) : hours || minutes ? Number(hours?.[1] ?? hours?.[2] ?? 0) * 60 + Number(minutes?.[1] ?? 0) : NaN;
  return Number.isFinite(total) && total >= 0 && total <= 7 * 1440 ? Math.round(total) : null;
}

const STATES: [Status | "dropped", string[]][] = [
  ["done", ["done", "complete", "completed", "achieved", "accomplished", "finished", "closed", "yes", "oui", "si", "ja", "true", "x", "1", "100", "won"]],
  ["progress", ["progress", "inprogress", "started", "ongoing", "underway", "doing"]],
  ["leveraged", ["leveraged", "delegated", "handedoff", "assigned"]],
  ["dropped", ["notneeded", "cancelled", "canceled", "deleted", "dropped", "abandoned", "removed"]],
  ["carried", ["carried", "carriedover", "moved", "rescheduled", "postponed"]],
  ["open", ["", "open", "todo", "no", "non", "nein", "false", "0", "new", "notstarted", "active", "planned", "pending", "incomplete", "scheduled"]],
];
export type State = Status | "dropped";
export function asState(value: unknown): State | null {
  const text = asText(value);
  if (/^[✓✔☑]/.test(text)) return "done";
  const name = plain(text);
  return STATES.find(([, names]) => names.includes(name))?.[0] ?? null;
}

const COLOR_NAMES: Record<string, LifeColor> = { coral: "coral", red: "coral", orange: "coral", teal: "teal", green: "teal", turquoise: "teal", rose: "rose", pink: "rose", magenta: "rose", gold: "gold", yellow: "gold", amber: "gold", brown: "gold", blue: "blue", navy: "blue", indigo: "blue", violet: "violet", purple: "violet", sky: "sky", cyan: "sky", lightblue: "sky" };
const HUES: [LifeColor, number][] = [["coral", 12], ["gold", 42], ["teal", 150], ["sky", 195], ["blue", 218], ["violet", 262], ["rose", 335]];
/** The closest of our seven colors. null for a gray, or something that isn't a color. */
export function asColor(value: unknown): LifeColor | null {
  const text = asText(value).toLowerCase();
  const hex = /^#?([0-9a-f]{6}|[0-9a-f]{3})\b/.exec(text)?.[1];
  if (!hex) return COLOR_NAMES[plain(text)] ?? null;
  const full = hex.length === 3 ? [...hex].map((letter) => letter + letter).join("") : hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  const [most, least] = [Math.max(r, g, b), Math.min(r, g, b)];
  if (most - least < 24) return null;
  const turn = most === r ? ((g - b) / (most - least) + 6) % 6 : most === g ? (b - r) / (most - least) + 2 : (r - g) / (most - least) + 4;
  const away = (hue: number) => Math.min(Math.abs(turn * 60 - hue), 360 - Math.abs(turn * 60 - hue));
  return [...HUES].sort((x, y) => away(x[1]) - away(y[1]))[0][0];
}

/** A short fingerprint, to see whether something is still the same */
export function print(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(36);
}
