"use client";

import { Lit } from "@/components/shared/lit";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { colorOf, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Data, Day } from "@/lib/data/types";
import { clock, duration, weekOf } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import { weekday } from "../hours/moves";
import { focusOn } from "../hours/focus";
import { DayShape, useScale } from "../hours/week-shape";
import { LIGHT_ON_TOP } from "./driving-force";
import { firstHour, lockIn, thriveOf, timesOf } from "./first-hour";
import { resultsOf } from "./week-results";
import { weekDates, weekTitle } from "./which-week";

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

/** What the Results that aren't shown have, as it is */
function others(data: Data, rest: Block[], week: Day) {
  const timed = rest.filter((block) => timesOf(data, block, week).length).length;
  const loose = rest.length - timed;
  const many = (n: number) => (n === 1 ? "One more Result" : `${n} more Results`);
  if (!timed) return `${many(loose)} ${loose === 1 ? "has" : "have"} no hours yet.`;
  return `${many(timed)} ${timed === 1 ? "has" : "have"} time too${loose ? `, and ${loose === 1 ? "one has" : `${loose} have`} none yet` : ""}.`;
}

/** The week they made, for a moment: what matters, why, and the time it has. Without any hours it says so, and offers the first one its time. */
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
  // What they got already needs nothing anymore
  const ahead = all.filter((block) => !block.achievedOn);
  const shown = top.length ? top : (ahead.length ? ahead : all).slice(0, CHOICES.thriveMost);
  const rest = ahead.filter((block) => !shown.includes(block));
  const timed = all.some((block) => timesOf(data, block, week).length);
  // What matters most gets its time first (Day 8, track 9)
  const first = timed ? undefined : shown.find((block) => !block.achievedOn);
  const hour = first && firstHour(data, first, week, now);
  const label = hour ? `Give ${shown.length > 1 ? "the first one" : "it"} ${duration(hour.length)}` : "";
  const give = () => {
    if (!first || !hour) return;
    update((draft) => lockIn(draft, first.id, hour), `${weekday(hour.day)} at ${clock(hour.start)}, ${duration(hour.length)}`);
    focusOn("ending-go");
  };
  const name = data.settings.name.trim();
  return (
    <main id="main" className="phone-end mx-auto w-full max-w-[52rem] px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-20 md:px-8 md:pt-10">
      <Lit up={0.75} className={`${colorOf(data, shown[0]?.categoryId)} bloom ${LIGHT_ON_TOP} flex min-h-[min(38rem,76dvh)] flex-col px-5 pt-6 pb-8 md:px-12 md:pt-12 md:pb-12`}>
        <div className="mt-auto pt-32 md:max-w-[66%] md:pt-0">
          <p className="settle text-label" style={{ animationDelay: "250ms" }}>
            {weekDates(week)}
          </p>
          <h1 className="settle mt-1 text-display font-medium tracking-tight text-balance" style={{ animationDelay: "300ms" }}>
            {open ? "Your week is still open." : `${timed ? "This is your week" : "You know what you want"}${name ? `, ${name}` : ""}.`}
          </h1>
          {open && (
            <p className="settle mt-3 text-title text-pretty" style={{ animationDelay: "380ms" }}>
              One Result you really want is enough to start.
            </p>
          )}
          <ol className={`mt-7 flex flex-col md:mt-8 ${shown.length > CHOICES.thriveUsual ? "gap-4" : "gap-5 md:gap-6"}`}>
            {shown.map((block, i) => (
              <li key={block.id} className={`${colorOf(data, block.categoryId)} settle flex gap-3.5`} style={{ animationDelay: `${450 + i * 120}ms` }}>
                <span aria-hidden="true" className="mt-[7px] size-2.5 shrink-0 rounded-full bg-life-glow md:mt-2.5" />
                <div className="min-w-0">
                  <h2 dir="auto" className="text-title font-medium tracking-tight text-pretty wrap-anywhere md:text-heading">{nameOfBlock(block)}</h2>
                  {block.purpose && <p dir="auto" className="mt-0.5 text-label text-pretty md:text-body wrap-anywhere">{block.purpose}</p>}
                  {when(data, block, week) && <p className="mt-1 text-label tabular-nums opacity-85">{when(data, block, week)}</p>}
                </div>
              </li>
            ))}
          </ol>
          {!open && !timed && (
            <p className="settle mt-8 text-body text-pretty" style={{ animationDelay: "750ms" }}>
              {rest.length > 0 && `${rest.length === 1 ? "One more Result is" : `${rest.length} more Results are`} in the week too. `}
              Nothing has hours yet.
              {hour && ` ${weekday(hour.day)} at ${clock(hour.start)} is free for ${shown.length > 1 ? "the first one" : "it"}.`}
            </p>
          )}
          <div className={`settle flex flex-wrap gap-2 ${!open && !timed ? "mt-4" : "mt-8 md:mt-10"}`} style={{ animationDelay: "800ms" }}>
            {first && hour && (
              <Button size="lg" autoFocus aria-label={`${label}, ${weekday(hour.day)} at ${clock(hour.start)}: ${nameOfBlock(first)}`} onClick={give}>
                {label}
              </Button>
            )}
            <div className={`flex flex-wrap gap-x-2 gap-y-1 ${hour ? "-ml-4 w-full" : ""}`}>
              <Button id="ending-go" size={hour ? "md" : "lg"} autoFocus={!hour} variant={hour ? "ghost" : "primary"} onClick={open ? onGather : leave}>
                {open ? "Go back to gathering" : `Go to ${weekTitle(week, now)}`}
              </Button>
              <Button size={hour ? "md" : "lg"} variant="ghost" onClick={open ? leave : onChange}>
                {open ? "Finish it later" : "Change something"}
              </Button>
            </div>
          </div>
        </div>
      </Lit>
      {timed && (
        <section aria-label="Your hours, day by day" className="settle mt-10" style={{ animationDelay: "900ms" }}>
          <div className="grid grid-cols-7 gap-x-1">
            {days.map((day) => (
              <DayShape key={day} day={day} scale={scale} />
            ))}
          </div>
          {rest.length > 0 && <p className="mt-4 text-center text-label text-pretty text-muted">{others(data, rest, week)}</p>}
        </section>
      )}
    </main>
  );
}
