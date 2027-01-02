"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/shared/icon";
import { useToday } from "@/components/shared/use-now";
import { DatePicker } from "@/components/ui/date-picker";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import type { Day } from "@/lib/data/types";
import { addDays, daysBetween, format, fromDay, inSentence, toDay } from "@/lib/dates";
import { MenuWord } from "../today/bits";
import { capital } from "../today/day";

/** One line with a name on the left and its answer on the right */
export const Detail = ({ name, children }: { name: ReactNode; children: ReactNode }) => (
  <div className="flex min-h-14 items-start justify-between gap-4 border-t border-line py-2">
    <span className="flex min-h-11 shrink-0 items-center gap-1 text-label text-muted md:min-h-9">{name}</span>
    <div className="flex min-h-11 min-w-0 flex-wrap items-center justify-end gap-x-1 md:min-h-9">{children}</div>
  </div>
);

/** When it's needed, and the days to check in before that */
export function When({ due, days, onDue, onDays }: { due: Day | null; days: Day[]; onDue: (day: Day | null) => void; onDays: (days: Day[]) => void }) {
  const now = useToday();
  const [picking, setPicking] = useState(false);
  const word = useId();
  // The keyboard goes on from the word that opens this, once the calendar or a day is gone
  const settle = () => window.setTimeout(() => document.getElementById(word)?.focus(), 30);
  const leave = () => {
    setPicking(false);
    settle();
  };
  const add = (day: Day) => {
    leave();
    if (!days.includes(day)) onDays([...days, day].sort());
  };
  const away = due ? daysBetween(now, due) : 0;
  const ideas = [
    { day: now, label: "Today" },
    { day: addDays(now, 1), label: "Tomorrow" },
    { day: addDays(now, 3), label: "In three days" },
    { day: addDays(now, 7), label: "In a week" },
    ...(away > 3 ? [{ day: addDays(now, away - 1), label: "The day before it's needed" }] : []),
  ].filter((idea, i, all) => all.findIndex((other) => other.day === idea.day) === i);
  return (
    <>
      <Detail name="By when">
        <DatePicker size="sm" className="w-44" aria-label="By when" placeholder="No date" min={fromDay(now)} value={due ? fromDay(due) : null} onChange={(date) => onDue(toDay(date))} />
        {due && <IconButton size="sm" label="Take the date off" icon={<Icon name="close" size={14} />} onClick={() => onDue(null)} />}
      </Detail>
      <Detail name="I'll check in">
        <ul className="flex flex-col items-end">
          {days.map((day) => (
            <li key={day} className="flex min-h-11 items-center gap-1 text-label md:min-h-9">
              {day < now ? "When you can" : Math.abs(daysBetween(now, day)) < 7 ? capital(inSentence(day)) : format(day, { weekday: "short", month: "long", day: "numeric" })}
              <IconButton size="sm" label={`Don't check in ${inSentence(day)}`} icon={<Icon name="close" size={14} />} onClick={() => {
                  onDays(days.filter((one) => one !== day));
                  settle();
                }}
              />
            </li>
          ))}
          <li className="pr-1">
            {picking ? (
              <AnotherDay now={now} onPick={add} onLeave={leave} />
            ) : (
              <DropdownMenu
                align="end"
                title="When will you check in?"
                items={[...ideas.map((idea) => ({ label: idea.label, description: format(idea.day, { weekday: "long", month: "long", day: "numeric" }), disabled: days.includes(idea.day), onSelect: () => add(idea.day) })), { label: "Another day", divider: true, onSelect: () => setPicking(true) }]}
                trigger={({ triggerProps }) => (
                  <MenuWord {...triggerProps} id={word} className="text-muted hover:text-ink">
                    {days.length ? "Another day" : "Choose a day"}
                  </MenuWord>
                )}
              />
            )}
          </li>
        </ul>
      </Detail>
    </>
  );
}

/** The calendar, open right away. Closing it without a choice adds nothing. */
function AnotherDay({ now, onPick, onLeave }: { now: Day; onPick: (day: Day) => void; onLeave: () => void }) {
  const field = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (field.current?.getAttribute("aria-expanded") !== "true") field.current?.click();
  }, []);
  return (
    <div onFocus={(e) => (e.target as Node) === field.current && onLeave()}>
      <DatePicker ref={field} size="sm" className="w-44" aria-label="A day to check in" placeholder="Choose a day" min={fromDay(now)} value={null} onChange={(date) => onPick(toDay(date))} />
    </div>
  );
}
