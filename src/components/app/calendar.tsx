"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { clock, duration, format, today } from "@/lib/dates";
import type { Slot } from "@/lib/rpm";
import { colorOf, update, useData } from "@/lib/store";
import { useUi } from "./ui-context";

const FIRST = 6 * 60;
const LAST = 22 * 60;
const HOUR = 56;
const y = (minutes: number) => ((minutes - FIRST) / 60) * HOUR;
const snap = (minutes: number) => Math.round(minutes / 15) * 15;
const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

const everyMinute = (tell: () => void) => {
  const timer = window.setInterval(tell, 30_000);
  return () => window.clearInterval(timer);
};
const minuteNow = () => new Date().getHours() * 60 + new Date().getMinutes();
export const useMinute = () => useSyncExternalStore(everyMinute, minuteNow, () => 0);

/** Slots that overlap sit side by side */
function lanes(slots: Slot[]) {
  const placed: { slot: Slot; lane: number; of: number }[] = [];
  let cluster: typeof placed = [];
  let end = -1;
  const close = () => {
    const of = Math.max(0, ...cluster.map((item) => item.lane)) + 1;
    cluster.forEach((item) => (item.of = of));
    cluster = [];
  };
  for (const slot of [...slots].sort((a, b) => a.start - b.start || b.length - a.length)) {
    if (slot.start >= end) close();
    let lane = 0;
    while (cluster.some((item) => item.lane === lane && item.slot.start + item.slot.length > slot.start)) lane++;
    const item = { slot, lane, of: 1 };
    placed.push(item);
    cluster.push(item);
    end = Math.max(end, slot.start + slot.length);
  }
  close();
  return placed;
}

type Drag = { id: string; mode: "move" | "resize"; x: number; y: number; slot: Slot; now: Slot; moved: boolean };

