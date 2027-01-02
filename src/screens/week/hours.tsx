"use client";

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Icon } from "@/components/shared/icon";
import { EmptyNote } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { useDrag } from "@/components/shared/use-drag";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { makeResult, weekIn } from "@/lib/data/actions";
import { blocksInWeek, colorOf, findBlock, nameOfBlock, openBlocks, waitingSlots } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day, Slot } from "@/lib/data/types";
import { duration, weekOf } from "@/lib/dates";
import { focusOn } from "./hours/focus";
import { cut, fullDays, sayMove, toDay, weekday } from "./hours/moves";
import { Appointments, NARROW, ResultHours, WIDE } from "./hours/rows";
import { SlotButton, type Board } from "./hours/slot-menu";
import { DayShape, useScale } from "./hours/week-shape";

/** Hours committed to each Result, day by day, before anything has a clock time. Used on This Week and inside the weekly plan. */
export function Hours({
  week,
  more,
  brief,
}: {
  /** Any day in the week, usually its Monday */
  week: Day;
  /** A menu beside each Result, where this is the week's own list of them */
  more?: (block: Block) => ReactNode;
  /** Results that are already on the page in full, right above. Here one quiet line with their why is enough. */
  brief?: (block: Block) => boolean;
}) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const box = useRef<HTMLDivElement>(null);
  const wide = useWide(box, 640);
  const days = weekOf(week);
  const scale = useScale(days);
  const { drag, handle } = useDrag({
    onDrop: ({ id, over }) => {
      const slot = data.slots.find((one) => one.id === id);
      if (slot && over && over !== slot.day) toDay(data, slot, over);
    },
  });
  const follow = (id: string) => focusOn(() => box.current?.querySelector<HTMLElement>(`[data-slot-id="${id}"]`));
  const stay = (slot: Slot) => focusOn(...[`[data-cell="${slot.blockId} ${slot.day}"] button`, "[data-slot-id]", "button"].map((find) => () => box.current?.querySelector<HTMLElement>(find)));
  const board: Board = { days, drag, handle, follow, stay };

  const blocks = blocksInWeek(data, week).filter((block) => more || !block.achievedOn || data.slots.some((slot) => slot.blockId === block.id && slot.day && days.includes(slot.day)));
  const open = new Set(openBlocks(data).map((block) => block.id));
  const waiting = days[6] < now ? [] : waitingSlots(data).filter((slot) => open.has(slot.blockId ?? ""));

  if (!blocks.length && !waiting.length)
    return (
      <div ref={box}>
        <EmptyNote
          action={
            <Button
              variant="secondary"
              icon={<Icon name="plus" size={14} />}
              onClick={() => {
                let id = "";
                update((draft) => {
                  id = makeResult(draft);
                  weekIn(draft, week).blockIds.push(id);
                });
                ui.openResult(id);
              }}
            >
              A new Result
            </Button>
          }
        >
          Once this week has a Result, you decide here how many hours it gets, and on which days.
        </EmptyNote>
      </div>
    );

  return (
    <div ref={box}>
      {waiting.length > 0 && (
        <div className="mb-6">
          <p className="text-label text-muted">Waiting for a day</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {waiting.map((slot) => (
              <li key={slot.id} className={`${colorOf(data, findBlock(data, slot.blockId)?.categoryId)} flex max-w-full min-w-0`}>
                <SlotButton slot={slot} look="waiting" board={board}>
                  <span className="shrink-0">{duration(slot.length)}</span>
                  <span className="truncate font-normal">{cut(nameOfBlock(findBlock(data, slot.blockId)), 44)}</span>
                </SlotButton>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className={`sticky top-0 z-20 -mx-2 border-b border-line bg-page/95 px-2 pt-3 pb-1 md:top-15 ${wide ? WIDE : NARROW}`}>
        {wide && <span />}
        {days.map((day) => (
          <div key={day} data-drop={day >= now ? day : undefined} className="min-w-0 outline-0!">
            <DayShape day={day} scale={scale} compact={!wide} over={drag?.over === day} />
          </div>
        ))}
      </div>
      <ul>
        {blocks.map((block) => (
          <ResultHours key={block.id} block={block} board={board} wide={wide} brief={brief?.(block)} more={more?.(block)} />
        ))}
        <Appointments board={board} wide={wide} />
      </ul>
      <FullDays days={days} follow={follow} />
    </div>
  );
}

/** A day with a lot in it, as plain information, with one move that would even things out */
function FullDays({ days, follow }: { days: Day[]; follow: (id: string) => void }) {
  const data = useData();
  const now = useToday();
  const full = fullDays(data, days, now);
  if (!full.length) return null;
  return (
    <ul role="status" className="mt-4 flex flex-col gap-2">
      {full.map((one) => (
        <li key={one.day} className="text-body text-pretty">
          {weekday(one.day)} holds {duration(one.total)} of Block Time.
          {one.slot && one.to && (
            <>
              {` ${weekday(one.to)} has room. `}
              <button type="button" onClick={() => {
                  toDay(data, one.slot!, one.to!);
                  follow(one.slot!.id);
                }} className="min-h-9 cursor-pointer text-left font-medium wrap-anywhere underline underline-offset-4">
                {sayMove(one)}
              </button>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Is the place it was put wide enough for seven days side by side? It can be used in a narrow spot on a big screen too. */
function useWide(box: RefObject<HTMLElement | null>, from: number) {
  // A good first guess from the window, so nothing has to change shape right after opening
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.innerWidth >= 768);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const look = () => setWide(el.clientWidth >= from);
    look();
    const watch = new ResizeObserver(look);
    watch.observe(el);
    return () => watch.disconnect();
  }, [box, from]);
  return wide;
}
