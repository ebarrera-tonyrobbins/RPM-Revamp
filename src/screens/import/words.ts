import type { Day } from "@/lib/data/types";
import { format, today } from "@/lib/dates";

/* How counts and names are said on this page */

export const count = (n: number) => n.toLocaleString("en-US");
/** "1 Result", "4,087 wins" */
export const many = (n: number, one: string, more = `${one}s`) => `${count(n)} ${n === 1 ? one : more}`;
export const listed = (parts: (string | false | 0)[]) => new Intl.ListFormat("en-US").format(parts.filter((part): part is string => Boolean(part)));
/** A few names, and how many more there are */
export const few = (names: string[], most = 3) => listed([...names.slice(0, most), names.length > most && `${count(names.length - most)} more`]);
export const monthOf = (day: Day) => format(day, { month: "long", year: "numeric" });
export const dated = (day: Day) => format(day, { month: "long", day: "numeric", year: day.slice(0, 4) === today().slice(0, 4) ? undefined : "numeric" });
export const big = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
