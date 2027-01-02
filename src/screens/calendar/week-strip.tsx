"use client";

import { useSwipe } from "@/components/shared/use-swipe";
import { blocksOn } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { addDays, format, fullName } from "@/lib/dates";
import { DayShape } from "./day-shape";

/** The whole week in seven shapes. Choose a day to see it below, or drag time onto it. Swiping shows another week. */
export function WeekStrip({ week, shown, now, onDay }: { week: Day[]; shown: Day[]; now: Day; onDay: (day: Day) => void }) {
  const data = useData();
  const { swipe } = useSwipe({ onLeft: () => onDay(addDays(shown[0], 7)), onRight: () => onDay(addDays(shown[0], -7)) });
  return (
    <div role="group" aria-label="Days of this week" className="relative mb-2 grid shrink-0 touch-pan-y grid-cols-7" {...swipe}>
      <span aria-hidden="true" className="absolute inset-y-0 rounded-control bg-surface shadow-card transition-[left] duration-200 ease-rpm" style={{ left: `${(week.indexOf(shown[0]) * 100) / 7}%`, width: `${(shown.length * 100) / 7}%` }} />
      {week.map((day) => {
        const on = shown.includes(day);
        const results = blocksOn(data, day).length;
        return (
          <button
            key={day}
            type="button"
            data-drop={`day:${day}`}
            aria-pressed={on}
            aria-label={`${fullName(day)}, ${results} ${results === 1 ? "Result" : "Results"}`}
            onClick={() => onDay(day)}
            className={`press relative flex min-w-0 cursor-pointer flex-col items-center gap-0.5 rounded-control px-1 pt-1.5 pb-2 -outline-offset-2! ${on ? "" : "hover:bg-subtle"}`}
          >
            <span className="text-caption leading-4 text-muted">{format(day, { weekday: "short" })}</span>
            <span className={`flex h-7 min-w-7 items-center justify-center rounded-full text-label font-medium tabular-nums ${day === now ? "bg-ink text-surface" : ""}`}>{format(day, { day: "numeric" })}</span>
            <DayShape day={day} className="mt-1 h-14" />
          </button>
        );
      })}
    </div>
  );
}
