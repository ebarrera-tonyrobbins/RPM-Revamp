/* The shape of RPM data, sample content, and a simple stand-in for AI grouping. No backend yet. */

/** The course's end-of-day marks. An action can also simply still be open. */
export type Status = "open" | "done" | "progress" | "leveraged" | "notNeeded" | "carried";
export type Action = { id: string; text: string; must: boolean; minutes: number; status: Status; who: string };
/** The part of life picked during onboarding */
export type Focus = { name: string; want: string; why: string };
/** Captured thoughts that belong together. It becomes a block once it has a Result and a Purpose. */
export type Chunk = { id: string; title: string; items: Action[] };
/** One RPM block: a Result, its Purpose and a Massive Action Plan */
export type Block = {
  id: string;
  categoryId: string;
  projectId: string | null;
  result: string;
  purpose: string;
  role: string;
  actions: Action[];
  achieved: boolean;
};
export const LIFE_COLORS = ["coral", "teal", "rose", "gold", "blue", "violet", "sky"] as const;
export type LifeColor = (typeof LIFE_COLORS)[number];
/** A permanent part of life. 1-year and 90-day outcomes belong here. */
export type Category = {
  id: string;
  name: string;
  area: "Personal" | "Professional";
  color: LifeColor;
  vision: string;
  purpose: string;
  roles: string;
  oneYear: string;
  ninetyDays: string;
};
export type Project = { id: string; categoryId: string; result: string; purpose: string; due: string };
/** Time on the calendar. Block Time belongs to a Result. An appointment has a title instead. */
export type Slot = { id: string; blockId: string | null; title: string; day: string; start: number; length: number };
/** A captured thought. It waits for the week, or for one day. */
export type Thought = { id: string; text: string; day: string | null };
export type Win = { id: string; day: string; kind: "win" | "moment"; text: string; categoryId?: string };

export const newId = () => Math.random().toString(36).slice(2, 10);
export const newAction = (text: string, extra: Partial<Action> = {}): Action => ({
  id: newId(),
  text,
  must: false,
  minutes: 15,
  status: "open",
  who: "",
  ...extra,
});
export const newBlock = (extra: Partial<Block> = {}): Block => ({
  id: newId(),
  categoryId: "",
  projectId: null,
  result: "",
  purpose: "",
  role: "",
  actions: [],
  achieved: false,
  ...extra,
});

/** Finished, handed off, moved on, or no longer needed: nothing left to do here */
export const settled = (action: Action) => action.status !== "open" && action.status !== "progress";
export const minutesOf = (actions: Action[]) => actions.reduce((sum, action) => sum + action.minutes, 0);

export type LifeArea = { name: string; color: LifeColor; ask: string; ideas: string[] };

export const LIFE_AREAS: LifeArea[] = [
  { name: "Family", color: "coral", ask: "for your family", ideas: ["More laughing, less rushing", "To be a parent they talk to"] },
  { name: "Health", color: "teal", ask: "for your health", ideas: ["Energy that lasts all day", "To feel strong again"] },
  { name: "Relationship", color: "rose", ask: "for your relationship", ideas: ["To feel like a team", "More time that's just ours"] },
  { name: "Friends", color: "gold", ask: "with your friends", ideas: ["To show up for the people I love", "To laugh more often"] },
  { name: "Career", color: "blue", ask: "for your career", ideas: ["Work I'm proud of", "To be known for what I do best"] },
  { name: "Business", color: "sky", ask: "for your business", ideas: ["Customers who rave about us", "A team that runs without me"] },
  { name: "Finances", color: "gold", ask: "for your finances", ideas: ["To stop worrying about money", "Freedom to choose my work"] },
  { name: "Emotions", color: "rose", ask: "for your emotional life", ideas: ["To feel calm more often", "More joy on ordinary days"] },
  { name: "Learning", color: "violet", ask: "to learn", ideas: ["To be curious again", "To master one thing"] },
  { name: "Spirituality", color: "violet", ask: "for your spiritual life", ideas: ["To feel connected every day", "To live with more gratitude"] },
];

export const NUDGES = [
  "A call you owe someone",
  "Something at home that bugs you",
  "A deadline that's coming up",
  "Something you want to do for yourself",
  "A person you miss",
];

export const SAMPLE_THOUGHTS = [
  "Pay the bills",
  "Get the kids dressed",
  "Drop the kids off at school",
  "Do the laundry",
  "Soccer practice",
  "Book a massage",
].join("\n");

const GROUPS: { title: string; match: RegExp; result: string }[] = [
  {
    title: "My kids",
    match: /\b(kids?|child|children|son|daughter|school|homework|soccer|practice|recital|babysitter|playdate)\b/i,
    result: "Connect with my kids and have fun with them",
  },
  {
    title: "My work",
    match: /\b(work|boss|client|customers?|meeting|email|emails|report|deck|presentation|project|sales|team|interview|deadline|office|invoice)\b/i,
    result: "Make major progress on the work that matters most",
  },
  {
    title: "My health",
    match: /\b(gym|run|running|workout|exercise|yoga|doctor|dentist|sleep|diet|weights|walk|vitamins|checkup)\b/i,
    result: "Make major progress on my energy and strength",
  },
  {
    title: "My people",
    match: /\b(mom|dad|mother|father|wife|husband|partner|friends?|brother|sister|birthday|anniversary|call|text|visit|date)\b/i,
    result: "Make the people I love feel loved",
  },
  {
    title: "My home",
    match: /\b(bills?|laundry|clean|cleaning|dishes|groceries|grocery|cook|dinner|house|home|fix|garden|car|trash|rent|mortgage|repair)\b/i,
    result: "Create a home where we all feel nurtured",
  },
  {
    title: "My money",
    match: /\b(tax|taxes|bank|budget|insurance|savings?|invest|debt|loan|credit)\b/i,
    result: "Feel in control of my money",
  },
  {
    title: "Me",
    match: /\b(massage|read|book|rest|relax|journal|meditate|pray|haircut|nap|music|hobby|vacation)\b/i,
    result: "Give to myself so I have more to give",
  },
];
const OTHER = "Everything else";

export function splitThoughts(text: string): string[] {
  return text
    .split(/[\n,;]+|\.\s+|\s+and then\s+/i)
    .map((line) => line.trim().replace(/\.$/, ""))
    .filter(Boolean);
}

/** Sorts thoughts into at most five groups by keyword. A real AI would replace this. */
export function groupThoughts(items: Action[]): Chunk[] {
  const byTitle = new Map<string, Action[]>();
  for (const item of items) {
    // "Book a massage" is about the massage, so a leading "book a" is ignored
    const text = item.text.replace(/^book (a|an|the)\b/i, "");
    const title = GROUPS.find((group) => group.match.test(text))?.title ?? OTHER;
    byTitle.set(title, [...(byTitle.get(title) ?? []), item]);
  }
  const rest = byTitle.get(OTHER) ?? [];
  byTitle.delete(OTHER);
  const sorted = [...byTitle].sort((a, b) => b[1].length - a[1].length);
  const leftover = [...sorted.slice(4).flatMap(([, found]) => found), ...rest];
  const chunks = sorted.slice(0, 4);
  if (leftover.length) chunks.push([OTHER, leftover]);
  return chunks.map(([title, found]) => ({ id: title, title, items: found }));
}

export function suggestResult(title: string): string {
  return GROUPS.find((group) => group.title === title)?.result ?? "Handle the loose ends so my mind is clear";
}
