import type { LifeColor } from "./data/types";

/*
 * The simple rules the app uses on its own: splitting text into thoughts, and sorting thoughts into groups by keyword.
 * Everything works with these when AI is off, slow or wrong.
 */

export type LifeArea = { name: string; area: "Personal" | "Professional"; color: LifeColor; match: RegExp };

/** Common parts of life, as examples. People name their own. */
export const LIFE_AREAS: LifeArea[] = [
  { name: "Family", area: "Personal", color: "coral", match: /\b(kids?|child|children|sons?|daughters?|school|homework|soccer|football|practice|recital|babysitter|playdate|mom|mama|dad|mother|father|grandma|grandpa|parents?|brother|sister|niece|nephew|family|pediatrician|costumes?|daycare|teacher|graduation|spring break)('s)?\b/i },
  { name: "Health", area: "Personal", color: "teal", match: /\b(gym|massage|rest|relax|nap|meditate|run|running|work ?out|exercise|yoga|pilates|doctor|dentist|sleep|slept|diet|weights|walk|vitamins|check-?up|healthy|train|training|physical|therapist|therapy|swim|bike|hike|stretch|prescription|pharmacy|blood|back hurts|my back|knee|headaches?|eat better|lose weight|physio|energy)\b/i },
  { name: "Relationship", area: "Personal", color: "rose", match: /\b(wife|husband|partner|girlfriend|boyfriend|fiancée?|anniversary|date night|spouse|marriage)('s)?\b/i },
  { name: "Friends", area: "Personal", color: "gold", match: /\b(friends?|birthday|party|reunion|hang out|catch up with|wedding gift)\b/i },
  { name: "Home", area: "Personal", color: "violet", match: /\b(laundry|clean|cleaning|cleaners|dishes|groceries|grocery|cook|dinner|house|home|fix|garden|garage|car|tires?|oil change|trash|repair|kitchen|plants?|sink|plumber|electrician|roof|gutters|paint|declutter|dry cleaning|closet|dog|cat|vet|lawn|furniture|lease)\b/i },
  { name: "Finances", area: "Personal", color: "gold", match: /\b(tax|taxes|bank|budget|insurance|savings?|invest|investments?|debt|loan|credit|bills?|rent|mortgage|accountant|refund|pay|401k|retirement|subscriptions?|memberships?|expenses?|money|college fund|financial)\b/i },
  { name: "Career", area: "Professional", color: "blue", match: /\b(work|boss|boss's|clients?|customers?|meeting|emails?|report|deck|slides|presentation|project|sales|team|interview|deadline|office|offsite|invoice|proposal|hire|hiring|review|pitch|resume|contract|manager|marketing|director|stockholders?|shareholders?|investors?|board|ceo|approve|requests|quarterly|quarter|launch|agenda|budget deck|vendor|payroll|website|job|career|promotion|linkedin|one-on-ones?|1:1s?|numbers)\b/i },
  { name: "Me", area: "Personal", color: "sky", match: /\b(read|book|journal|pray|haircut|music|hobby|vacation|guitar|piano|paint|learn|(?<!-)class|course|flights?|trip|travel|passport|spanish|photos)\b/i },
];

/** More words than this in one thought usually means there are several in it */
const LONG = 10;
/** "… and my boss wants the numbers": a new thought starts where a new subject, or another thing to do, comes in */
const TURN =
  /\s+(?:and|but|so|plus|also)\s+(?=(?:i|i'm|i've|i'd|my|our|the|we|we're|he|she|they|there's|it's|someone|nobody|then|also|call|email|text|buy|send|pay|book|schedule|pick up|drop off|finish|get|make|find|fix|clean|order|return|renew|cancel|plan|ask|figure|sign|start)\b)/i;
const unfold = (line: string): string[] => (line.split(/\s+/).length > LONG ? line.split(TURN) : [line]);

/** A spoken or typed rant, split into separate thoughts */
export function splitThoughts(text: string): string[] {
  // The dot in "Dr. Smith" doesn't end a thought
  return text
    .replace(/\b(Dr|Mr|Mrs|Ms|St|Jr|Sr|vs|approx)\.\s/gi, "$1\u0000")
    .split(/[\n;•]+|,\s+|\.\s+|\?\s+|!\s+|\s+(?:and then|and also|oh and|and i (?:also )?(?:need|have|want|should|gotta)(?: to)?|also i (?:need|have|want|should)(?: to)?)\s+/i)
    .flatMap(unfold)
    .map((line) =>
      line
        .trim()
        .replace(/^(?:[-*]|\d+[.)])\s+/, "")
        // "So tired" keeps its so. "So, the car" and "so I need tires" don't.
        .replace(/^(?:(?:um+|uh+|okay|ok|oh|and|but|then|also|plus)[, ]+|(?:so|well)(?:,\s*|\s+(?=(?:i|i'm|we|my|the)\b)))+/i, "")
        .replace(/^i (?:also )?(?:need|have|want|should|gotta|really need)(?: to)?\s+/i, "")
        .replace(/[.,]+$/, "")
        .replace(/\u0000/g, ". ")
        .trim(),
    )
    .filter((line) => line.length > 1)
    .map((line) => line[0].toUpperCase() + line.slice(1));
}

/** Which common part of life a thought sounds like */
export const areaOf = (text: string) => {
  // Words that only sound like a part of life: "book a massage", "run before work", "in the long run"
  const clean = text
    .replace(/^book\b/i, "")
    .replace(/^cancel .*\bgym\b/i, "membership")
    .replace(/\bvacation requests?\b/i, "requests")
    .replace(/\bget(ting)? back to\b/i, "").replace(/\b(before|after|from|at) work\b|\bwork on\b|\bread over\b|\b(in|for|over) the long run\b/gi, "");
  const score = (area: LifeArea) => new Set(clean.match(new RegExp(area.match.source, "gi"))?.map((word) => word.toLowerCase())).size;
  const best = Math.max(...LIFE_AREAS.map(score));
  if (!best) return undefined;
  const tied = LIFE_AREAS.filter((area) => score(area) === best);
  // A budget deck is work, not the household's money
  return (tied[0].name === "Finances" && tied.find((area) => area.name === "Career")) || tied[0];
};

export type Suggested = { name: string; ids: string[] };
export const LOOSE = "Everything else";

/** The course expects a full week to come down to seven to ten outcomes, so more groups than that help nobody */
export const MOST = 7;
/** Parts of life close enough to share a Result. The course's own example puts a call to a wife and one to a daughter in one Result (Day 5, track 5). */
const NEAR = [
  ["Relationship", "Family"],
  ["Family", "Relationship"],
  ["Friends", "Family"],
];
/** Sorts thoughts into groups by keyword */
export function groupByRules(thoughts: { id: string; text: string }[]): Suggested[] {
  const found = new Map<string, string[]>();
  const rest: string[] = [];
  for (const { id, text } of thoughts) {
    const name = areaOf(text)?.name;
    if (name) found.set(name, [...(found.get(name) ?? []), id]);
    else rest.push(id);
  }
  // A thought that's alone in its part of life joins the one beside it, the way a call to a wife and one to a daughter become one Result
  for (const [name, near] of NEAR) {
    const ids = found.get(name);
    if (ids?.length !== 1 || !found.has(near)) continue;
    found.set(near, [...found.get(near)!, ...ids]);
    found.delete(name);
  }
  // One thought isn't a group
  for (const [name, ids] of found)
    if (ids.length < 2) {
      rest.push(...ids);
      found.delete(name);
    }
  const sorted = [...found].sort((a, b) => b[1].length - a[1].length);
  const groups = sorted.slice(0, MOST).map(([name, ids]) => ({ name, ids }));
  const loose = [...sorted.slice(MOST).flatMap(([, ids]) => ids), ...rest];
  return loose.length ? [...groups, { name: LOOSE, ids: loose }] : groups;
}

/** A Result that starts like an errand is probably an action, not what someone really wants */
export const soundsLikeTask = (result: string) =>
  /^(call|email|text|buy|send|pay|book|schedule|pick up|drop off|finish|write|read|clean|fix|order|print|sign|submit|check|ask|reply|go to|get to|make an appointment)\b/i.test(result.trim()) && result.trim().split(/\s+/).length <= 7;
