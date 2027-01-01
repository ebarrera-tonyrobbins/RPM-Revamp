/* The shape of RPM data, sample content, and a simple stand-in for AI grouping. No backend yet. */

export type Category = { name: string; want: string; why: string };
export type Action = { id: string; text: string; must: boolean };
/** Captured thoughts that belong together. It becomes a block once it has a Result and a Purpose. */
export type Chunk = { id: string; title: string; items: Action[] };
export type Block = {
  id: string;
  title: string;
  result: string;
  purpose: string;
  actions: Action[];
  blockTime: string | null;
};

export type LifeArea = { name: string; ask: string; ideas: string[] };

export const LIFE_AREAS: LifeArea[] = [
  { name: "Family", ask: "for your family", ideas: ["More laughing, less rushing", "To be a parent they talk to"] },
  { name: "Health", ask: "for your health", ideas: ["Energy that lasts all day", "To feel strong again"] },
  { name: "Relationship", ask: "for your relationship", ideas: ["To feel like a team", "More time that's just ours"] },
  { name: "Friends", ask: "with your friends", ideas: ["To show up for the people I love", "To laugh more often"] },
  { name: "Career", ask: "for your career", ideas: ["Work I'm proud of", "To be known for what I do best"] },
  { name: "Business", ask: "for your business", ideas: ["Customers who rave about us", "A team that runs without me"] },
  { name: "Finances", ask: "for your finances", ideas: ["To stop worrying about money", "Freedom to choose my work"] },
  { name: "Emotions", ask: "for your emotional life", ideas: ["To feel calm more often", "More joy on ordinary days"] },
  { name: "Learning", ask: "to learn", ideas: ["To be curious again", "To master one thing"] },
  { name: "Spirituality", ask: "for your spiritual life", ideas: ["To feel connected every day", "To live with more gratitude"] },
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

export const EXAMPLE_BLOCK: Block = {
  id: "example",
  title: "My kids",
  result: "Connect with my kids and have fun with them",
  purpose: "This is what I'm made for",
  blockTime: null,
  actions: [
    { id: "e1", text: "Tell stories on the drive", must: true },
    { id: "e2", text: "Soccer practice", must: true },
    { id: "e3", text: "Get the kids dressed", must: false },
    { id: "e4", text: "Drop the kids off at school", must: false },
  ],
};
