import { LIFE_AREAS, type LifeArea } from "@/lib/grouping";
import type { Category, LifeColor } from "@/lib/data/types";

/*
 * Plain names to start from, and names people in the course gave the same part of life.
 * Time of Your Life workbook pages 31, 35, 39 and 42 to 45, and Day 3 tracks 7 to 10.
 */
type Start = { name: string; area: Category["area"]; color: LifeColor; better: string[]; match: RegExp };

const COMMON: Record<string, { better: string[]; /** Names that already say this part of life */ match: RegExp }> = {
  Family: { better: ["Keeper of the Family Flame", "Family Heart & Soul", "Outstanding Family Life"], match: /\b(family|kids|mom|dad|parent\w*)\b/i },
  Health: { better: ["World-Class Health & Fitness", "Workout Warrior", "Physical Prowess"], match: /\b(health\w*|fitness|energy|body|physical|workout|vitality)\b/i },
  Relationship: { better: ["King of Hearts", "Ultimate Soulmate"], match: /\b(relationship|soulmate|marriage|love|hearts)\b/i },
  Friends: { better: ["Forever Friendships", "Faithful Friend", "Extraordinary Friendships"], match: /\bfriend/i },
  Home: { better: ["Home Sweet Home", "Maintaining the Castle"], match: /\b(home|house|castle)\b/i },
  Finances: { better: ["Absolute Financial Freedom", "Wealth Wizard", "Solid Gold Investor"], match: /\b(financ\w*|wealth|money|invest\w*)\b/i },
  Career: { better: ["Mover and Shaker", "Fabulous Career Foundation"], match: /\bcareer\b/i },
  Me: { better: ["Emotional Juice", "Creator of the Good Life", "Centered Master"], match: /\b(emotional|good life|centered|spirit\w*)\b/i },
};

/** LIFE_AREAS has one professional example. The course says that side needs more thought, and gives more. */
const WORK: Start[] = [
  { name: "My team", area: "Professional", color: "teal", better: ["Totally Empowered Team", "Mentor and Coach"], match: /\bteam\b/i },
  { name: "Clients", area: "Professional", color: "gold", better: ["Raving Fan Creator", "Client-Getting Machine"], match: /\b(clients?|customers?|fans?)\b/i },
  { name: "My skills", area: "Professional", color: "violet", better: ["Lifelong Learner", "Ever-Expanding Skills"], match: /\b(skills?|craft|learner)\b/i },
  { name: "Network", area: "Professional", color: "sky", better: ["Networker Extraordinaire"], match: /\bnetwork/i },
];

const STARTS: Start[] = [...LIFE_AREAS.map((area: LifeArea) => ({ ...area, ...(COMMON[area.name] ?? { better: [] }) })), ...WORK];

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Common parts of life that aren't there yet */
export const startsFor = (area: Category["area"], categories: Category[]) =>
  STARTS.filter((start) => start.area === area && !categories.some((one) => same(one.name, start.name) || start.better.some((name) => same(name, one.name)) || (one.area === area && start.match.test(one.name))));

const PLAIN: Record<string, string> = { body: "Health", fitness: "Health", "physical body": "Health", love: "Relationship", marriage: "Relationship", friendships: "Friends", finance: "Finances", money: "Finances", work: "Career", job: "Career", team: "My team", customers: "Clients", skills: "My skills", networking: "Network", house: "Home", self: "Me" };

/** Names with more life in them, when someone's own is still a plain one */
export function betterNames(name: string): string[] {
  const plain = PLAIN[name.trim().toLowerCase()] ?? name;
  return STARTS.find((start) => same(start.name, plain))?.better ?? [];
}
