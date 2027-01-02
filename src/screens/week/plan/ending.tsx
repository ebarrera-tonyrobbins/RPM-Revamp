"use client";

import { Lit } from "@/components/shared/lit";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { colorOf, nameOfBlock } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Block, Data, Day } from "@/lib/data/types";
import { duration, weekOf } from "@/lib/dates";
import { weekday } from "../hours/moves";
import { DayShape, useScale } from "../hours/week-shape";
import { LIGHT_ON_TOP } from "./driving-force";
import { resultsOf } from "./week-results";
import { weekDates, weekTitle } from "./which-week";
import { thriveOf, timesOf } from "./win";

/** "4h 30m on Monday, Tuesday and Friday" */
function when(data: Data, block: Block, week: Day) {
  const slots = timesOf(data, block, week);
  if (!slots.length) return "";
  const days = [...new Set(slots.map((slot) => weekday(slot.day!)))];
  const total = duration(slots.reduce((sum, slot) => sum + slot.length, 0));
  if (days.length === 7) return `${total}, every day`;
  if (days.length > 3) return `${total} over ${days.length} days`;
  return `${total} on ${new Intl.ListFormat("en-US").format(days)}`;
}

/** The week they made, for a moment: what matters, why, and the time it has */
export function Ending({ week, onChange, onGather }: { week: Day; onChange: () => void; onGather: () => void }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const leave = () => ui.go(`/week?day=${week}`);
  const days = weekOf(week);
  const scale = useScale(days);
  const top = thriveOf(data, week);
  const all = resultsOf(data, week);
  const open = !all.length;
  const shown = top.length ? top : all.slice(0, 3);
  const rest = all.length - shown.length;
  const name = data.settings.name.trim();
  return (
    <main id="main" className="phone-end mx-auto w-full max-w-[52rem] px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-20 md:px-8 md:pt-10">
      <Lit up={0.75} className={`life-dusk bloom ${LIGHT_ON_TOP} flex min-h-[min(38rem,76dvh)] flex-col px-5 pt-6 pb-8 md:px-12 md:pt-12 md:pb-12`}>
        <div className="mt-auto pt-32 md:max-w-[66%] md:pt-0">
          <p className="settle text-label" style={{ animationDelay: "250ms" }}>
            {weekDates(week)}
          </p>
          <h1 className="settle mt-1 text-display font-medium tracking-tight text-balance" style={{ animationDelay: "300ms" }}>
            {open ? "Your week is still open." : name ? `This is your week, ${name}.` : "This is your week."}
          </h1>
          {open && (
            <p className="settle mt-3 text-title text-pretty" style={{ animationDelay: "380ms" }}>
              One Result you really want is enough to start.
            </p>
          )}
          <ol className="mt-7 flex flex-col gap-5 md:mt-8 md:gap-6">
            {shown.map((block, i) => (
              <li key={block.id} className={`${colorOf(data, block.categoryId)} settle flex gap-3.5`} style={{ animationDelay: `${450 + i * 120}ms` }}>
                <span aria-hidden="true" className="mt-[7px] size-2.5 shrink-0 rounded-full bg-life-glow md:mt-2.5" />
                <div className="min-w-0">
                  <h2 className="text-title font-medium tracking-tight text-pretty wrap-anywhere md:text-heading">{nameOfBlock(block)}</h2>
                  {block.purpose && <p className="mt-0.5 text-label text-pretty md:text-body wrap-anywhere">{block.purpose}</p>}
                  {when(data, block, week) && <p className="mt-1 text-label tabular-nums opacity-85">{when(data, block, week)}</p>}
                </div>
              </li>
            ))}
          </ol>
          <div className="settle mt-8 flex flex-wrap md:mt-10 gap-2" style={{ animationDelay: "800ms" }}>
            <Button size="lg" autoFocus onClick={open ? onGather : leave}>
              {open ? "Go back to gathering" : `Go to ${weekTitle(week, now)}`}
            </Button>
            <Button size="lg" variant="ghost" onClick={open ? leave : onChange}>
              {open ? "Finish it later" : "Change something"}
            </Button>
          </div>
        </div>
      </Lit>
      {all.length > 0 && (
        <section aria-label="Your hours, day by day" className="settle mt-10" style={{ animationDelay: "900ms" }}>
          <div className="grid grid-cols-7 gap-x-1">
            {days.map((day) => (
              <DayShape key={day} day={day} scale={scale} />
            ))}
          </div>
          {rest > 0 && <p className="mt-4 text-center text-label text-muted">{rest === 1 ? "One more Result has its place too." : `${rest} more Results have their place too.`}</p>}
        </section>
      )}
    </main>
  );
}
