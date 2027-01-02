"use client";

import { useMemo, useRef } from "react";
import { Icon } from "@/components/shared/icon";
import { isStill } from "@/components/shared/motion";
import { Page } from "@/components/shared/page";
import { TimeGrid } from "@/components/shared/time-grid";
import { DayTotal } from "@/components/shared/time-grid/day-heads";
import { useMoves } from "@/components/shared/time-grid/use-moves";
import { useSwipe } from "@/components/shared/use-swipe";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { addDays, addMonths, monthGrid, monthOf, weekOf } from "@/lib/dates";
import { Month } from "./month";
import { MonthDay } from "./month-day";
import { useFill } from "./use-fill";
import { usePlace, useSize, type View } from "./use-place";
import { Waiting } from "./waiting";
import { WeekStrip } from "./week-strip";
import { dated, threeDays, titleOf } from "./words";

const VIEWS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
] as const;

/** Where time goes, by part of life. Block Time slides to another hour or day. Appointments stay where they are. */
export function CalendarScreen() {
  const size = useSize();
  const { view, day, now, go } = usePlace(size);
  const moves = useMoves();
  const phone = size === "phone";
  const week = useMemo(() => weekOf(day), [day]);
  const days = useMemo(() => (view === "day" || phone ? [day] : size === "tablet" ? threeDays(week, day) : week), [view, phone, size, week, day]);
  const [room, height] = useFill(phone ? 0 : 24);

  const data = useData();
  const around = useMemo(() => new Set(view === "month" ? monthGrid(day) : week), [view, week, day]);
  const empty = !data.slots.some((slot) => slot.day && around.has(slot.day));

  const step = (by: 1 | -1): Day => {
    if (view === "day") return addDays(day, by);
    if (view === "week") return addDays(day, by * 7);
    const first = addMonths(day, by);
    return monthOf(first) === monthOf(now) ? now : first;
  };
  // Smaller screens show one chosen day, or three, so Today also has somewhere to go within the same week or month
  const here = day === now || (size === "desktop" && view !== "day" && (view === "month" ? monthOf(day) === monthOf(now) : week.includes(now)));

  // On a phone the day follows the finger, and the next one comes in from that side
  const pane = useRef<HTMLDivElement>(null);
  const turn = (by: 1 | -1) => {
    go({ day: addDays(day, by) });
    if (!isStill()) pane.current?.animate([{ transform: `translateX(${by * 48}px)`, opacity: 0 }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  };
  const still = moves.dragging;
  const { by, swipe } = useSwipe({ onLeft: still ? undefined : () => turn(1), onRight: still ? undefined : () => turn(-1) });

  return (
    <Page
      width="wide"
      title={
        <>
          {titleOf(view, day, week, now, size)}
          {view === "day" && !phone && <DayTotal day={day} className="ml-3 text-label font-normal tracking-normal" />}
        </>
      }
      className={`md:[&>header]:pt-7 md:[&>header]:pb-4 ${view === "month" && phone ? "" : "pb-0!"}`}
      actions={
        <>
          <div className="max-md:flex-1">
            <SegmentedControl aria-label="Show" fullWidth={phone} className="max-[359px]:[--ui-seg-fs:12.5px]! max-[359px]:[--ui-seg-px:6px]!" options={[...VIEWS]} value={view} onChange={(next: View) => go({ view: next, day })} />
          </div>
          <div className="flex items-center md:ml-1">
            <IconButton size="sm" label={`Previous ${view}`} icon={<Icon name="left" />} className="max-md:size-11!" onClick={() => go({ day: step(-1) })} />
            <Button size="sm" variant="ghost" className="max-md:px-1! max-[359px]:-mx-1.5 max-[359px]:px-0! max-[359px]:[--fs:13px]!" disabled={here} onClick={() => go({ day: now })}>
              Today
            </Button>
            <IconButton size="sm" label={`Next ${view}`} icon={<Icon name="right" />} className="max-md:size-11!" onClick={() => go({ day: step(1) })} />
          </div>
        </>
      }
    >
      <div ref={room} className="flex flex-col" style={view === "month" && phone ? undefined : height}>
        <Waiting now={now} from={days[0] > now ? days[0] : now} moves={moves} onPlaced={(placed) => (view === "month" || !days.includes(placed)) && go({ day: placed })} />
        {empty && !(view === "month" && phone) && (
          <p className="shrink-0 pb-3 text-label text-pretty text-muted">
            Nothing has time this {view === "month" ? "month" : "week"} yet. {phone ? "Tap" : "Click"} {view === "month" ? "a day" : "an empty hour"} to give a Result its time.
          </p>
        )}
        {view === "month" ? (
          <Month className="min-h-0 md:flex-1" day={day} now={now} phone={phone} onMove={(next) => go({ day: next })} onChoose={(next) => go(phone ? { day: next } : { view: "day", day: next })} />
        ) : (
          <>
            {view === "week" && size !== "desktop" && <WeekStrip week={week} shown={days} now={now} onDay={(next) => go({ day: next })} />}
            {phone && (
              <h2 className="flex shrink-0 items-baseline justify-between gap-3 pb-2 text-label font-medium">
                {dated(day)}
                <DayTotal day={day} className="font-normal" />
              </h2>
            )}
            <div
              ref={pane}
              className="flex min-h-0 flex-1 flex-col max-md:-mx-4"
              style={by ? { transform: `translateX(${by}px)`, opacity: 1 - Math.min(Math.abs(by) / 400, 0.5) } : undefined}
              {...(phone && swipe)}
            >
              <TimeGrid
                look="plain"
                className="min-h-0 flex-1 border-line md:border-y"
                days={days}
                moves={moves}
                onDay={view === "week" && !phone ? (next) => go({ view: "day", day: next }) : undefined}
                onLeave={(next) => go({ day: next })}
                end={<div aria-hidden="true" className="h-[calc(6rem+env(safe-area-inset-bottom))] md:hidden" />}
              />
            </div>
          </>
        )}
      </div>
      {view === "month" && phone && <MonthDay day={day} onOpen={() => go({ view: "day", day })} />}
    </Page>
  );
}
