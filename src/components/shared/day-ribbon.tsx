"use client";

import { blocksOn, colorOf, findBlock, slotsOn } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { clock } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import { useMinute, useToday } from "./use-now";

const span = CHOICES.dayEnds - CHOICES.dayStarts;
/** The hours under the line */
const HOURS = [CHOICES.dayStarts, 12 * 60, 18 * 60, CHOICES.dayEnds];
const at = (minutes: number) => `${(Math.min(Math.max(minutes - CHOICES.dayStarts, 0), span) / span) * 100}%`;

/** The whole day at a glance: one line from morning to night, colored by part of life. Tapping it opens the day. */
export function DayRibbon({ day, selected, onOpen, open }: { day: Day; /** The Result that's in focus */ selected?: string | null; onOpen: () => void; open?: boolean }) {
  const data = useData();
  const minute = useMinute();
  const now = useToday();
  const slots = slotsOn(data, day).filter((slot) => slot.start !== null);
  const results = blocksOn(data, day).length;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-expanded={open}
      aria-label={`${HOURS.map(clock).join(", ")}: the whole day, ${results} ${results === 1 ? "Result" : "Results"}. ${open ? "Close it" : "Open it"}`}
      className="press block w-full cursor-pointer rounded-control px-1 py-2 text-left"
    >
      <span className="relative block h-3 rounded-full bg-subtle">
        {slots.map((slot) => (
          <span
            key={slot.id}
            className={`${colorOf(data, findBlock(data, slot.blockId)?.categoryId)} absolute inset-y-0 rounded-full border border-page ${slot.kind === "appointment" ? "bg-line-strong/50" : selected && slot.blockId !== selected ? "bg-life-ink/45" : "bg-life-ink"}`}
            style={{ left: at(slot.start!), width: `max(6px, calc(${(slot.length / span) * 100}%))` }}
          />
        ))}
        {day === now && <span className="absolute -inset-y-1 w-0.5 rounded-full bg-ink ring-2 ring-page" style={{ left: at(minute) }} />}
      </span>
      <span className="relative mt-1.5 block h-4 text-[11px] leading-4 text-muted tabular-nums">
        {HOURS.map((hour, i, { length }) => (
          <span key={hour} className={`absolute whitespace-nowrap ${i === 0 ? "" : i === length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: at(hour) }}>
            {clock(hour)}
          </span>
        ))}
      </span>
    </button>
  );
}
