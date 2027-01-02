import { mark } from "@/lib/data/actions";
import { newAction, newId } from "@/lib/data/make";
import { findBlock, findPerson, nameOfBlock, settled } from "@/lib/data/select";
import type { Data, Day, Handoff } from "@/lib/data/types";
import { addDays, daysBetween, format, inSentence, today } from "@/lib/dates";

/* Handing over a Result and its why, and staying responsible for it. Nothing here ever sends anything. */

const find = (data: Data, id: string) => data.handoffs.find((one) => one.id === id);
const actionOf = (data: Data, handoff: Pick<Handoff, "blockId" | "actionId">) => findBlock(data, handoff.blockId)?.actions.find((one) => one.id === handoff.actionId);

/** What someone has: the action, or the whole Result */
export const whatOf = (data: Data, handoff: Pick<Handoff, "blockId" | "actionId">) => (handoff.actionId ? actionOf(data, handoff)?.text.trim() || "An action without words yet" : nameOfBlock(findBlock(data, handoff.blockId)));
export const nameOf = (data: Data, personId: string) => findPerson(data, personId)?.name.trim() || "Someone";

/** It came back done, or the Result it was for is reached anyway */
export const isBack = (data: Data, handoff: Handoff) => handoff.status === "done" || Boolean(findBlock(data, handoff.blockId)?.achievedOn);
export const checksLeft = (handoff: Handoff) => handoff.checkIns.filter((check) => !check.done).sort((a, b) => a.day.localeCompare(b.day));
export const isDue = (handoff: Handoff, now: Day) => handoff.status !== "done" && checksLeft(handoff).some((check) => check.day <= now);

const inPlay = (data: Data, handoff: Handoff) => findBlock(data, handoff.blockId)?.resting === false;
/** With someone, for a Result that's set aside. No check-ins until it's back. */
export const asideNow = (data: Data) => data.handoffs.filter((one) => findBlock(data, one.blockId)?.resting && !isBack(data, one));
/** With others right now, the next check-in first */
export const outNow = (data: Data) =>
  data.handoffs.filter((one) => inPlay(data, one) && !isBack(data, one)).sort((a, b) => (checksLeft(a)[0]?.day ?? "9").localeCompare(checksLeft(b)[0]?.day ?? "9") || (a.due ?? "9").localeCompare(b.due ?? "9"));
/** Came back done, the latest first */
export const cameBack = (data: Data) => data.handoffs.filter((one) => findBlock(data, one.blockId) && isBack(data, one)).reverse();

/**
 * What to ask, in our words. The course checks in to help, not to chase: does the person have everything they need,
 * is there anything they're bumping into, and are they on target (RPM Fast Track, session 5, track 2).
 */
const QUESTIONS = ["Do you have everything you need?", "Is there anything you're bumping into?", "Are we still on target, and what would help?"];
export const questionFor = (handoff: Handoff) => QUESTIONS[handoff.checkIns.filter((check) => check.done).length % QUESTIONS.length];

/* ---- In words ---- */