/** One day or a whole week, hour by hour. Block Time drags to a new time or day. Appointments stay put. */
export function Calendar({ days, selected, onPick }: { days: string[]; selected?: string | null; onPick: (blockId: string) => void }) {
  const data = useData();
  const ui = useUi();
  const minute = useMinute();
  const scroller = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragged = useRef(false);
  const many = days.length > 1;
  const now = today();

  // Opens near the current time, and on a phone near the current day
  const key = days[0];
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTop = Math.max(0, y(minuteNow()) - 120);
    const column = el.querySelector<HTMLElement>(`[data-day="${today()}"]`);
    if (column) el.scrollLeft = Math.max(0, column.offsetLeft - 64);
  }, [key]);

  const begin = (e: PointerEvent, slot: Slot, mode: Drag["mode"]) => {
    dragged.current = false;
    // On touch screens a swipe scrolls the calendar. The time is changed inside the Result instead.
    if (!slot.blockId || e.pointerType === "touch" || e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id: slot.id, mode, x: e.clientX, y: e.clientY, slot, now: slot, moved: false });
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    dragged.current = true;
    const shift = (dy / HOUR) * 60;
    const next = { ...drag.slot };
    if (drag.mode === "resize") next.length = clamp(snap(drag.slot.length + shift), 15, LAST - drag.slot.start);
    else {
      next.start = clamp(snap(drag.slot.start + shift), FIRST, LAST - drag.slot.length);
      const over = [...(scroller.current?.querySelectorAll<HTMLElement>("[data-day]") ?? [])].find((el) => {
        const box = el.getBoundingClientRect();
        return e.clientX >= box.left && e.clientX < box.right;
      });
      if (over) next.day = over.dataset.day!;
    }
    setDrag({ ...drag, now: next, moved: true });
  };
  const drop = () => {
    if (drag?.moved) write(drag.now);
    setDrag(null);
  };
  const write = (next: Slot) =>
    update((draft) => {
      draft.slots = draft.slots.map((slot) => (slot.id === next.id ? next : slot));
    });
  const nudge = (e: KeyboardEvent, slot: Slot) => {
    const by = e.key === "ArrowUp" ? -15 : e.key === "ArrowDown" ? 15 : 0;
    if (!by || !slot.blockId) return;
    e.preventDefault();
    write(
      e.shiftKey
        ? { ...slot, length: clamp(slot.length + by, 15, LAST - slot.start) }
        : { ...slot, start: clamp(slot.start + by, FIRST, LAST - slot.length) },
    );
  };

  const slots = data.slots.map((slot) => (slot.id === drag?.id ? drag.now : slot));
  const hours = Array.from({ length: (LAST - FIRST) / 60 }, (_, i) => FIRST + i * 60);

  return (
    <div ref={scroller} className="relative min-h-0 flex-1 overflow-auto overscroll-contain">
      <div className={`flex ${many ? "min-w-220" : ""}`}>
        <div className={`sticky left-0 w-14 ${many ? "z-20" : ""} shrink-0 bg-surface`}>
          {many && <div className="sticky top-0 z-10 h-14 border-b border-line bg-surface" />}
          <div className="relative" style={{ height: y(LAST) + 16 }}>
            {hours.map((hour) => (
              <span key={hour} className={`absolute right-2 text-caption text-muted ${!many && days[0] === now && Math.abs(minute - hour - 8) < 22 ? "opacity-0" : ""}`} style={{ top: y(hour) }}>
                {clock(hour)}
              </span>
            ))}
          </div>
        </div>
        {days.map((day) => (
          <div key={day} data-day={day} className={`min-w-0 flex-1 border-l border-line ${many && day === now ? "bg-page" : ""}`}>
            {many && (
              <div className={`sticky top-0 z-10 flex h-14 flex-col items-center justify-center border-b border-line ${day === now ? "bg-page" : "bg-surface"}`}>
                <span className="text-caption text-muted">{format(day, { weekday: "short" })}</span>
                <span className={`text-label ${day === now ? "font-semibold underline underline-offset-4" : ""}`}>{format(day, { day: "numeric" })}</span>
              </div>
            )}
            <div className="relative" style={{ height: y(LAST) + 16 }}>
              {hours.map((hour) => (
                <button
                  key={hour}
                  type="button"
                  aria-label={`Add something ${format(day, { weekday: "long" })} at ${clock(hour)}`}
                  onClick={() => ui.openTime({ day, start: hour })}
                  className="absolute inset-x-0 cursor-pointer border-t border-line -outline-offset-2 outline-ink hover:bg-subtle focus-visible:outline-2"
                  style={{ top: y(hour), height: HOUR }}
                />
              ))}
              {day === now && minute >= FIRST && minute <= LAST && (
                <div className="pointer-events-none absolute inset-x-0 h-0.5 bg-ink" style={{ top: y(minute) }}>
                  {many ? (
                    <span className="absolute -top-1 -left-1 size-2.5 rounded-full bg-ink" />
                  ) : (
                    <span className="absolute -top-2.5 -left-13 rounded-full bg-ink px-1.5 text-[11px] leading-5 font-semibold text-surface">{clock(minute).replace(/ .M/, "")}</span>
                  )}
                </div>
              )}
              {lanes(slots.filter((slot) => slot.day === day)).map(({ slot, lane, of }) => {
                const block = data.blocks.find((other) => other.id === slot.blockId);
                const title = block ? block.result || "Untitled Result" : slot.title;
                const on = Boolean(block && block.id === selected);
                const short = slot.length < 45;
                return (
                  <div
                    key={slot.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${title}, ${clock(slot.start)}, ${duration(slot.length)}`}
                    aria-pressed={block ? on : undefined}
                    onPointerDown={(e) => begin(e, slot, "move")}
                    onPointerMove={move}
                    onPointerUp={drop}
                    onPointerCancel={() => setDrag(null)}
                    onClick={() => {
                      if (dragged.current) return;
                      if (block) onPick(block.id);
                      else ui.openTime({ day, start: slot.start, slot });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.currentTarget.click();
                      } else nudge(e, slot);
                    }}
                    className={`${block ? colorOf(data, block.categoryId) : ""} absolute overflow-hidden rounded-small border px-2 text-caption outline-offset-1 outline-ink select-none focus-visible:outline-2 ${short ? "py-0.5" : "py-1.5"} ${
                      !block
                        ? "hatched cursor-pointer border-line text-muted"
                        : on
                          ? "cursor-grab border-life bg-life text-white"
                          : "cursor-grab border-life/25 bg-life-soft text-life"
                    } ${drag?.id === slot.id && drag.moved ? "z-10 cursor-grabbing opacity-90 shadow-lg" : ""}`}
                    style={{
                      top: y(slot.start) + 1,
                      height: (slot.length / 60) * HOUR - 2,
                      left: `calc(${(lane / of) * 100}% + 3px)`,
                      width: `calc(${100 / of}% - 6px)`,
                    }}
                  >
                    <div className={`font-semibold ${short ? "truncate" : many && slot.length < 75 ? "line-clamp-1" : "line-clamp-2"} ${block?.achieved ? "line-through" : ""}`}>{title}</div>
                    {!short && (
                      <div className="truncate">
                        {clock(slot.start)}, {duration(slot.length)}
                      </div>
                    )}
                    {block && <div onPointerDown={(e) => begin(e, slot, "resize")} className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize" />}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
