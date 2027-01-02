"use client";

import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { blocksInWeek } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { weekOf } from "@/lib/dates";
import { giveAcross, weekAgain } from "./across";
import { focusOn } from "./focus";

/** For someone whose weeks look alike: the hours from the week before, as an offer. It's only here when there were some. */
export function WeekAgain({ week }: { week: Day }) {
  const data = useData();
  const now = useToday();
  const again = weekAgain(data, blocksInWeek(data, week), weekOf(week), now);
  if (!again) return null;
  const give = () => {
    const first = giveAcross(again);
    focusOn(() => document.querySelector<HTMLElement>(`[data-slot-id="${first}"]`));
  };
  return (
    <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button variant="secondary" aria-describedby="week-again" onClick={give}>
        {again.label}
      </Button>
      <p id="week-again" className="text-label text-pretty text-muted tabular-nums">
        {again.description}
      </p>
    </div>
  );
}
