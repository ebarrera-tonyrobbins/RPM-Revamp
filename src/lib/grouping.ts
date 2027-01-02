import type { LifeColor } from "./data/types";

/*
 * The simple rules the app uses on its own: splitting text into thoughts, and sorting thoughts into groups by keyword.
 * Everything works with these when AI is off, slow or wrong.
 */

export type LifeArea = { name: string; area: "Personal" | "Professional"; color: LifeColor; match: RegExp };

/** Common parts of life, as examples. People name their own. */
export const LIFE_AREAS: LifeArea[] = [
  { name: "Family", area: "Personal", color: "coral", match: /\b(kids?|child|children|son|daughter|school|homework|soccer|practice|recital|babysitter|playdate|mom|dad|mother|father|grandma|grandpa|brother|sister|family)\b/i },
  { name: "Health", area: "Personal", color: "teal", match: /\b(gym|run|running|workout|exercise|yoga|doctor|dentist|sleep|diet|weights|walk|vitamins|checkup|healthy|train|training|physical|therapist|swim|bike)\b/i },
  { name: "Relationship", area: "Personal", color: "rose", match: /\b(wife|husband|partner|girlfriend|boyfriend|anniversary|date night|spouse|marriage)\b/i },
  { name: "Friends", area: "Personal", color: "gold", match: /\b(friends?|birthday|party|reunion|hang out|catch up with)\b/i },
  { name: "Home", area: "Personal", color: "violet", match: /\b(laundry|clean|cleaning|dishes|groceries|grocery|cook|dinner|house|home|fix|garden|garage|car|trash|repair|kitchen|plumber|paint|declutter|dry cleaning)\b/i },
  { name: "Finances", area: "Personal", color: "gold", match: /\b(tax|taxes|bank|budget|insurance|savings?|invest|debt|loan|credit|bills?|rent|mortgage|accountant|refund)\b/i },
  { name: "Career", area: "Professional", color: "blue", match: /\b(work|boss|client|clients|customers?|meeting|emails?|report|deck|presentation|project|sales|team|interview|deadline|office|invoice|proposal|hire|review|pitch|resume|contract|manager)\b/i },
  { name: "Me", area: "Personal", color: "sky", match: /\b(massage|read|book|rest|relax|journal|meditate|pray|haircut|nap|music|hobby|vacation|guitar|paint|learn|(?<!-)class|course|flights?|trip|travel)\b/i },
];

/** A spoken or typed rant, split into separate thoughts */
export function splitThoughts(text: string): string[] {
  // The dot in "Dr. Smith" doesn't end a thought
  return text
    .replace(/\b(Dr|Mr|Mrs|Ms|St|Jr|Sr|vs|approx)\.\s/gi, "$1\u0000")
    .split(/[\n;•]+|,\s+|\.\s+|\?\s+|!\s+|\s+(?:and then|and also|oh and|and i (?:also )?(?:need|have|want|should|gotta)(?: to)?|also i (?:need|have|want|should)(?: to)?)\s+/i)
    .map((line) =>
      line
        .trim()
        .replace(/^(?:[-*]|\d+[.)])\s+/, "")
        .replace(/^(?:um+|uh+|so|well|okay|ok|oh|and|then|also|plus)[, ]+/i, "")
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
  // "Book a massage" is about the massage, so a leading "book a" is ignored
  const clean = text.replace(/^book (a|an|the)\b/i, "");
  return LIFE_AREAS.find((area) => area.match.test(clean));
};

export type Suggested = { name: string; ids: string[] };
export const LOOSE = "Everything else";

/** Sorts thoughts into at most five groups by keyword */
export function groupByRules(thoughts: { id: string; text: string }[]): Suggested[] {
  const found = new Map<string, string[]>();
  const rest: string[] = [];
  for (const { id, text } of thoughts) {
    const name = areaOf(text)?.name;
    if (name) found.set(name, [...(found.get(name) ?? []), id]);
    else rest.push(id);
  }
  // One thought isn't a group
  for (const [name, ids] of found)
    if (ids.length < 2) {
      rest.push(...ids);
      found.delete(name);
    }
  const sorted = [...found].sort((a, b) => b[1].length - a[1].length);
  const groups = sorted.slice(0, 4).map(([name, ids]) => ({ name, ids }));
  const loose = [...sorted.slice(4).flatMap(([, ids]) => ids), ...rest];
  return loose.length ? [...groups, { name: LOOSE, ids: loose }] : groups;
}

/** A Result that starts like an errand is probably an action, not what someone really wants */
export const soundsLikeTask = (result: string) =>
  /^(call|email|text|buy|send|pay|book|schedule|pick up|drop off|finish|write|read|clean|fix|order|print|sign|submit|check|ask|reply|go to|get to|make an appointment)\b/i.test(result.trim()) && result.trim().split(/\s+/).length <= 7;
