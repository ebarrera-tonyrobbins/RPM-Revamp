import type { Day } from "@/lib/data/types";
import { addDays, format, fullName, monthOf } from "@/lib/dates";
import type { Size, View } from "./use-place";

const thisYear = (day: Day, now: Day) => day.slice(0, 4) === now.slice(0, 4);

/** What's on screen, as the page's title */
export function titleOf(view: View, day: Day, days: Day[], now: Day, size: Size) {
  const month = (of: Day) => format(of, { month: "long", ...(!thisYear(of, now) && { year: "numeric" }) });
  if (view === "month") return format(day, { month: "long", year: "numeric" });
  if (size === "phone") return month(day);
  if (view === "day") return format(day, { weekday: "long", month: "long", day: "numeric", ...(!thisYear(day, now) && { year: "numeric" }) });
  const [from, to] = [days[0], days[days.length - 1]];
  const last = monthOf(from) === monthOf(to) ? format(to, { day: "numeric" }) : format(to, { month: "long", day: "numeric" });
  return `${format(from, { month: "long", day: "numeric" })} to ${last}${thisYear(to, now) ? "" : `, ${to.slice(0, 4)}`}`;
}

/** Three days beside each other, inside the week, with the chosen one first when there's room */
export const threeDays = (week: Day[], day: Day) => {
  const first = Math.min(week.indexOf(day), 4);
  return [0, 1, 2].map((i) => addDays(week[first], i));
};

/** "Today, January 1" or "Tuesday, January 5": always with the date */
export const dated = (day: Day) => (fullName(day).includes(",") ? fullName(day) : `${fullName(day)}, ${format(day, { month: "long", day: "numeric" })}`);
