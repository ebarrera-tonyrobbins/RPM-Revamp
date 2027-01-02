"use client";

import { useEffect, useRef, useState } from "react";
import { useToday } from "@/components/shared/use-now";
import { DatePicker } from "@/components/ui/date-picker";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import type { Day } from "@/lib/data/types";
import { addDays, format, fromDay, toDay } from "@/lib/dates";
import { MenuWord } from "@/screens/today/bits";
import { byWords } from "../data/read";

const AHEAD = [
  { label: "In a month", days: 30 },
  { label: "In 90 days", days: 90 },
  { label: "In half a year", days: 182 },
];

/** By when, in words. A day gone by is only information. */
export function ByWhen({ value, onChange }: { value: Day | null; onChange: (day: Day | null) => void }) {
  const now = useToday();
  const [picking, setPicking] = useState(false);
  if (picking)
    return (
      <Calendar
        value={value}
        min={now}
        onPick={(day) => {
          onChange(day);
          setPicking(false);
        }}
        onLeave={() => setPicking(false)}
      />
    );
  return (
    <DropdownMenu
      title="By when?"
      items={[
        ...AHEAD.map(({ label, days }) => ({ label, description: format(addDays(now, days), { month: "long", day: "numeric", year: "numeric" }), onSelect: () => onChange(addDays(now, days)) })),
        { label: "Choose a day", divider: true, onSelect: () => setPicking(true) },
        ...(value ? [{ label: "No date", onSelect: () => onChange(null) }] : []),
      ]}
      trigger={({ triggerProps }) => (
        <MenuWord {...triggerProps} aria-label={value ? `${byWords(value, now)}. Change` : "By when?"}>
          {value ? byWords(value, now) : "By when?"}
        </MenuWord>
      )}
    />
  );
}

/** A calendar that's open right away. Closing it without a choice changes nothing. */
function Calendar({ value, min, onPick, onLeave }: { value: Day | null; min: Day; onPick: (day: Day) => void; onLeave: () => void }) {
  const field = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (field.current?.getAttribute("aria-expanded") !== "true") field.current?.click();
  }, []);
  return (
    // The focus comes back to the field when the calendar closes
    <div className="py-1 text-ink" onFocus={(e) => (e.target as Node) === field.current && onLeave()}>
      <DatePicker ref={field} size="sm" className="w-44" aria-label="By when" placeholder="Choose a day" value={value ? fromDay(value) : null} min={fromDay(min)} onChange={(date) => onPick(toDay(date))} />
    </div>
  );
}
