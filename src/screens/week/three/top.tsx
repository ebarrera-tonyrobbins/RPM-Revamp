"use client";

import type { ReactNode } from "react";
import { Lit } from "@/components/shared/lit";
import { Tip } from "@/components/shared/tip";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { blocksInWeek, closeness, colorOf, findCategory, nameOfBlock, weekPlan } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Block, Day } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { Three } from "../three";
import { topOf } from "./changes";

/** The one main thing on This Week: the top Results in big words with their why. Before there are any, the way to plan them. */
export function Top({ week, next, past, changing, onChanging }: { week: Day; /** The week to plan from here: this one, or the one ahead from planning day on */ next: { week: Day; name: string }; past: boolean; /** The top Results are being chosen right now */ changing: boolean; onChanging: (on: boolean) => void }) {
  const data = useData();
  const ui = useUi();
  const plan = weekPlan(data, next.week);
  const top = topOf(data, week);
  const planned = weekPlan(data, week).plannedOn !== null;
  const goPlan = plan.plannedOn === null && !past && (
    <Button size="lg" variant={planned ? "secondary" : "primary"} onClick={() => ui.go(`/week/plan?day=${next.week}`)}>
      {plan.step ? (next.week === week ? "Keep planning" : `Keep planning ${next.name}`) : `Plan ${next.name}`}
    </Button>
  );
  const look = planned && !past && (
    <Button variant="ghost" onClick={() => ui.go(`/week/plan?day=${week}`)}>
      Look at the plan
    </Button>
  );

  if (changing)
    return (
      <div>
        <Three week={week} />
        <div className="mt-6">
          <Button variant="secondary" onClick={() => onChanging(false)}>
            Done
          </Button>
        </div>
      </div>
    );
  if (top.length)
    return (
      <Lit up={top.reduce((sum, block) => sum + closeness(block), 0) / top.length} className={`${colorOf(data, top[0].categoryId)} px-5 pt-5 pb-5 md:px-10 md:pt-8 md:pb-8`} aria-label="3 to Thrive">
        <h2 className="flex items-center gap-1 text-label">
          3 to Thrive <Tip id="thrive" />
        </h2>
        <ol className="mt-20 flex flex-col gap-7 md:mt-5 md:max-w-[64%]">
          {top.map((block, i) => (
            <TopResult key={block.id} block={block} number={i + 1} />
          ))}
        </ol>
        {(goPlan || !past) && (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {goPlan}
            {!past && (
              <Button variant="ghost" className={goPlan ? "" : "ml-1.5! md:ml-2.5!"} onClick={() => onChanging(true)}>
                Change these
              </Button>
            )}
            {look}
          </div>
        )}
      </Lit>
    );
  if (goPlan)
    return (
      <Invite small={plan.step ? `You started planning ${next.name}.` : `${next.name[0].toUpperCase()}${next.name.slice(1)} isn't planned yet.`} big={data.vision.trim() || "What would make it a great week?"}>
        {goPlan}
      </Invite>
    );
  if (past || !blocksInWeek(data, week).length) return null;
  return (
    <Invite small="3 to Thrive" big="Which three would make it a great week?">
      <Button size="lg" onClick={() => onChanging(true)}>
        Choose them
      </Button>
      {look}
    </Invite>
  );
}

function TopResult({ block, number }: { block: Block; number: number }) {
  const data = useData();
  const ui = useUi();
  const category = findCategory(data, block.categoryId);
  return (
    <li className="flex gap-3 md:gap-4">
      <span aria-hidden="true" className="w-3 shrink-0 pt-0.5 text-label tabular-nums opacity-80 md:pt-2">
        {number}
      </span>
      <button type="button" onClick={() => ui.openResult(block.id)} className="press -m-2 min-w-0 flex-1 cursor-pointer rounded-control p-2 text-left hover:bg-white/10">
        <span dir="auto" className="line-clamp-3 text-[24px] leading-[30px] font-medium tracking-tight text-pretty wrap-anywhere md:text-[28px] md:leading-[35px]">{nameOfBlock(block)}</span>
        <span dir="auto" className="mt-1.5 line-clamp-3 text-body text-pretty wrap-anywhere">{block.purpose || "Why is it a must? Open it and say so."}</span>
        <span className="mt-2 flex flex-wrap items-center gap-x-3 text-caption">
          {category && (
            <span className="flex min-w-0 items-center gap-1.5">
              <span aria-hidden="true" className={`${colorOf(data, block.categoryId)} size-2 shrink-0 rounded-full bg-life-glow`} />
              <span dir="auto" className="truncate">{category.name || "A category without a name"}</span>
            </span>
          )}
          {block.achievedOn && <span className="font-medium">Got it {inSentence(block.achievedOn)}</span>}
        </span>
      </button>
    </li>
  );
}

/** What comes next, before there are top Results. A plan starts from the life they want, so there their own vision is what they read. */
function Invite({ small, big, children }: { small: string; big: string; children: ReactNode }) {
  return (
    <Lit up={0.3} className="px-5 pt-5 pb-6 md:px-10 md:pt-8 md:pb-9" aria-label={small}>
      <p className="text-label">{small}</p>
      <h2 dir="auto" className="mt-24 line-clamp-6 text-result font-medium tracking-tight text-pretty wrap-anywhere md:mt-5 md:max-w-[62%]">{big}</h2>
      <div className="mt-8">{children}</div>
    </Lit>
  );
}
