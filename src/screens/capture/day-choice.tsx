"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/shared/icon";
import { useToday } from "@/components/shared/use-now";
import { DatePicker } from "@/components/ui/date-picker";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import type { Day } from "@/lib/data/types";
import { addDays, daysBetween, format, fromDay, nameOf, toDay } from "@/lib/dates";

/** Where the thoughts go: this week, unless it has to be a day */
export function DayChoice({ day, onChange, onDone }: { day: Day | null; onChange: (day: Day | null) => void; /** The menu or calendar has closed */ onDone: () => void }) {
  const now = useToday();
  const [picking, setPicking] = useState(false);
  const done = () => {
    setPicking(false);
    requestAnimationFrame(onDone);
  };
  const choose = (next: Day | null) => {
    onChange(next);
    done();
  };
  const near = day !== null && Math.abs(daysBetween(now, day)) <= 1;
  const name = day === null ? "This week" : near ? nameOf(day) : format(day, { weekday: "short", month: "short", day: "numeric" });
  if (picking) return <PickDay day={day} from={now} onChange={choose} onLeave={done} />;
  return (
    <DropdownMenu
      side="top"
      title="When is it for?"
      items={[
        { label: "This week", description: "It waits for your weekly plan", checked: day === null, onSelect: () => choose(null) },
        { label: "Today", checked: day === now, onSelect: () => choose(now) },
        { label: "Tomorrow", checked: day === addDays(now, 1), onSelect: () => choose(addDays(now, 1)) },
        { label: "Another day", checked: day !== null && !near, onSelect: () => setPicking(true) },
      ]}
      trigger={({ triggerProps }) => (
        <button
          type="button"
          {...triggerProps}
          aria-label={`For ${name}. Change`}
          className="press -ml-0.5 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-control px-3 text-label whitespace-nowrap hover:bg-surface md:min-h-9"
        >
          <Icon name="week" className="text-muted max-[340px]:hidden" />
          {name}
          <Icon name="down" size={12} className="text-muted" />
        </button>
      )}
    />
  );
}

/** The calendar, open right away. Closing it without a choice leaves the day as it was. */
function PickDay({ day, from, onChange, onLeave }: { day: Day | null; from: Day; onChange: (day: Day) => void; onLeave: () => void }) {
  const field = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (field.current?.getAttribute("aria-expanded") !== "true") field.current?.click();
  }, []);
  return (
    // The focus comes back to the field when the calendar closes
    <div onFocus={(e) => (e.target as Node) === field.current && onLeave()}>
      <DatePicker
        ref={field}
        className="w-44 min-w-0 max-[360px]:w-38"
        aria-label="Another day"
        placeholder="Choose a day"
        value={day ? fromDay(day) : null}
        min={fromDay(from)}
        onChange={(date) => onChange(toDay(date))}
      />
    </div>
  );
}