const fullDay = (day: Day) => format(day, { weekday: "long", month: "long", day: "numeric" });
const ends = (text: string) => (/[.!?…]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`);
const list = (words: string[]) => (words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);
export const whenToCheck = (handoff: Handoff, now: Day) => {
  const next = checksLeft(handoff)[0];
  if (handoff.status === "asked") return "Waiting for a yes";
  if (!next) return "No check-in planned";
  return next.day < now ? "Check in when you can" : `Check in ${inSentence(next.day)}`;
};

/** Something to send yourself: what I'm after first, then why, then the part I'm asking for. The way there is theirs. */
export function messageFor(data: Data, handoff: Handoff): string {
  const block = findBlock(data, handoff.blockId);
  const first = nameOf(data, handoff.personId);
  const ideas = handoff.actionId ? [] : (block?.actions ?? []).filter((action) => !settled(action) && action.text.trim()).slice(0, 8);
  const days = checksLeft(handoff).map((check) => fullDay(check.day));
  const when = [handoff.due && `Could you have it done by ${fullDay(handoff.due)}?`, days.length && `I'll check in on ${list(days)}, to make sure you have everything you need.`].filter(Boolean).join(" ");
  return [
    `Hi ${first},`,
    `This is what I'm after: ${ends(nameOfBlock(block))}`,
    handoff.why.trim() && `Why it matters: ${ends(handoff.why)}`,
    handoff.actionId && `What I'd love for you to take on: ${ends(whatOf(data, handoff))} Find your own way to do it.`,
    ideas.length && `Here's where I'd start, but find your own way:\n${ideas.map((action) => `- ${action.text.trim()}`).join("\n")}`,
    // Time of Your Life, Day 7 track 6: asking for ideas is part of handing it over
    !handoff.actionId && "Can you think of anything I haven't?",
    when,
    "Will you take this on?",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function thanksFor(data: Data, handoff: Handoff): string {
  const why = handoff.why.trim();
  return [`${nameOf(data, handoff.personId)}, thank you.`, `You took this on: ${ends(whatOf(data, handoff))}`, why && `And here's why it mattered: ${ends(why)}`, "I couldn't have done it the same way without you."].filter(Boolean).join("\n\n");
}

/* ---- Changes ---- */

/** The person with this name, added if they're new */
export function personNamed(draft: Data, name: string): string {
  const same = draft.people.find((one) => one.name.trim().toLowerCase() === name.trim().toLowerCase());
  if (same) return same.id;
  const made = { id: newId(), name: name.trim() };
  draft.people.push(made);
  return made.id;
}

export function handOver(draft: Data, what: Pick<Handoff, "personId" | "blockId" | "actionId" | "why" | "due"> & { days: Day[] }): string {
  const { days, ...rest } = what;
  const id = newId();
  if (rest.actionId) mark(draft, rest.blockId, rest.actionId, "leveraged");
  draft.handoffs = draft.handoffs.filter((one) => one.blockId !== rest.blockId || one.actionId !== rest.actionId);
  draft.handoffs.push({ ...rest, id, checkIns: days.map((day) => ({ id: newId(), day, done: false })), status: "asked", createdOn: today() });
  return id;
}

/** It's mine again. An action opens up again too. */
export function takeBack(draft: Data, id: string) {
  const handoff = find(draft, id);
  if (!handoff) return;
  if (handoff.actionId && actionOf(draft, handoff)?.status === "leveraged") mark(draft, handoff.blockId, handoff.actionId, "open");
  // Time from a day that has gone by waits for a new one
  for (const slot of handoff.freed ?? []) draft.slots.push(slot.day !== null && slot.day < today() ? { ...slot, day: null, start: null } : slot);
  draft.handoffs = draft.handoffs.filter((one) => one.id !== id);
}

/** Block Time that's still ahead for a whole Result someone else has now */
export const timeAhead = (data: Data, handoff: Handoff) => (handoff.actionId ? [] : data.slots.filter((slot) => slot.kind === "block" && slot.blockId === handoff.blockId && (slot.day === null || slot.day >= today())));
/** The person decides about that time, once */
export function freeOrKeep(draft: Data, id: string, free: boolean) {
  const handoff = find(draft, id);
  if (!handoff) return;
  if (!free) {
    handoff.keepsTime = true;
    return;
  }
  handoff.freed = timeAhead(draft, handoff);
  const gone = new Set(handoff.freed.map((slot) => slot.id));
  draft.slots = draft.slots.filter((slot) => !gone.has(slot.id));
}
/** Now it's really with them */
export const saidYes = (draft: Data, id: string) => {
  const handoff = find(draft, id);
  if (handoff) handoff.status = "agreed";
};
/** Some of it came back. That's done, and what's left is still with them. */
export function partDone(draft: Data, id: string, left: string) {
  const handoff = find(draft, id);
  if (!handoff) return;
  const actions = findBlock(draft, handoff.blockId)?.actions ?? [];
  const at = actions.findIndex((one) => one.id === handoff.actionId);
  if (at < 0) return;
  const rest = newAction(left.trim(), { must: actions[at].must, minutes: actions[at].minutes, status: "leveraged" });
  Object.assign(actions[at], { status: "done", doneOn: today() });
  actions.splice(at + 1, 0, rest);
  goingWell(draft, id);
  handoff.actionId = rest.id;
  if (!checksLeft(handoff).length) addCheck(draft, id, firstCheck(handoff.due, false));
}

const checked = (handoff: Handoff, now: Day) => handoff.checkIns.forEach((check) => check.day <= now && (check.done = true));

export function goingWell(draft: Data, id: string) {
  const handoff = find(draft, id);
  if (!handoff) return;
  checked(handoff, today());
  handoff.status = "agreed";
}
/** They need help, so the next check-in is soon */
export function needsMe(draft: Data, id: string) {
  const handoff = find(draft, id);
  if (!handoff) return;
  goingWell(draft, id);
  addCheck(draft, id, addDays(today(), 1));
}
/** What they need from me becomes part of the plan */
export const addHelp = (draft: Data, id: string, text: string) => {
  const handoff = find(draft, id);
  if (handoff) findBlock(draft, handoff.blockId)?.actions.push(newAction(`For ${nameOf(draft, handoff.personId)}: ${text.trim()}`));
};
/** It came back done. The action is done too. A whole Result is only reached when its owner says so. */
export function cameDone(draft: Data, id: string) {
  const handoff = find(draft, id);
  if (!handoff) return;
  if (handoff.actionId) mark(draft, handoff.blockId, handoff.actionId, "done");
  handoff.status = "done";
  handoff.checkIns.forEach((check) => (check.done = true));
  draft.handoffs = [...draft.handoffs.filter((one) => one !== handoff), handoff];
}
/** Not finished after all */
export function notYet(draft: Data, id: string) {
  const handoff = find(draft, id);
  if (!handoff) return;
  handoff.status = "agreed";
  if (handoff.actionId) mark(draft, handoff.blockId, handoff.actionId, "leveraged");
}
export function addCheck(draft: Data, id: string, day: Day) {
  const handoff = find(draft, id);
  if (handoff && !checksLeft(handoff).some((check) => check.day === day)) handoff.checkIns.push({ id: newId(), day, done: false });
}

/** A good first day to check in: halfway to when it's needed, or in a few days */
export function firstCheck(due: Day | null, whole: boolean): Day {
  const now = today();
  if (!due) return addDays(now, whole ? 7 : 2);
  return addDays(now, Math.max(0, Math.floor(daysBetween(now, due) / 2)));
}
