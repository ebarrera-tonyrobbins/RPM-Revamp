"use client";

import { Tip } from "@/components/shared/tip";
import type { Moves } from "@/components/shared/time-grid/use-moves";
import { useUi } from "@/components/shared/ui-context";
import { Dot } from "@/components/shared/category";
import { colorOf, findBlock, nameOfBlock, waitingSlots } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Data, Day, Slot } from "@/lib/data/types";
import { duration, inSentence } from "@/lib/dates";
import { nextFree } from "@/screens/result/block-time";

/** Block Time that waits for a day, by Result */
function waiting(data: Data) {
  const byResult = new Map<string, Slot[]>();
  for (const slot of waitingSlots(data)) byResult.set(slot.blockId!, [...(byResult.get(slot.blockId!) ?? []), slot]);
  return [...byResult.values()];
}

/** Block Time that waits for a day. It's only here when there is any, and it's never called late. */
export function Waiting({ now, from, moves }: { now: Day; /** The first day worth looking at */ from: Day; moves: Moves }) {
  const data = useData();
  const ui = useUi();
  const groups = waiting(data);
  if (!groups.length) return null;

  // It only suggests. The time moves once the person says so.
  const findTime = (slot: Slot) => {
    const free = nextFree(data, from, slot.length) ?? { day: from, start: null };
    ui.openTime({ day: free.day, start: free.start, slot: { ...slot, day: free.day, start: free.start } });
  };
  const label = (
    <h2 className="flex shrink-0 items-center text-label text-muted">
      <span className="whitespace-nowrap">Waiting for a day</span>
      <Tip id="blockTime" />
    </h2>
  );
  return (
    <section aria-label="Time waiting for a day" data-drop="waiting" className="flex shrink-0 items-center gap-3 rounded-control pb-3 max-md:-mx-4">
      <div className="max-md:hidden">{label}</div>
      <ul className="no-bar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto mask-r-from-[calc(100%-2rem)] max-md:px-4 md:pr-8">
        <li className="shrink-0 md:hidden">{label}</li>
        {groups.map((slots) => (
          <Chip key={slots[0].blockId} slot={slots[0]} others={slots.length - 1} now={now} moves={moves} onFind={() => findTime(slots[0])} />
        ))}
      </ul>
    </section>
  );
}

/** One Result's time. Drag it to a day, or let a button find a free hour. With more than one, the newest goes first. */
function Chip({ slot, others, now, moves, onFind }: { slot: Slot; others: number; now: Day; moves: Moves; onFind: () => void }) {
  const data = useData();
  const ui = useUi();
  const block = findBlock(data, slot.blockId);
  const name = nameOfBlock(block);
  return (
    <li className={`${colorOf(data, block?.categoryId)} flex shrink-0 items-center rounded-full ring-1 ring-line ring-inset ${moves.live?.slot.id === slot.id ? "opacity-35" : ""}`}>
      <button
        type="button"
        {...moves.grab(`move|${slot.id}`)}
        onClick={() => ui.openTime({ day: slot.day ?? now, start: slot.start, slot })}
        aria-label={`${name}, ${duration(slot.length)}${slot.day ? ` from ${inSentence(slot.day)}` : ""}${others ? `, and ${others} more` : ""}. Change it`}
        className="press flex min-h-11 cursor-grab items-center gap-2 rounded-full pr-1.5 pl-3 text-label hover:bg-subtle md:min-h-8 md:text-caption"
      >
        <Dot />
        <span dir="auto" className="max-w-48 truncate">{name}</span>
        <span className="text-muted tabular-nums">
          {duration(slot.length)}
          {others > 0 && ` +${others}`}
        </span>
      </button>
      <button type="button" onClick={onFind} aria-label={`Find time for ${name}`} className="press min-h-11 cursor-pointer rounded-full px-3 text-label font-medium hover:bg-subtle md:min-h-8 md:text-caption">
        Find time
      </button>
    </li>
  );
}
