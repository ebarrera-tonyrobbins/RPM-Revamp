"use client";

import { useEffect, useRef, useState } from "react";
import { useToday } from "@/components/shared/use-now";
import { DatePicker } from "@/components/ui/date-picker";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import type { Day } from "@/lib/data/types";
import { addDays, fromDay, toDay } from "@/lib/dates";
import { MenuWord } from "../today/bits";
import { dateOf } from "./entries";

/** When it happened: today, yesterday or any day before */
export function PastDay({ day, onChange, onDone }: { day: Day; onChange: (day: Day) => void; /** The menu or calendar has closed */ onDone?: () => void }) {
  const now = useToday();
  const [picking, setPicking] = useState(false);
  const done = () => {
    setPicking(false);
    if (onDone) requestAnimationFrame(onDone);
  };
  const choose = (next: Day) => {
    onChange(next);
    done();
  };
  const yesterday = addDays(now, -1);
  if (picking) return <Calendar day={day} now={now} onChange={choose} onLeave={done} />;
  return (
    <DropdownMenu
      title="When was it?"
      items={[
        { label: "Today", checked: day === now, onSelect: () => choose(now) },
        { label: "Yesterday", checked: day === yesterday, onSelect: () => choose(yesterday) },
        { label: "Another day", checked: day < yesterday, onSelect: () => setPicking(true) },
      ]}
      trigger={({ triggerProps }) => (
        <MenuWord {...triggerProps} aria-label={`When: ${dateOf(day, now)}. Change`}>
          {dateOf(day, now)}
        </MenuWord>
      )}
    />
  );
}

/** The calendar, open right away. Closing it without a choice leaves the day as it was. */
function Calendar({ day, now, onChange, onLeave }: { day: Day; now: Day; onChange: (day: Day) => void; onLeave: () => void }) {
  const field = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (field.current?.getAttribute("aria-expanded") !== "true") field.current?.click();
  }, []);
  return (
    // The focus comes back to the field when the calendar closes
    <div onFocus={(e) => (e.target as Node) === field.current && onLeave()} className="text-ink">
      <DatePicker ref={field} className="w-44 min-w-0" aria-label="Another day" value={fromDay(day)} max={fromDay(now)} onChange={(date) => onChange(toDay(date))} />
    </div>
  );
}
