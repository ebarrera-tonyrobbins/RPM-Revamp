"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { moveSlot } from "@/lib/data/actions";
import { blockMinutesOn, colorOf, findBlock, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Day, Slot } from "@/lib/data/types";
import { addDays, clock, duration, format, minuteNow } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import { useUi } from "./ui-context";
import { useDrag, type Drag } from "./use-drag";
import { useMinute, useToday } from "./use-now";

const FIRST = CHOICES.dayStarts;
const LAST = CHOICES.dayEnds;
const HOUR = 56;
const TALL = ((LAST - FIRST) / 60) * HOUR;
const y = (minutes: number) => ((minutes - FIRST) / 60) * HOUR;
const snap = (minutes: number) => Math.round(minutes / 15) * 15;
const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

/** Slots that overlap sit side by side */
function lanes(slots: (Slot & { start: number })[]) {
  const placed: { slot: Slot & { start: number }; lane: number; of: number }[] = [];
  let cluster: typeof placed = [];
  let end = -1;
  const close = () => {
    const of = Math.max(0, ...cluster.map((one) => one.lane)) + 1;
    cluster.forEach((one) => (one.of = of));
    cluster = [];
  };
  for (const slot of [...slots].sort((a, b) => a.start - b.start || b.length - a.length)) {
    if (slot.start >= end) close();
    let lane = 0;
    while (cluster.some((one) => one.lane === lane && one.slot.start + one.slot.length > slot.start)) lane++;
    const one = { slot, lane, of: 1 };
    placed.push(one);
    cluster.push(one);
    end = Math.max(end, slot.start + slot.length);
  }
  close();
  return placed;
}

/**
 * One day or several, hour by hour. Block Time moves and stretches by mouse, by touch after a short press, or with arrow keys.
 * Appointments stay put. Block Time with a day but no hour waits at the top and can be dragged into the day.
 */
