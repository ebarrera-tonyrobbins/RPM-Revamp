"use client";

import { useEffect, useRef } from "react";
import { useToday } from "@/components/shared/use-now";
import { DatePicker } from "@/components/ui/date-picker";
import type { Day } from "@/lib/data/types";
import { fromDay, toDay } from "@/lib/dates";

/** A calendar that's open right away. Closing it without a choice changes nothing. */
export function PickDay({ label, onPick, onLeave }: { label: string; onPick: (day: Day) => void; onLeave: () => void }) {
  const now = useToday();
  const field = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (field.current?.getAttribute("aria-expanded") !== "true") field.current?.click();
  }, []);
  return (
    // The focus comes back to the field when the calendar closes
    <div className="py-1" onFocus={(e) => (e.target as Node) === field.current && onLeave()}>
      <DatePicker ref={field} size="sm" className="w-44" aria-label={label} placeholder="Choose a day" value={null} min={fromDay(now)} onChange={(date) => onPick(toDay(date))} />
    </div>
  );
}
