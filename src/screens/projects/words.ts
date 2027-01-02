import type { Block, Data, Day, Handoff, Project } from "@/lib/data/types";
import { nameOfBlock } from "@/lib/data/select";
import { clock, inSentence } from "@/lib/dates";
import { nameOf } from "@/screens/leverage/handoffs";
import { nextStep, type Step } from "./data/read";

export const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
export const capital = (text: string) => text.slice(0, 1).toUpperCase() + text.slice(1);
/** "tomorrow at 10 AM", or only the day while there's no hour */
export const when = (slot: { day: Day | null; start: number | null }) => (slot.day ? `${inSentence(slot.day)}${slot.start === null ? "" : ` at ${clock(slot.start)}`}` : "");

const name = (block: Block) => nameOfBlock(block);
/** "Ana" or "Ana and Luis" */
export const whoHas = (data: Data, handoffs: Handoff[]) => {
  const names = [...new Set(handoffs.map((one) => nameOf(data, one.personId)))];
  return names.length < 2 ? names.join() : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
};

const line = (data: Data, step: Step): { lead: string; rest?: string } => {
  switch (step.kind) {
    case "why":
      return { lead: "Say why it's a must" };
    case "empty":
      return { lead: "Empty your head of everything it could take" };
    case "gather":
      return { lead: "Gather your thoughts into a few Results" };
    case "name":
      return { lead: "Say what you want from each group" };
    case "star":
      return { lead: "Star the Results it can't do without" };
    case "aside":
      return { lead: "Bring back a Result you set aside" };
    case "time":
      return { lead: name(step.block), rest: step.waiting ? "needs a new day" : "needs time" };
    case "result":
      return { lead: name(step.block), rest: step.slot ? when(step.slot) : undefined };
    case "with":
      return { lead: name(step.block), rest: `with ${whoHas(data, step.handoffs)}` };
    case "reach":
      return { lead: step.all ? "Everything it needed is reached. Is this yours now?" : "Every must is reached. Is this yours now?" };
  }
};
/** What moves a project next, in one line */
export const nextLine = (data: Data, project: Project, now: Day) => line(data, nextStep(data, project, now));