export function TimeGrid({ days, selected, onPick, className = "h-[70dvh]" }: { days: Day[]; selected?: string | null; onPick?: (blockId: string) => void; className?: string }) {
  const data = useData();
  const ui = useUi();
  const minute = useMinute();
  const now = useToday();
  const scroller = useRef<HTMLDivElement>(null);
  const [said, setSaid] = useState("");
  const many = days.length > 1;
  const open = onPick ?? ui.openResult;

  const key = days[0];
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTop = Math.max(0, y(minuteNow()) - 140);
    const column = el.querySelector<HTMLElement>(`[data-day="${now}"]`);
    if (column && days.length > 1) el.scrollLeft = Math.max(0, column.offsetLeft - 56);
    // Only when other days are shown, not every minute
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  /** Where a drag would put a slot right now */
  const aim = (drag: Drag): Slot | null => {
    const [mode, id] = drag.id.split(":");
    const slot = data.slots.find((one) => one.id === id);
    if (!slot) return null;
    if (mode === "size" && slot.start !== null) return { ...slot, length: clamp(snap(slot.length + (drag.dy / HOUR) * 60), 15, LAST - slot.start) };
    const columns = [...(scroller.current?.querySelectorAll<HTMLElement>("[data-day]") ?? [])];
    const over = columns.find((el) => {
      const box = el.getBoundingClientRect();
      return drag.x >= box.left && drag.x < box.right;
    });
    const hours = over?.querySelector("[data-hours]")?.getBoundingClientRect();
    if (!over || !hours) return slot;
    const head = scroller.current!.querySelector("[data-head]")?.getBoundingClientRect().bottom ?? 0;
    // Over the strip at the top: that day, without an hour
    if (drag.y < head) return { ...slot, day: over.dataset.day!, start: null };
    return { ...slot, day: over.dataset.day!, start: clamp(snap(((drag.y - drag.grabY - hours.top) / HOUR) * 60 + FIRST), FIRST, LAST - Math.min(slot.length, LAST - FIRST)) };
  };
  const [ghost, setGhost] = useState<Slot | null>(null);
  const write = (next: Slot) => {
    update((draft) => moveSlot(draft, next.id, { day: next.day, start: next.start, length: next.length }));
    setSaid(`${nameOfBlock(findBlock(data, next.blockId))}, ${next.day ? format(next.day, { weekday: "long" }) : ""}${next.start === null ? "" : ` at ${clock(next.start)}`}, ${duration(next.length)}`);
  };
  const { drag, handle } = useDrag({
    onMove: (at) => setGhost(aim(at)),
    onDrop: (at) => {
      const next = aim(at);
      const was = data.slots.find((one) => one.id === next?.id);
      if (next && was && (next.day !== was.day || next.start !== was.start || next.length !== was.length)) write(next);
      setGhost(null);
    },
  });

  const nudge = (e: KeyboardEvent, slot: Slot) => {
    if (slot.kind !== "block" || slot.start === null) return;
    const by = e.key === "ArrowUp" ? -15 : e.key === "ArrowDown" ? 15 : 0;
    const side = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!by && !(side && many)) return;
    e.preventDefault();
    if (side) {
      const day = addDays(slot.day!, side);
      if (days.includes(day)) write({ ...slot, day });
    } else if (e.shiftKey) write({ ...slot, length: clamp(slot.length + by, 15, LAST - slot.start) });
    else write({ ...slot, start: clamp(slot.start + by, FIRST, LAST - slot.length) });
  };

  const live = drag && ghost ? ghost : null;
  const slots = data.slots.map((slot) => (slot.id === live?.id ? live : slot));
  const hours = Array.from({ length: (LAST - FIRST) / 60 }, (_, i) => FIRST + i * 60);
  const loose = (day: Day) => slots.filter((slot) => slot.day === day && slot.start === null);
  const anyLoose = days.some((day) => loose(day).length);

  const label = (slot: Slot) => {
    const block = findBlock(data, slot.blockId);
    return slot.kind === "block" ? nameOfBlock(block) : slot.title || "Appointment";
  };

  return (
    <div ref={scroller} className={`relative overflow-auto overscroll-contain rounded-card bg-surface shadow-card ${className}`}>
      <div className={many ? "min-w-[56rem] md:min-w-0 lg:min-w-0" : ""}>
        {(many || anyLoose) && (
          <div data-head className="sticky top-0 z-30 flex border-b border-line bg-surface">
            <div className="sticky left-0 z-10 w-14 shrink-0 bg-surface" />
            {days.map((day) => (
              <div key={day} className={`min-w-0 flex-1 px-1 py-2 ${many ? "border-l border-line" : ""}`}>
                {many && (
                  <div className="text-center">
                    <div className="text-caption text-muted">{format(day, { weekday: "short" })}</div>
                    <div className={`mx-auto flex size-7 items-center justify-center rounded-full text-label tabular-nums ${day === now ? "bg-ink text-surface" : ""}`}>{format(day, { day: "numeric" })}</div>
                    <div className="text-caption text-muted tabular-nums">{blockMinutesOn(data, day) ? duration(blockMinutesOn(data, day)) : ""}</div>
                  </div>
                )}
                {loose(day).map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    {...handle(`move:${slot.id}`)}
                    onClick={() => (slot.blockId ? open(slot.blockId) : ui.openTime({ day, start: null, slot }))}
                    className={`${colorOf(data, findBlock(data, slot.blockId)?.categoryId)} press mt-1 block w-full cursor-grab truncate rounded-small border border-dashed border-life-ink/50 bg-life-soft px-2 py-1.5 text-left text-caption font-medium text-life-ink`}
                  >
                    {label(slot)} <span className="font-normal">{duration(slot.length)}, no hour yet</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
        <div className="flex">
          <div className="sticky left-0 z-20 w-14 shrink-0 bg-surface" style={{ height: TALL + 20 }}>
            {hours.map((hour) => (
              <span key={hour} className={`absolute right-2 text-[11px] leading-4 text-muted tabular-nums ${hour === FIRST ? "translate-y-0" : "-translate-y-1/2"} ${!many && days[0] === now && Math.abs(minute - hour) < 16 ? "opacity-0" : ""}`} style={{ top: y(hour) + 4 }}>
                {clock(hour)}
              </span>
            ))}
          </div>
          {days.map((day) => (
            <div key={day} data-day={day} className={`min-w-0 flex-1 ${many ? "border-l border-line" : ""} ${many && day === now ? "bg-page/60" : ""}`}>
              <div data-hours className="relative mt-1" style={{ height: TALL + 16 }}>
                {hours.map((hour) => (
                  <button
                    key={hour}
                    type="button"
                    aria-label={`Use ${format(day, { weekday: "long" })} at ${clock(hour)}`}
                    onClick={() => ui.openTime({ day, start: hour })}
                    className="absolute inset-x-0 cursor-pointer border-t border-line -outline-offset-2 hover:bg-subtle/60"
                    style={{ top: y(hour), height: HOUR }}
                  />
                ))}
                {lanes(slots.filter((slot): slot is Slot & { start: number } => slot.day === day && slot.start !== null)).map(({ slot, lane, of }) => {
                  const block = findBlock(data, slot.blockId);
                  const mine = slot.kind === "block";
                  const on = Boolean(block && selected && block.id === selected);
                  const small = slot.length < 45;
                  const moving = live?.id === slot.id;
                  return (
                    <div
                      key={slot.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${label(slot)}, ${clock(slot.start)}, ${duration(slot.length)}${mine ? ". Arrow keys move it, Shift and arrow keys change its length" : ", appointment"}`}
                      {...(mine ? handle(`move:${slot.id}`) : {})}
                      onClick={() => (mine && block ? open(block.id) : ui.openTime({ day, start: slot.start, slot }))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          e.currentTarget.click();
                        } else nudge(e, slot);
                      }}
                      className={`${colorOf(data, block?.categoryId)} absolute overflow-hidden rounded-small px-2 text-caption select-none ${small ? "py-0.5" : "py-1.5"} ${
                        !mine ? "hatched cursor-pointer border border-line text-muted" : on ? "cursor-grab bg-life text-white" : "cursor-grab border border-life-ink/20 bg-life-soft text-life-ink"
                      } ${moving ? "lifted" : ""}`}
                      style={{ top: y(slot.start) + 1, height: Math.max((slot.length / 60) * HOUR - 2, 18), left: `calc(${(lane / of) * 100}% + 3px)`, width: `calc(${100 / of}% - 6px)` }}
                    >
                      <div className={`font-medium ${small || (many && slot.length < 75) ? "truncate" : "line-clamp-2"}`}>
                        {label(slot)}
                        {block?.achievedOn && <span className="font-normal">, got it</span>}
                      </div>
                      {!small && (
                        <div className="truncate opacity-90">
                          {clock(slot.start)}, {duration(slot.length)}
                        </div>
                      )}
                      {mine && <div {...handle(`size:${slot.id}`)} className="absolute inset-x-0 bottom-0 h-2.5 cursor-ns-resize" />}
                    </div>
                  );
                })}
                {day === now && minute >= FIRST && minute <= LAST && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10 h-px bg-ink" style={{ top: y(minute) }}>
                    <span className="absolute -top-1 -left-1 size-2 rounded-full bg-ink" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  );
}
