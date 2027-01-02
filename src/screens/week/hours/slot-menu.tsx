"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { useUi } from "@/components/shared/ui-context";
import type { Drag } from "@/components/shared/use-drag";
import { useToday } from "@/components/shared/use-now";
import { DropdownMenu, type DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { blockMinutesOn, colorOf, findBlock, nameOfBlock } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Block, Data, Day, Slot } from "@/lib/data/types";
import { clock, duration } from "@/lib/dates";
import { LENGTHS, less, more, remove, setLength, setWaiting, toDay, weekday } from "./moves";

/** What the rows, the days and the menus share while hours are being moved around */
export type Board = {
  days: Day[];
  drag: Drag | null;
  handle: (id: string) => object;
  /** Puts the cursor back on a slot after it moved */
  follow: (id: string) => void;
  /** Puts the cursor on the place a slot left empty */
  stay: (slot: Slot) => void;
};

/** The week's other days, each with what it already holds */
const dayItems = (data: Data, slot: Slot, { days, follow }: Board, now: Day): DropdownMenuItem[] =>
  days
    .filter((day) => day >= now && day !== slot.day)
    .map((day) => ({
      label: weekday(day),
      description: blockMinutesOn(data, day) ? `${duration(blockMinutesOn(data, day))} so far` : "Nothing yet",
      onSelect: () => {
        toDay(data, slot, day);
        follow(slot.id);
      },
    }));

/** The Result and its why, above what can be done with its time */
export const MenuHead = ({ block }: { block?: Block }) => (
  <span className="block max-w-64 px-2.5 pt-2 pb-1 max-md:max-w-none max-md:px-3.5">
    <span dir="auto" className="line-clamp-2 text-label font-medium wrap-anywhere">{nameOfBlock(block)}</span>
    {block?.purpose && <span dir="auto" className="mt-0.5 line-clamp-2 text-caption wrap-anywhere text-muted">{block.purpose}</span>}
  </span>
);

const SHAPE = {
  /** In the wide grid */
  chip: "min-h-10 w-full flex-col rounded-small px-1",
  /** Under a thumb */
  round: "aspect-square w-full max-w-11 flex-col rounded-full",
  waiting: "min-h-11 max-w-full gap-2 rounded-full px-3.5 md:min-h-9",
};
const LOOK = {
  chip: "bg-life-soft text-life-ink hover:bg-life hover:text-white aria-expanded:bg-life aria-expanded:text-white",
  round: "bg-life text-white",
  /** Time that lost its day */
  waiting: "bg-life-soft text-life-ink",
};
/** Days gone by: a fainter color behind words that read as well as any other */
export const GONE = "bg-life-soft/60 text-muted";

/** Time for one Result on one day. Press it to change it, drag it to another day, or use the arrow keys. */
export function SlotButton({ slot, look, board, children }: { slot: Slot; look: keyof typeof LOOK; board: Board; children: ReactNode }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const block = findBlock(data, slot.blockId);
  const gone = slot.day !== null && slot.day < now;
  const held = board.drag?.id === slot.id;
  const still = Boolean(block?.achievedOn);

  /** Its place is empty now, so the focus stays in that place */
  const letGo = () => {
    remove(slot);
    board.stay(slot);
  };
  const openTime = { label: slot.start === null ? "Choose an hour" : "Change the hour", onSelect: () => ui.openTime({ day: slot.day!, start: slot.start, slot }) };
  const items: DropdownMenuItem[] =
    slot.day === null
      ? [...dayItems(data, slot, board, now), { label: "Let it go", divider: true, onSelect: () => letGo() }]
      : gone
        ? [
            {
              label: "This time didn't happen",
              description: "Then it waits for a day",
              onSelect: () => {
                setWaiting(slot);
                board.follow(slot.id);
              },
            },
            { label: "Move to", submenu: dayItems(data, slot, board, now) },
          ]
        : [
            ...[...new Set([...LENGTHS, slot.length])].sort((a, b) => a - b).map((length) => ({ label: duration(length), checked: length === slot.length, onSelect: () => setLength(slot, length) })),
            { label: "Move to", divider: true, submenu: dayItems(data, slot, board, now) },
            openTime,
            {
              label: "Choose a day later",
              onSelect: () => {
                setWaiting(slot);
                board.follow(slot.id);
              },
            },
            { label: "Let it go", onSelect: () => letGo() },
          ];

  const keys = (e: KeyboardEvent) => {
    if (gone || !slot.day) return;
    const side = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    const day = side ? board.days[board.days.indexOf(slot.day) + side] : undefined;
    if (e.key === "+" || e.key === "=") more(slot);
    else if (e.key === "-") less(slot);
    else if (day && day >= now) {
      toDay(data, slot, day);
      board.follow(slot.id);
    } else return;
    e.preventDefault();
  };

  const name = `${slot.day ? `${weekday(slot.day)}, ${duration(slot.length)}${slot.start === null ? "" : ` at ${clock(slot.start)}`}` : `${duration(slot.length)}, waiting for a day`}: ${nameOfBlock(block)}`;
  const shape = `press flex cursor-pointer items-center justify-center text-label leading-4 font-medium tabular-nums ${SHAPE[look]} ${gone ? GONE : LOOK[look]}`;
  if (still || (gone && !board.days.some((day) => day >= now))) return <span aria-label={name} role="img" className={`${shape} pointer-events-none`}>{children}</span>;
  return (
    <DropdownMenu
      className={look === "waiting" ? "max-w-full min-w-0" : "w-full justify-center"}
      aria-label={name}
      header={<MenuHead block={block} />}
      items={items}
      trigger={({ open, triggerProps }) => (
        <button
          type="button"
          {...triggerProps}
          {...(open ? {} : board.handle(slot.id))}
          data-slot-id={slot.id}
          aria-label={name}
          onKeyDown={(e) => !open && keys(e)}
          className={`${shape} ${colorOf(data, block?.categoryId)} ${held ? "lifted relative" : board.drag ? "pointer-events-none" : ""}`}
          style={held ? { transform: `translate(${board.drag!.dx}px, ${board.drag!.dy}px)` } : undefined}
        >
          {children}
        </button>
      )}
    />
  );
}
