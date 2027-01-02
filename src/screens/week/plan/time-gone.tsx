"use client";

import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { useMinute, useToday } from "@/components/shared/use-now";
import { moveSlot } from "@/lib/data/actions";
import { nameOfBlock, slotsOf } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day, Slot } from "@/lib/data/types";
import { addDays, clock, duration } from "@/lib/dates";
import { weekday } from "../hours/moves";
import { focusOn } from "../hours/focus";
import { behind } from "./week-results";
import { weekWords } from "./which-week";

const sum = (slots: Slot[]) => slots.reduce((all, slot) => all + slot.length, 0);
const LINK = "min-h-11 cursor-pointer text-left underline underline-offset-4 hover:text-ink md:min-h-8";

/** The time a Result had in the week before. It counts as used, unless the person says that time didn't happen. Then it waits for a day. It's only ever about the hours, never about the Result. */
export function TimeGone({ block, week }: { block: Block; week: Day }) {
  const data = useData();
  const now = useToday();
  const old = behind(data, block, week, now, useMinute());
  const waiting = sum(slotsOf(data, block.id).filter((slot) => slot.day === null));
  const name = nameOfBlock(block);
  const id = `gone-${block.id}`;
  const didNot = (slots: Slot[]) => {
    const ids = slots.map((slot) => slot.id);
    update((draft) => ids.forEach((one) => moveSlot(draft, one, { day: null })), `${duration(sum(slots))} is waiting for a day`);
    // The line says what just changed
    focusOn(id);
  };
  if (!old.length && !waiting) return null;
  const before = weekWords(addDays(week, -7), now);
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-label text-muted">
      <span id={id} className="outline-none tabular-nums">
        {old.length > 0 && `It had ${duration(sum(old))} ${before}.`} {waiting > 0 && `${duration(waiting)} ${old.length ? "more " : ""}is waiting for a day.`}
      </span>
      {old.length === 1 && (
        <button type="button" aria-label={`That time didn't happen: ${duration(old[0].length)} on ${weekday(old[0].day!)} for ${name}`} onClick={() => didNot(old)} className={LINK}>
          That time didn&apos;t happen
        </button>
      )}
      {old.length > 1 && (
        <DropdownMenu
          title="Which time didn't happen?"
          items={[
            ...old.map((slot) => ({ label: `${weekday(slot.day!)}${slot.start === null ? "" : ` at ${clock(slot.start)}`}`, description: duration(slot.length), onSelect: () => didNot([slot]) })),
            { label: "None of it happened", divider: true, description: `${duration(sum(old))} waits for a day`, onSelect: () => didNot(old) },
          ]}
          trigger={({ triggerProps }) => (
            <button type="button" {...triggerProps} aria-label={`Some of that didn't happen: ${duration(sum(old))} for ${name}`} className={LINK}>
              Some of that didn&apos;t happen
            </button>
          )}
        />
      )}
    </div>
  );
}
