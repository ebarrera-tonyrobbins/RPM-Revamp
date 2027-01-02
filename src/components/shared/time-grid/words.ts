import { findBlock, nameOfBlock } from "@/lib/data/select";
import type { Data, Day, Slot } from "@/lib/data/types";
import { clock, duration, inSentence } from "@/lib/dates";

export const nameOfSlot = (data: Data, slot: Slot) => (slot.kind === "block" ? nameOfBlock(findBlock(data, slot.blockId)) : slot.title.trim() || "Appointment");

/** Short enough for a message, cut between words */
export const short = (text: string, most = 28) => {
  if (text.length <= most) return text;
  const cut = text.slice(0, most);
  return `${cut.slice(0, cut.lastIndexOf(" ") > most / 2 ? cut.lastIndexOf(" ") : most).replace(/[\s,.;:]+$/, "")}…`;
};

/** "10 to 11:30 AM", or "11 AM to 1 PM" */
export const fromTo = (start: number, length: number) => {
  const [from, to] = [clock(start), clock(start + length)];
  return `${from.slice(-2) === to.slice(-2) ? from.slice(0, -3) : from} to ${to}`;
};

/** What a move did, in one line: it names what moved */
export function moved(data: Data, slot: Slot, to: { day: Day | null; start: number | null; length: number }) {
  const name = short(nameOfSlot(data, slot));
  if (to.day === null) return `${name} is waiting for a new day`;
  if (to.day === slot.day && to.start === slot.start) return `${name} now takes ${duration(to.length)}`;
  if (to.start === null) return `${name} moved to ${inSentence(to.day)}, no hour yet`;
  if (to.length !== slot.length) return `${name} now runs ${fromTo(to.start, to.length)}`;
  return `${name} moved to ${inSentence(to.day)} at ${clock(to.start)}`;
}
