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
