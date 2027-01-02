"use client";

import { Tip } from "@/components/shared/tip";
import type { Moves } from "@/components/shared/time-grid/use-moves";
import { short } from "@/components/shared/time-grid/words";
import { useUi } from "@/components/shared/ui-context";
import { Dot } from "@/components/shared/category";
import { Button } from "@/components/ui/button";
import { colorOf, findBlock, leftBehind, nameOfBlock, waitingSlots } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Data, Day, Slot } from "@/lib/data/types";
import { duration, inSentence } from "@/lib/dates";
import { nextFree, onDay } from "@/screens/result/block-time";

/** Left where it was on purpose. Kept with the tips already seen, until a slot can say this itself. */
const stays = (slot: Slot) => `stays-${slot.id}`;

/** Block Time that needs a new day, one line per Result, newest first */
function needsDay(data: Data, now: Day) {
  const past = leftBehind(data, now).filter((slot) => !data.seen.includes(stays(slot)));
  const all = [...waitingSlots(data), ...past.sort((a, b) => b.day!.localeCompare(a.day!))];
  const byResult = new Map<string, Slot[]>();
  for (const slot of all) byResult.set(slot.blockId!, [...(byResult.get(slot.blockId!) ?? []), slot]);
  return { groups: [...byResult.values()], past };
}

/** Block Time that waits for a new day. It's only here when there is any, and it's never called late. */
export function Waiting({ now, from, moves, onPlaced }: { now: Day; /** The first day worth looking at */ from: Day; moves: Moves; onPlaced: (day: Day) => void }) {
  const data = useData();
  const { groups, past } = needsDay(data, now);
  if (!groups.length) return null;

  const findTime = (slot: Slot) => {
    const free = nextFree(data, from, slot.length) ?? { day: from, start: null };
    moves.setLanded(slot.id);
    moves.put(slot, { day: free.day, start: free.start, length: slot.length });
    onPlaced(free.day);
  };
  const label = (
    <h2 className="flex shrink-0 items-center text-label text-muted">
      <span className="whitespace-nowrap">Needs a new day</span>
      <Tip id="blockTime" />
    </h2>
  );
  const leave = past.length > 0 && (
    <Button
      size="sm"
      variant="ghost"
      className="shrink-0"
      onClick={() => update((draft) => void draft.seen.push(...past.map(stays)), past.length === 1 ? `${short(nameOfBlock(findBlock(data, past[0].blockId)))} stays ${onDay(past[0].day!)}` : "They stay where they were")}
    >
      Leave {past.length === 1 ? "it" : "them"}
    </Button>
  );
  return (
    <section aria-label="Time that needs a new day" data-drop="waiting" className="flex shrink-0 items-center gap-3 rounded-control pb-3 max-md:-mx-4">
      <div className="max-md:hidden">{label}</div>
      <ul className="no-bar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto mask-r-from-[calc(100%-2rem)] max-md:px-4 md:pr-8">
        <li className="shrink-0 md:hidden">{label}</li>
        {groups.map((slots) => (
          <Chip key={slots[0].blockId} slot={slots[0]} others={slots.length - 1} now={now} moves={moves} onFind={() => findTime(slots[0])} />
        ))}
        {leave && <li className="shrink-0 pr-4 md:hidden">{leave}</li>}
      </ul>
      <div className="max-md:hidden">{leave}</div>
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
        <span className="max-w-48 truncate">{name}</span>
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
