"use client";

import type { ReactNode } from "react";
import { Dot } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { colorOf, findCategory, handedOver, minutesOf, mustsOf, nameOfBlock, settled, slotsOn, withWhom } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Block, Day, Slot } from "@/lib/data/types";
import { clock, duration, format } from "@/lib/dates";
import { acrossOf, giveAcross } from "./across";
import { give, short, weekday } from "./moves";
import { GONE, MenuHead, SlotButton, type Board } from "./slot-menu";

/** The same seven columns everywhere, so every hour stands under its day */
export const WIDE = "grid grid-cols-[minmax(13rem,1fr)_repeat(7,minmax(0,4.25rem))] gap-x-1 lg:grid-cols-[minmax(17.5rem,1fr)_repeat(7,minmax(0,6rem))]";
export const NARROW = "grid grid-cols-7 gap-x-1";

const sum = (slots: Slot[]) => slots.reduce((all, slot) => all + slot.length, 0);

/** One Result across the week. Wide: its name, then its days. On a phone: its name, with seven round days for the thumb under it. */
export function ResultHours({ block, board, wide, brief, more }: { block: Block; board: Board; wide: boolean; brief?: boolean; more?: ReactNode }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const { days, drag } = board;
  const mine = data.slots.filter((slot) => slot.kind === "block" && slot.blockId === block.id);
  const handoff = block.achievedOn ? undefined : handedOver(data, block.id);
  const total = sum(mine.filter((slot) => slot.day && days.includes(slot.day)));
  const musts = minutesOf(mustsOf(block).filter((action) => !settled(action)));
  const moving = drag && mine.some((slot) => slot.id === drag.id);

  const name = (
    <button type="button" onClick={() => ui.openResult(block.id)} className="press -my-1 -ml-2 block min-w-0 flex-1 cursor-pointer rounded-control px-2 py-1 text-left hover:bg-subtle thumb:-my-1.5 thumb:py-2.5">
      <span dir="auto" className={`line-clamp-2 text-body font-medium text-pretty wrap-anywhere ${block.achievedOn ? "text-muted" : ""}`}>{nameOfBlock(block)}</span>
      {/* Its why is always close by. Where the Result is already above in full, one line is enough. */}
      <span className={`mt-0.5 text-label wrap-anywhere text-muted ${brief ? "line-clamp-1" : "line-clamp-3"}`}>{block.achievedOn ? "You got this" : block.purpose || "Why is it a must?"}</span>
      {handoff && <span className="mt-0.5 block text-label wrap-anywhere text-muted">{withWhom(data, handoff)}</span>}
      {musts > 0 && !handoff && !brief && !block.achievedOn && <span className="mt-0.5 block text-label text-muted">The musts take about {duration(musts)}.</span>}
    </button>
  );
  const under = (
    <div className="flex min-h-11 items-center justify-between gap-2 md:min-h-8">
      <span className="flex min-w-0 items-center gap-1.5 text-caption text-life-ink">
        <Dot />
        <span className="truncate">{findCategory(data, block.categoryId)?.name || "No category yet"}</span>
      </span>
      <RowHours block={block} board={board} total={total} />
    </div>
  );
  const cells = days.map((day) => (
    <div key={day} data-cell={`${block.id} ${day}`} data-drop={day >= now ? day : undefined} className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-small outline-0! ${moving && drag.over === day ? "bg-life-soft" : ""}`}>
      <Cell block={block} day={day} board={board} wide={wide} />
    </div>
  ));

  if (wide)
    return (
      <li className={`${colorOf(data, block.categoryId)} ${WIDE} items-center border-b border-line py-3`}>
        <div className="min-w-0 pr-4">
          <div className="flex items-start">
            {name}
            {more}
          </div>
          {under}
        </div>
        {cells}
      </li>
    );
  return (
    <li className={`${colorOf(data, block.categoryId)} border-b border-line py-4`}>
      <div className="flex items-start gap-3">
        {name}
        {more}
      </div>
      {under}
      <div className={`${NARROW} mt-1`}>{cells}</div>
    </li>
  );
}

/** What this Result gets in all. Press it to give a whole row its hours at once. */
function RowHours({ block, board: { days, follow }, total }: { block: Block; board: Board; total: number }) {
  const data = useData();
  const now = useToday();
  const ways = block.achievedOn ? [] : acrossOf(data, block, days, now);
  const says = total > 0 ? duration(total) : "Hours";
  if (!ways.length) return total > 0 ? <p className="shrink-0 text-label whitespace-nowrap text-muted tabular-nums">{says} <span className="sr-only">in all</span></p> : null;
  return (
    <DropdownMenu
      className="shrink-0"
      align="end"
      aria-label={`Hours for ${nameOfBlock(block)}`}
      header={<MenuHead block={block} />}
      items={ways.map((way) => ({ label: way.label, description: way.description, onSelect: () => follow(giveAcross(way)) }))}
      trigger={({ triggerProps }) => (
        <button type="button" {...triggerProps} aria-label={`${says}${total > 0 ? " in all" : ""}, for ${nameOfBlock(block)}. Give several days at once`} className="press -mr-2 flex min-h-11 cursor-pointer items-center gap-1 rounded-small px-2 text-label whitespace-nowrap text-muted tabular-nums hover:bg-subtle hover:text-ink md:min-h-8">
          {says}
          <Icon name="down" size={12} />
        </button>
      )}
    />
  );
}

function Cell({ block, day, board, wide }: { block: Block; day: Day; board: Board; wide: boolean }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const slots = slotsOn(data, day).filter((slot) => slot.kind === "block" && slot.blockId === block.id);
  const letter = format(day, { weekday: "narrow" });

  if (!slots.length) {
    if (day < now || block.achievedOn) return wide ? null : <span aria-hidden="true" className="flex size-11 max-w-full items-center justify-center text-label text-muted">{letter}</span>;
    return (
      <button
        type="button"
        aria-label={`Give ${weekday(day)} time for ${nameOfBlock(block)}`}
        onClick={() => board.follow(give(data, block, day, board.days))}
        className={`press flex w-full cursor-pointer items-center justify-center ${wide ? "h-10 rounded-small text-line-strong/60 hover:bg-life-soft hover:text-life-ink focus-visible:text-life-ink" : "aspect-square max-w-11 rounded-full bg-subtle text-label text-muted"}`}
      >
        {wide ? <Icon name="plus" size={14} /> : letter}
      </button>
    );
  }
  if (wide)
    return slots.map((slot) => (
      <SlotButton key={slot.id} slot={slot} look="chip" board={board}>
        <span>{duration(slot.length)}</span>
        {slot.start !== null && <span className="text-[12px] leading-4 font-normal">{clock(slot.start)}</span>}
      </SlotButton>
    ));
  if (slots.length === 1)
    return (
      <SlotButton slot={slots[0]} look="round" board={board}>
        <span>{short(slots[0].length)}</span>
      </SlotButton>
    );
  return (
    <DropdownMenu
      className="w-full justify-center"
      title={`${weekday(day)}, ${duration(sum(slots))} in all`}
      items={slots.map((slot) => ({ label: duration(slot.length), description: slot.start === null ? "No hour yet" : `At ${clock(slot.start)}`, onSelect: () => ui.openTime({ day, start: slot.start, slot }) }))}
      trigger={({ triggerProps }) => (
        <button type="button" {...triggerProps} aria-label={`${weekday(day)}, ${duration(sum(slots))} in ${slots.length} parts: ${nameOfBlock(block)}`} className={`press flex aspect-square w-full max-w-11 cursor-pointer items-center justify-center rounded-full text-label font-medium tabular-nums ${day < now ? GONE : "bg-life text-white"}`}>
          {short(sum(slots))}
        </button>
      )}
    />
  );
}

/** What's already fixed, so nobody fills a day that's half gone */
export function Appointments({ board: { days }, wide }: { board: Board; wide: boolean }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const on = (day: Day) => slotsOn(data, day).filter((slot) => slot.kind === "appointment");
  if (!days.some((day) => on(day).length)) return null;
  const cells = days.map((day) => {
    const slots = on(day);
    const minutes = sum(slots);
    const looks = `press flex cursor-pointer items-center justify-center border border-line text-label text-muted tabular-nums ${wide ? "h-10 w-full rounded-small" : "aspect-square w-full max-w-11 rounded-full"} ${day < now ? "border-dashed" : "hatched"}`;
    return (
      <div key={day} className="flex min-w-0 items-center justify-center">
        {slots.length > 0 && (
          <DropdownMenu
            className="w-full justify-center"
            title={weekday(day)}
            items={slots.map((slot) => ({ label: slot.title || "Appointment", description: `${clock(slot.start ?? 0)}, ${duration(slot.length)}`, onSelect: () => ui.openTime({ day, start: slot.start, slot }) }))}
            trigger={({ triggerProps }) => (
              <button type="button" {...triggerProps} aria-label={`${weekday(day)}, ${duration(minutes)} of appointments`} className={looks}>
                {wide ? duration(minutes) : short(minutes)}
              </button>
            )}
          />
        )}
      </div>
    );
  });
  const name = <span className="text-label text-muted">Appointments</span>;
  return wide ? (
    <li className={`${WIDE} items-center py-3`}>
      {name}
      {cells}
    </li>
  ) : (
    <li className="py-4">
      {name}
      <div className={`${NARROW} mt-3`}>{cells}</div>
    </li>
  );
}
