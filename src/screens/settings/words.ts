import type { Data, Settings } from "@/lib/data/types";
import { clock } from "@/lib/dates";

/* What the settings say about themselves, in plain words */

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** What the planning day changes, like suggestWeek in screens/week/plan/which-week.ts. The reasons are from Time of Your Life, Day 8 track 5. */
export function whyThisDay(day: number) {
  const name = DAYS[day];
  const early = day >= 1 && day <= 3;
  const change = early ? `On ${name} you plan the week you’re already in.` : `${day === 0 ? "On Sunday" : `From ${name} on`}, RPM offers to plan the week ahead.`;
  const why =
    day === 0
      ? "Tony does his on Sunday afternoon, with a weekend of ideas to work from. Any day is fine, as long as you keep it."
      : day === 5
        ? "Some people don’t leave work on Friday until it’s done. Any day is fine, as long as you keep it."
        : "Pick the day and time you’re at your best, and keep it.";
  return `${change} ${why} The hour is for your reminder, if you want one.`;
}
export const WHY_MORNING = "When your morning reminder comes, if you want one. Nothing else depends on it yet.";
export const WHY_EVENING = "Today turns to what was great, and helps you close the day. A rough day only keeps what fits before it.";

export const COACHING: Record<Settings["coaching"], { name: string; says: string }> = {
  full: { name: "Full", says: "A question mark sits beside everything the method has a reason for. Press it, and it says why." },
  light: { name: "Light", says: "Each answer is there until you’ve read it once. Then it gets out of your way." },
  off: { name: "Off", says: "No question marks anywhere. Every answer stays in Learn RPM." },
};

export const REMINDERS: { id: keyof Settings["reminders"]; name: string; short: string }[] = [
  { id: "week", name: "Plan my week", short: "the week" },
  { id: "morning", name: "Plan my day", short: "mornings" },
  { id: "evening", name: "Close the day", short: "evenings" },
  { id: "checkIns", name: "Check in with people", short: "check-ins" },
];
export const whenReminder = (id: keyof Settings["reminders"], settings: Settings) =>
  ({
    week: `${DAYS[settings.planningDay]}s at ${clock(settings.planningTime)}`,
    morning: `Every day at ${clock(settings.morningTime)}`,
    evening: `Every day at ${clock(settings.eveningTime)}`,
    checkIns: "On the days you picked when you handed something off",
  })[id];

export const lookOf = ({ theme, motion }: Settings) => {
  const light = { system: "", light: "Light", dark: "Dark" }[theme];
  const still = motion === "still" ? (light ? "still" : "Still") : "";
  return [light, still].filter(Boolean).join(", ") || "As on this device";
};

const count = (n: number, one: string, many = `${one}s`) => (n ? `${n.toLocaleString("en-US")} ${n === 1 ? one : many}` : "");
const both = (a: string, b: string, join = " and ") => [a, b].filter(Boolean).join(join);

/** Everything there is to lose, counted, so nobody deletes more than they thought */
export function whatGoes(data: Data): string[] {
  const actions = data.blocks.reduce((sum, block) => sum + block.actions.length, 0);
  const moments = data.wins.filter((win) => win.kind === "moment").length;
  const driving = data.vision.trim() || data.purpose.trim() ? "your vision and purpose" : "";
  const photo = "photo" in data.settings && data.settings.photo;
  return [
    both(count(data.blocks.length, "Result"), count(actions, "action"), ", with "),
    both(count(data.categories.length, "part of life", "parts of life"), driving, ", with "),
    both(count(data.projects.length, "project"), count(data.plans.length, "saved plan")),
    count(data.thoughts.length, "captured thought"),
    both(count(data.wins.length - moments, "win"), count(moments, "magic moment")),
    data.slots.length || Object.keys(data.weeks).length || Object.keys(data.days).length ? "Every day and week you planned, with its Block Time and appointments" : "",
    both(count(data.people.length, "person", "people"), data.people.length && data.handoffs.length ? "what you handed off" : ""),
    data.settings.name.trim() || photo ? `Your ${both(data.settings.name.trim() && "name", photo ? "photo" : "", ", ")}, and these settings` : "These settings",
  ]
    .filter(Boolean)
    .map((line) => line[0].toUpperCase() + line.slice(1));
}
