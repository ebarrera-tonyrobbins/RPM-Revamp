/* Days are plain "2027-01-01" strings in the person's own time zone. Times are minutes after midnight. */

const pad = (n: number) => String(n).padStart(2, "0");
export const toDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const fromDay = (day: string) => {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
};
export const today = () => toDay(new Date());
export const addDays = (day: string, n: number) => {
  const date = fromDay(day);
  date.setDate(date.getDate() + n);
  return toDay(date);
};
/** Monday to Sunday */
export const weekOf = (day: string) => {
  const monday = addDays(day, -((fromDay(day).getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
};
export const format = (day: string, options: Intl.DateTimeFormatOptions) => fromDay(day).toLocaleDateString("en-US", options);
export const nameOf = (day: string) => {
  const now = today();
  if (day === now) return "Today";
  if (day === addDays(now, 1)) return "Tomorrow";
  if (day === addDays(now, -1)) return "Yesterday";
  return format(day, { weekday: "long" });
};
export const clock = (minutes: number) => {
  const hour = Math.floor(minutes / 60) % 24;
  const rest = minutes % 60;
  return `${hour % 12 || 12}${rest ? `:${pad(rest)}` : ""} ${hour < 12 ? "AM" : "PM"}`;
};
export const duration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours}h` : "", rest || !hours ? `${rest}m` : ""].filter(Boolean).join(" ");
};

/** The Monday of a day's week, which is how weeks are named in the data */
export const mondayOf = (day: string) => weekOf(day)[0];
export const daysBetween = (from: string, to: string) => Math.round((fromDay(to).getTime() - fromDay(from).getTime()) / 86_400_000);
export const monthOf = (day: string) => day.slice(0, 7);
export const addMonths = (day: string, n: number) => {
  const date = fromDay(day);
  return toDay(new Date(date.getFullYear(), date.getMonth() + n, 1));
};
/** Whole weeks that cover a month, Monday first */
export const monthGrid = (day: string) => {
  const first = addMonths(day, 0);
  const last = addDays(addMonths(day, 1), -1);
  const start = mondayOf(first);
  return Array.from({ length: Math.ceil((daysBetween(start, last) + 1) / 7) * 7 }, (_, i) => addDays(start, i));
};
export const minuteNow = () => new Date().getHours() * 60 + new Date().getMinutes();
/** "Tuesday, March 4" or "Today" when it's close */
export const fullName = (day: string) => {
  const near = Math.abs(daysBetween(today(), day)) <= 1;
  return near ? nameOf(day) : format(day, { weekday: "long", month: "long", day: "numeric" });
};
/** "today", "tomorrow", "Tuesday", "March 4": for the middle of a sentence */
export const inSentence = (day: string) => {
  const away = daysBetween(today(), day);
  if (Math.abs(away) <= 1) return nameOf(day).toLowerCase();
  return away > 1 && away < 7 ? format(day, { weekday: "long" }) : format(day, { month: "long", day: "numeric" });
};
