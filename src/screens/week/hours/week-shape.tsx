"use client";

import { useToday } from "@/components/shared/use-now";
import { blockMinutesOn, colorOf, findBlock, slotsOn } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Data, Day } from "@/lib/data/types";
import { duration, format } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import { short } from "./moves";

/** A day's time, one piece per Result. Parts of life stay together, and appointments sit at the bottom because they stay put. */
function piecesOf(data: Data, day: Day) {
  const pieces = new Map<string, { color: string; fixed: boolean; minutes: number }>();
  for (const slot of slotsOn(data, day)) {
    const fixed = slot.kind === "appointment";
    const key = fixed ? "fixed" : (slot.blockId ?? "");
    const piece = pieces.get(key) ?? { color: colorOf(data, findBlock(data, slot.blockId)?.categoryId), fixed, minutes: 0 };
    pieces.set(key, { ...piece, minutes: piece.minutes + slot.length });
  }
  return [...pieces.values()].sort((a, b) => Number(a.fixed) - Number(b.fixed) || a.color.localeCompare(b.color));
}

/** One day as a column of color. An hour is always equally tall, so a heavy day next to a light one is easy to see. */
export function DayShape({ day, scale: { most, room }, over, compact = false }: { day: Day; scale: Scale; /** Something is held above this day */ over?: boolean; compact?: boolean }) {
  const data = useData();
  const now = useToday();
  const total = blockMinutesOn(data, day);
  const pieces = piecesOf(data, day);
  return (
    <div className={`flex flex-col items-center rounded-control pt-2 pb-1 ${over ? "bg-subtle" : ""}`}>
      <div aria-hidden="true" className={`flex w-full items-end px-1 transition-[height] duration-300 ease-rpm ${compact ? "max-w-9" : "max-w-12"}`} style={{ height: (room / most) * (compact ? 56 : 88) }}>
        <div className={`flex w-full flex-col gap-px overflow-hidden rounded-[7px] ${day < now ? "opacity-45" : ""} transition-[height] duration-300 ease-rpm`} style={{ height: `max(3px, ${(pieces.reduce((all, piece) => all + piece.minutes, 0) / room) * 100}%)` }}>
          {pieces.map((piece, i) => (
            <span key={i} className={`${piece.color} min-h-0 ${piece.fixed ? "hatched" : "bg-life-ink"}`} style={{ flex: `${piece.minutes} 1 0` }} />
          ))}
          {!pieces.length && <span className="flex-1 bg-line" />}
        </div>
      </div>
      <div className={`mt-2 text-caption whitespace-nowrap ${day === now ? "font-medium" : "text-muted"}`}>
        {format(day, { weekday: "short" })}
        <span className={`tabular-nums max-[400px]:sr-only ${compact ? "sr-only" : ""}`}> {format(day, { day: "numeric" })}</span>
      </div>
      <div className={`h-5 text-label font-medium tabular-nums ${day < now ? "text-muted" : ""}`}>
        {total > 0 && (
          <>
            <span aria-hidden="true" className={compact ? "" : "md:hidden"}>
              {short(total)}
            </span>
            {!compact && (
              <span aria-hidden="true" className="max-md:hidden">
                {duration(total)}
              </span>
            )}
            <span className="sr-only">{duration(total)} of Block Time</span>
          </>
        )}
      </div>
    </div>
  );
}

export type Scale = { /** Minutes that fill the whole height: at least a full day, so a light week also looks light */ most: number; /** Minutes there's room for, so a light week doesn't leave a hole above it */ room: number };
/** In steps of two hours, so the page doesn't move with every tap */
const STEP = 120;
export function useScale(days: Day[]): Scale {
  const data = useData();
  const peak = Math.max(...days.map((day) => slotsOn(data, day).reduce((sum, slot) => sum + slot.length, 0)));
  const most = Math.max(CHOICES.fullDayMinutes, peak);
  return { most, room: Math.min(Math.max(Math.ceil(peak / STEP) * STEP, STEP), most) };
}
