"use client";

import { ResultRow } from "@/components/shared/result-row";
import { EmptyNote } from "@/components/shared/text";
import { DayTotal } from "@/components/shared/time-grid/day-heads";
import { fromTo } from "@/components/shared/time-grid/words";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { colorOf, slotsOf } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { clock, duration, format, fullName } from "@/lib/dates";
import { dayFacts } from "./day-facts";
import { ByMark } from "./month";

/** The chosen day under the month, on a phone */
export function MonthDay({ day, onOpen }: { day: Day; onOpen: () => void }) {
  const data = useData();
  const ui = useUi();
  const { results, appointments, by } = dayFacts(data, day);
  const nothing = !results.length && !appointments.length && !by.length;
  return (
    <section aria-label={fullName(day)} className="pt-5">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 className="min-w-0 text-title font-medium tracking-tight">
          {fullName(day)} <DayTotal day={day} className="ml-1 text-label font-normal tracking-normal" />
        </h2>
        <Button size="sm" variant="secondary" onClick={onOpen}>
          Open the day
        </Button>
      </div>
      {nothing && (
        <EmptyNote
          action={
            <Button variant="secondary" onClick={() => ui.openTime({ day, start: null })}>
              Set time aside
            </Button>
          }
        >
          Nothing has time yet.
        </EmptyNote>
      )}
      <ul className="flex flex-col">
        {by.map((one) => (
          <li key={one.id} className={`${colorOf(data, one.categoryId)} border-b border-line py-1`}>
            <button type="button" onClick={() => (one.kind === "project" ? ui.go(`/projects/${one.id}`) : ui.openResult(one.id))} className="press -mx-2 flex min-h-11 w-[calc(100%+1rem)] cursor-pointer items-start gap-2.5 rounded-control p-2 text-left">
              <ByMark className="mt-1.5" />
              <span className="min-w-0">
                <span className="line-clamp-3 text-body font-medium wrap-anywhere text-life-ink">By {format(day, { month: "long", day: "numeric" })}: {one.name}</span>
                {one.purpose && <span dir="auto" className="line-clamp-2 text-label wrap-anywhere text-muted">{one.purpose}</span>}
              </span>
            </button>
          </li>
        ))}
        {results.map((block) => (
          <li key={block.id} className="border-b border-line py-3">
            <ResultRow block={block}>
              {slotsOf(data, block.id)
                .filter((slot) => slot.day === day)
                .map((slot) => (
                  <span key={slot.id} className="tabular-nums">
                    {slot.start === null ? `${duration(slot.length)}, no hour yet` : fromTo(slot.start, slot.length)}
                  </span>
                ))}
            </ResultRow>
          </li>
        ))}
        {appointments.map((slot) => (
          <li key={slot.id} className="border-b border-line">
            <button type="button" onClick={() => ui.openTime({ day, start: slot.start, slot })} className="press -mx-2 flex min-h-12 w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-3 rounded-control px-2 text-left text-label text-muted">
              <span dir="auto" className="min-w-0 truncate">{slot.title || "Appointment"}</span>
              <span className="shrink-0 tabular-nums">{slot.start === null ? "" : clock(slot.start)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
