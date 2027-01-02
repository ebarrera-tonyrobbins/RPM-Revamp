"use client";

import { useState, type KeyboardEvent, type MouseEvent } from "react";
import type { Day } from "@/lib/data/types";
import { addDays, clock, format } from "@/lib/dates";
import type { Moves } from "./use-moves";

/** The empty hours under everything. Click one, or draw across a few. One stop for the Tab key, then arrow keys. */
export function EmptyHours({ days, now, from, to, scale, moves, onUse, onLeave }: { days: Day[]; now: Day; from: number; to: number; scale: number; moves: Moves; onUse: (day: Day, start: number) => void; onLeave?: (day: Day) => void }) {
  const hours = Array.from({ length: (to - from) / 60 }, (_, i) => from + i * 60);
  const [at, setAt] = useState({ column: 0, hour: 9 * 60 });
  const stop = { column: Math.min(at.column, days.length - 1), hour: Math.min(Math.max(at.hour, from), to - 60) };

  const walk = (e: KeyboardEvent<HTMLElement>, column: number, hour: number) => {
    const by = { ArrowUp: [0, -60], ArrowDown: [0, 60], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!by || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    let next = { column: column + by[0], hour: hour + by[1] };
    if (next.hour < from || next.hour >= to) return;
    if (!days[next.column]) {
      if (!onLeave) return;
      onLeave(addDays(days[column], by[0]));
      next = { ...next, column: by[0] < 0 ? days.length - 1 : 0 };
    }
    setAt(next);
    const el = e.currentTarget.parentElement?.parentElement?.querySelector<HTMLElement>(`[data-cell="${next.column}-${next.hour}"]`);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className="absolute inset-0 flex">
      {days.map((day, column) => (
        <div key={column} className={`relative min-w-0 flex-1 ${days.length > 1 ? "border-l border-line" : ""} ${days.length > 1 && day === now ? "bg-surface/70" : ""}`}>
          {hours.map((hour) => (
            <button
              key={hour}
              type="button"
              data-cell={`${column}-${hour}`}
              tabIndex={stop.column === column && stop.hour === hour ? 0 : -1}
              aria-label={`Set time ${format(day, { weekday: "long" })} at ${clock(hour)}`}
              {...moves.grab(`new|${day}`)}
              onFocus={() => setAt({ column, hour })}
              onKeyDown={(e) => walk(e, column, hour)}
              onClick={(e: MouseEvent) => onUse(day, hour + Number((e.target as HTMLElement).dataset.half ?? 0))}
              className="absolute inset-x-0 cursor-pointer border-t border-line -outline-offset-2"
              style={{ top: (hour - from) * scale, height: 60 * scale }}
            >
              {[0, 30].map((half) => (
                <span
                  key={half}
                  data-half={half}
                  className="absolute inset-x-0.5 flex h-1/2 items-center rounded-small px-2 text-caption text-muted tabular-nums opacity-0 hover:bg-subtle hover:opacity-100 [.dragging_&]:opacity-0"
                  style={{ top: half ? "50%" : 0 }}
                >
                  {clock(hour + half)}
                </span>
              ))}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
