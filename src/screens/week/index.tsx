"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { Page } from "@/components/shared/page";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyNote, SectionTitle } from "@/components/shared/text";
import { blocksInWeek, weekPlan } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { addDays, daysBetween, format, mondayOf } from "@/lib/dates";
import { Gather } from "./gather";
import { Hours } from "./hours";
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
  const week = mondayOf(dayFrom(useSearchParams().get("day")) ?? now);
  const away = Math.round(daysBetween(here, week) / 7);
  const past = away < 0;
  const name = { [-1]: "last week", 0: "this week", 1: "next week" }[away] ?? `the week of ${date(week)}`;
  const title = { [-1]: "Last Week", 0: "This Week", 1: "Next Week" }[away] ?? `Week of ${date(week)}`;
  const planned = weekPlan(data, week).plannedOn !== null;
  const results = blocksInWeek(data, week).length;
  const [changing, setChanging] = useState<Day | null>(null);
  const choosing = changing === week;

  const at = (path: string) => (away ? `${path}?day=${week}` : path);
  const turn = (to: Day) => ui.go(to === here ? "/week" : `/week?day=${to}`);
  // Before the week is planned, what's on your mind comes first. After that, the plan does.
  const gather = !past && <Gather week={week} />;

  return (
    <Page
      title={title}
      sub={`${date(week)} to ${date(addDays(week, 6))}`}
      actions={
        <>
          <IconButton className="max-md:-ml-3!" label="The week before" title="The week before" icon={<Icon name="left" />} onClick={() => turn(addDays(week, -7))} />
          <IconButton label="The week after" title="The week after" icon={<Icon name="right" />} onClick={() => turn(addDays(week, 7))} />
          {away !== 0 && (
            <Button variant="ghost" onClick={() => turn(here)}>
              This week
            </Button>
          )}
          <Button variant="ghost" className="max-md:ml-auto! md:-mr-4!" icon={<Icon name="week" />} onClick={() => ui.go(at("/week/calendar"))}>
            Calendar
          </Button>
        </>
      }
    >
      <div key={week} className="flex flex-col gap-14 md:gap-16">
        <Top week={week} name={name} planPath={at("/week/plan")} past={past} changing={choosing} onChanging={(on) => setChanging(on ? week : null)} />
        {!planned && gather}
        <section className="empty:hidden">
          {results > 0 && (
            <>
              <SectionTitle>Results for {name}</SectionTitle>
              <div className="mt-2">
                <Hours week={week} more={(block) => !past && !choosing && !block.achievedOn && <More block={block} week={week} name={name} />} />
              </div>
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
