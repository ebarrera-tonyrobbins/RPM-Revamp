"use client";

import { Lit } from "@/components/shared/lit";
import { InlineText, SectionTitle } from "@/components/shared/text";
import { useToday } from "@/components/shared/use-now";
import { weekIn } from "@/lib/data/actions";
import { colorOf, weekPlan } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import { addDays } from "@/lib/dates";
import { LIGHT_ON_TOP } from "./driving-force";
import type { PartProps } from "./parts";
import { Unfinished } from "./unfinished";
import { daysSoFar, Wins } from "./wins";

/**
 * The plan starts by learning from the week before. What to celebrate comes first, in the light, whether or not anything was planned.
 * Then what's ready to come along, what didn't happen and why, and what's still unfinished.
 */
export function LookBack({ week }: PartProps) {
  const data = useData();
  const before = addDays(week, -7);
  const days = daysSoFar(before, useToday());
  const wins = data.wins.filter((win) => days.includes(win.day));
  const any = wins.length > 0;
  // The newest one with a part of life colors the light
  const newest = [...wins].sort((a, b) => a.day.localeCompare(b.day)).filter((win) => win.categoryId).at(-1);
  const { missed } = weekPlan(data, week);
  return (
    <div className="flex flex-col gap-12">
      <Lit up={any ? 0.7 : 0.4} className={`${colorOf(data, newest?.categoryId)} ${LIGHT_ON_TOP} px-5 pt-28 pb-6 md:px-12 md:pt-10 md:pb-9`} aria-label="Worth celebrating">
        <div className="flex flex-col gap-8 md:max-w-[64%] md:gap-9">
          <Wins week={before} kind="win" title="What can you celebrate?" label="A win" first="Something you achieved" />
          <Wins week={before} kind="moment" title="Any magic moments?" label="A magic moment" first="Something to remember" />
        </div>
      </Lit>
      <section>
        <SectionTitle as="h3">What didn&apos;t happen, and why?</SectionTitle>
        <div className="mt-1">
          <InlineText lines label="What didn't happen, and why?" placeholder="Just so you know for next time" value={missed} onChange={(text) => update((draft) => void (weekIn(draft, week).missed = text), { merge: "missed" })} className="text-body" />
        </div>
      </section>
      <Unfinished week={week} />
    </div>
  );
}
