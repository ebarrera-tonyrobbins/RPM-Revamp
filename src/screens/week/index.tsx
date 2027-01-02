"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { Around, Page } from "@/components/shared/page";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { EmptyNote, SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { blocksInWeek, weekPlan } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { addDays, daysBetween, format, mondayOf } from "@/lib/dates";
import { Gather } from "./gather";
import { NewResult } from "./gather/new-result";
import { Hours } from "./hours";
import { suggestWeek } from "./plan/which-week";
import { topOf } from "./three/changes";
import { More, Outside } from "./three/others";
import { SetAside } from "./three/set-aside";
import { Top } from "./three/top";

const date = (day: Day) => format(day, { month: "long", day: "numeric" });
/** A day from the address, as long as it really is one */
const dayFrom = (text: string | null) => (text && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) ? text : null);

/** The week that matters at a glance: the top Results, the other ones, the hours, and what's still on your mind */
export function WeekScreen() {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const here = mondayOf(now);
  const asked = dayFrom(useSearchParams().get("day"));
  // From planning day on, the week ahead is the one to plan
  const ahead = suggestWeek(data, now);
  const quiet = weekPlan(data, here).plannedOn === null && !blocksInWeek(data, here).length;
  const week = asked ? mondayOf(asked) : quiet ? ahead : here;
  const nameOf = (one: Day) => ({ [-1]: "last week", 0: "this week", 1: "next week" })[Math.round(daysBetween(here, one) / 7)] ?? `the week of ${date(one)}`;
  const past = week < here;
  const name = nameOf(week);
  const title = past || week > addDays(here, 7) ? (week === addDays(here, -7) ? "Last Week" : `Week of ${date(week)}`) : week === here ? "This Week" : "Next Week";
  const next = week === here && weekPlan(data, ahead).plannedOn === null ? ahead : week;
  const planned = weekPlan(data, week).plannedOn !== null;
  const results = blocksInWeek(data, week).length;
  const [changing, setChanging] = useState<Day | null>(null);
  const choosing = changing === week;

  const turn = (to: Day) => ui.go(`/week?day=${to}`);
  // Before the week is planned, what's on your mind comes first. After that, the plan does.
  const waiting = next === week ? 0 : blocksInWeek(data, next).length;
  const gather = !past && (
    <div>
      <Gather week={next} adds={!results} />
      {/* From planning day on, what's made here joins the week ahead. This leads there. */}
      {waiting > 0 && (
        <button type="button" onClick={() => turn(next)} className="press -mx-2 mt-4 flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-2 text-label hover:bg-subtle">
          {waiting === 1 ? "1 Result" : `${waiting} Results`} in {nameOf(next)}
          <Icon name="right" size={14} className="text-muted" />
        </button>
      )}
    </div>
  );

  return (
    <Page
      title={title}
      sub={
        <Around before="The week before" after="The week after" onStep={(by) => turn(addDays(week, by * 7))}>
          {date(week)} to {date(addDays(week, 6))}
        </Around>
      }
      actions={
        <>
          {week !== here && (
            <Button size="sm" variant="ghost" className="max-md:-ml-3!" onClick={() => turn(here)}>
              This week
            </Button>
          )}
          <Button size="sm" variant="secondary" icon={<Icon name="week" />} onClick={() => ui.go(week === here ? "/week/calendar" : `/week/calendar?day=${week}`)}>
            Calendar
          </Button>
        </>
      }
    >
      <div key={week} className="flex flex-col gap-14 md:gap-16">
        <Top week={week} next={{ week: next, name: nameOf(next) }} past={past} changing={choosing} onChanging={(on) => setChanging(on ? week : null)} />
        {!planned && gather}
        <section className="empty:hidden">
          {results > 0 && (
            <>
              <SectionTitle>
                Results for {name} <Tip id="blockTime" />
              </SectionTitle>
              <div className="mt-2">
                <Hours week={week} brief={(block) => !choosing && topOf(data, week).includes(block)} more={(block) => !past && !choosing && !block.achievedOn && <More block={block} week={week} name={name} />} />
              </div>
              {!past && <NewResult week={week} name={name} />}
            </>
          )}
          {!past && <Outside week={week} name={name} />}
        </section>
        {past && !results && <EmptyNote>Nothing was planned for {name}.</EmptyNote>}
        {planned && gather}
        {!past && <SetAside />}
      </div>
    </Page>
  );
}
