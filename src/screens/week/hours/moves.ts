import { dropSlot, giveTime, moveSlot } from "@/lib/data/actions";
import { blockMinutesOn, blocksInWeek, isFree, mustsOf, nameOfBlock, openBlocks, slotsOf, slotsOn } from "@/lib/data/select";
import { update } from "@/lib/data/store";
import type { Block, Data, Day, Slot } from "@/lib/data/types";
import { clock, duration, format, fromDay, inSentence, minuteNow, today } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";

/* What someone can do with hours, said once for the wide grid, the phone and the menus */

export const LENGTHS = [30, 60, 90, 120, 180];
const STEP = 30;

export const weekday = (day: Day) => format(day, { weekday: "long" });
/** "1.5h" where "1h 30m" doesn't fit. Screen readers always get the long one. */
export const short = (minutes: number) => (minutes < 60 ? `${minutes}m` : `${Number((minutes / 60).toFixed(1))}h`);
/** Long words are cut in the middle of a sentence, so the sentence stays readable */
export const cut = (text: string, most = 40) => (text.length > most ? `${text.slice(0, most).trimEnd()}…` : text);

/** As long as this Result's last time in the week. The first time: what its musts need, from half an hour to two hours. */
export function usualLength(data: Data, block: Block, days: Day[]): number {
  const last = slotsOf(data, block.id).filter((slot) => slot.day && days.includes(slot.day)).at(-1);
  if (last) return last.length;
  const musts = mustsOf(block).reduce((sum, action) => sum + action.minutes, 0);
  return musts ? Math.min(Math.max(Math.ceil(musts / STEP) * STEP, STEP), 120) : 60;
}

/** One tap: a day gets time for a Result, without an hour. Returns the new slot's id. */
export function give(data: Data, block: Block, day: Day, days: Day[]): string {
  let id = "";
  update((draft) => void (id = giveTime(draft, block.id, day, usualLength(data, block, days)).id));
  return id;
}

export function setLength(slot: Slot, length: number) {
  const most = slot.start === null ? 12 * 60 : CHOICES.dayEnds - slot.start;
  update((draft) => moveSlot(draft, slot.id, { length: Math.min(Math.max(length, STEP), most) }), { merge: `length-${slot.id}` });
}
export const more = (slot: Slot) => setLength(slot, slot.length + STEP);
export const less = (slot: Slot) => setLength(slot, slot.length - STEP);

/** Moves it to another day. It keeps its hour when that hour is free there, and otherwise waits for one. */
export function toDay(data: Data, slot: Slot, day: Day) {
  const keeps = slot.start !== null && isFree(data, day, slot.start, slot.length, slot.id) && (day !== today() || slot.start > minuteNow());
  const start = keeps ? slot.start : null;
  update((draft) => moveSlot(draft, slot.id, { day, start }), `${duration(slot.length)} moved to ${inSentence(day)}${start === null ? "" : ` at ${clock(start)}`}`);
}
export const setWaiting = (slot: Slot) => update((draft) => moveSlot(draft, slot.id, { day: null }), `${duration(slot.length)} waits for a new day`);
export const remove = (slot: Slot) => update((draft) => dropSlot(draft, slot.id), `${duration(slot.length)} taken out`);

const weekend = (day: Day) => [0, 6].includes(fromDay(day).getDay());

export type Relief = { day: Day; total: number; slot?: Slot; block?: Block; to?: Day };
/** Days with more Block Time than the usual most, and a move that would help: time without a set hour first, from the Result furthest down the week's list */
export function fullDays(data: Data, days: Day[], now: Day): Relief[] {
  const open = new Set(openBlocks(data).map((block) => block.id));
  const order = blocksInWeek(data, days[0]).map((block) => block.id);
  const ahead = days.filter((day) => day >= now);
  return ahead
    .filter((day) => blockMinutesOn(data, day) > CHOICES.fullDayMinutes)
    .map((day) => {
      const total = blockMinutesOn(data, day);
      const mine = slotsOn(data, day)
        .filter((one) => one.kind === "block" && open.has(one.blockId ?? ""))
        .sort((a, b) => Number(a.start !== null) - Number(b.start !== null) || order.indexOf(b.blockId!) - order.indexOf(a.blockId!));
      // The lightest day, but a weekday's work stays on a weekday when it can
      const days = [...ahead].sort((a, b) => Number(weekend(a) !== weekend(day)) - Number(weekend(b) !== weekend(day)) || blockMinutesOn(data, a) - blockMinutesOn(data, b));
      for (const to of days) {
        const has = blockMinutesOn(data, to);
        const slot = mine.find((one) => has + one.length <= CHOICES.fullDayMinutes && has + one.length < total);
        if (slot && to !== day) return { day, total, slot, to, block: data.blocks.find((block) => block.id === slot.blockId) };
      }
      return { day, total };
    });
}

export const sayMove = ({ slot, block, to }: Relief) => (slot && block && to ? `Move ${duration(slot.length)} of “${cut(nameOfBlock(block))}” to ${weekday(to)}` : "");
