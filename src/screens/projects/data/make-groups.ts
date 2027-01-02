import { aiGroups } from "@/lib/ai/groups";
import type { Action, Block, Project } from "@/lib/data/types";
import { groupByRules, LOOSE } from "@/lib/grouping";

/*
 * Finds the thoughts in a project that belong together. In one project nearly everything is about the same part of life,
 * so the parts of life say little. What the thoughts are about says more: the food, the people, the money.
 */
const TOPICS = [
  /\b(breakfast|lunch|dinner|donuts?|cater\w*|cakes?|menus?|drinks?|coffee|food|snacks?|trays?|plates|silver|recipes?|groceries|champagne)\b/i,
  /\b(venue|rooms?|hotels?|parking|vans?|signs?|directions?|tables?|chairs?|stage|mic|podium|lights?|tent|decorations?|flowers|location)\b/i,
  /\b(guests?|invit\w+|rsvps?|volunteers?|friends|hosts?|speakers?|emcee|mc|bands?|dj|photographer|toasts?|party)\b/i,
  /\b(budget|costs?|prices?|quotes?|deposits?|pay|sponsors?|donors?|donations?|bank|funding|loan|raise|tickets?|savings?|invoices?|tax(?:es)?)\b/i,
  /\b(website|page|posts?|emails?|story|flyers?|press|announce\w*|logo|photos?|videos?|brochures?|social media|newsletters?|ads?)\b/i,
  /\b(permits?|contracts?|insurance|licen[cs]es?|forms?|applications?|visas?|passports?|register|paperwork|lawyer)\b/i,
  /\b(run|runs|running|train|training|miles?|gym|stretch|physio|shoes|coach|race|sleep|workouts?)\b/i,
  /\b(flights?|pack|packing|trains?|drive|itinerary|maps?|luggage|trip|airport)\b/i,
  /\b(contractor|plumber|electrician|paint|tiles?|floors?|cabinets?|counters?|sink|demolition|materials)\b/i,
  /\b(research|compare|interview|learn|books?|course|find out|look into|ask around)\b/i,
];
const MOST = 5;
const COMMON = new Set("about after again and any are ask before book call check every find first for from get give have into last list make more new next off one order our out pick plan put send set some that the their them then there this two until week what when where who will with write year your monday tuesday wednesday thursday friday saturday sunday morning evening night".split(" "));
const wordsOf = (text: string) => new Set((text.toLowerCase().match(/[\p{L}']{3,}/gu) ?? []).map((word) => word.replace(/(?<=\p{L}{3})(?:'s|s)$/u, "")).filter((word) => !COMMON.has(word)));

/** What most of a group is about, if anything */
const aboutOf = (group: Block) => TOPICS.find((topic) => group.actions.filter((action) => topic.test(action.text)).length * 2 > group.actions.length);

/** ids of thoughts that belong together, and ids that belong to a group that's already there */
export type Made = { groups: string[][]; joins: { to: string; ids: string[] }[] };

/**
 * At most five groups of two or more. Whatever fits nowhere isn't in any of them.
 * Claude does it when it's on, and the simple rules do when it isn't, when it's slow, or when nobody wants to wait.
 */
export async function makeGroups(ideas: Action[], there: Block[], project: Project, signal?: AbortSignal): Promise<Made> {
  const found = await aiGroups(
    { thoughts: ideas.map((idea) => idea.text), there: there.map((group) => ({ name: group.result || "No name yet", thoughts: group.actions.map((action) => action.text) })), project: [project.result, project.purpose].filter(Boolean).join(". ").slice(0, 2000) || "A project without a name yet" },
    { signal, most: MOST },
  );
  if (!found) return byRules(ideas, there);
  const idsOf = (at: number[]) => at.map((i) => ideas[i].id);
  return { groups: found.filter((one) => one.joins === null).map((one) => idsOf(one.thoughts)), joins: found.filter((one) => one.joins !== null).map((one) => ({ to: there[one.joins!].id, ids: idsOf(one.thoughts) })) };
}

export function byRules(ideas: Action[], there: Block[] = []): Made {
  let rest = ideas;
  const joins: Made["joins"] = [];
  for (const group of there) {
    const topic = aboutOf(group);
    const ids = topic ? rest.filter((idea) => topic.test(idea.text)).map((idea) => idea.id) : [];
    if (ids.length) joins.push({ to: group.id, ids });
    rest = rest.filter((idea) => !ids.includes(idea.id));
  }
  const groups: string[][] = [];
  const settle = (fits: Action[]) => {
    if (fits.length < 2 || groups.length + there.length >= MOST) return;
    groups.push(fits.map((idea) => idea.id));
    rest = rest.filter((idea) => !fits.includes(idea));
  };
  // What most of them are about comes first
  const counted = TOPICS.map((topic) => ({ topic, count: ideas.filter((idea) => topic.test(idea.text)).length })).sort((a, b) => b.count - a.count);
  for (const { topic } of counted) settle(rest.filter((idea) => topic.test(idea.text)));
  // Then a word that more than one of them has
  for (const word of new Set(rest.flatMap((idea) => [...wordsOf(idea.text)]))) settle(rest.filter((idea) => wordsOf(idea.text).has(word)));
  for (const group of groupByRules(rest)) if (group.name !== LOOSE) settle(rest.filter((idea) => group.ids.includes(idea.id)));
  return { groups, joins };
}
