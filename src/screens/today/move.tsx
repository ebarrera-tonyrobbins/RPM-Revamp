"use client";

import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { freeTime, moveSlot } from "@/lib/data/actions";
import { nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day, Slot } from "@/lib/data/types";
import { clock, inSentence, minuteNow } from "@/lib/dates";
import { dayItems } from "./bits";

/** Ways to move Block Time: later the same day, to another day, or to wait for one */
export function useMoves(day: Day) {
  const data = useData();
  const ui = useUi();
  const later = (slot: Slot) => freeTime(data, day, slot.length, Math.max(minuteNow(), (slot.start ?? 0) + slot.length));
  const toLater = (slot: Slot, start: number) => update((draft) => moveSlot(draft, slot.id, { day, start }), `Moved to ${clock(start)}`);
  const toDay = (slot: Slot, to: Day | null) => update((draft) => moveSlot(draft, slot.id, { day: to, start: null }), to ? `Moved to ${inSentence(to)}` : "Its time waits for a new day");
  const items = (slot: Slot) => {
    const at = later(slot);
    return [...(at === null || at === slot.start ? [] : [{ label: `Later, at ${clock(at)}`, onSelect: () => toLater(slot, at) }]), { label: "Choose an hour", onSelect: () => ui.openTime({ day, start: slot.start, slot }) }, ...dayItems(day, (to) => toDay(slot, to))];
  };
  return { later, toLater, toDay, items };
}

/** On the light: a quiet way to move the time. When it has gone by, the two likely moves are one tap each. */
export function MoveTime({ block, slot, day, passed }: { block: Block; slot: Slot; day: Day; passed: boolean }) {
  const moves = useMoves(day);
  const at = passed ? moves.later(slot) : null;
  return (
    <>
      {at !== null && (
        <Button variant="secondary" onClick={() => moves.toLater(slot, at)}>
          {`Later, at ${clock(at)}`}
        </Button>
      )}
      <DropdownMenu
        title="Move its time to"
        items={passed ? dayItems(day, (to) => moves.toDay(slot, to)) : moves.items(slot)}
        trigger={({ triggerProps }) => (
          <Button variant={passed ? "secondary" : "ghost"} {...triggerProps} aria-label={`${passed ? "Another day" : "Move its time"}: ${nameOfBlock(block)}`}>
            {passed ? "Another day" : "Move"}
          </Button>
        )}
      />
    </>
  );
}
