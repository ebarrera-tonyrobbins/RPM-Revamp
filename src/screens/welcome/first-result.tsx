"use client";

import { useEffect, useId } from "react";
import { useUi } from "@/components/shared/ui-context";
import { Dot } from "@/components/shared/category";
import { Button } from "@/components/ui/button";
import { colorOf, mustsOf } from "@/lib/data/select";
import { getData, say, update, useData } from "@/lib/data/store";
import type { Block, Category } from "@/lib/data/types";
import { today } from "@/lib/dates";
import { backToThoughts, hasBoth } from "../week/gather/changes";
import { ThreeQuestions } from "../week/gather/three-questions";
import { begin, firstDay } from "./changes";

/** One group becomes the first Result. These are RPM's three questions, and answering them is the whole lesson. */
export function FirstResult({ block, category }: { block: Block; category: Category }) {
  const data = useData();
  const ui = useUi();
  const field = useId();
  const ready = hasBoth(block);
  const starred = mustsOf(block).length > 0;
  const day = firstDay(data);
  useEffect(() => {
    if (window.matchMedia("(hover: hover)").matches) document.getElementById(field)?.focus({ preventScroll: true });
  }, [field]);

  const finish = () => {
    update((draft) => begin(draft, block.id, day));
    const left = getData()!.thoughts.length;
    window.scrollTo({ top: 0, behavior: "instant" });
    ui.go(day === today() ? "/today" : `/today?day=${day}`);
    say(left ? `Your first plan. ${left === 1 ? "One thought waits" : `The other ${left} thoughts wait`} in This Week.` : "Your first plan. Change anything, any time.");
  };
  return (
    <div className="mx-auto max-w-[52rem] px-4 pt-20 pb-28 md:px-8 md:pt-24">
      <p className={`life-${category.color} mb-5 flex items-baseline gap-2 text-label text-pretty text-life-ink`}>
        <Dot />
        <span>
          {category.name}: <span className="text-muted">{category.vision}</span>
        </span>
      </p>
      <div className={`${colorOf(data, block.categoryId)} settle`}>
        <ThreeQuestions id={block.id} field={field} light="px-5 pt-24 pb-7 md:px-9 md:pt-8 md:pb-10" plan="pt-9" />
        <div className="mt-10 flex flex-col items-start gap-5 border-t border-line pt-7">
          <p className="max-w-[34rem] text-body text-pretty text-muted">
            {!ready
              ? "It becomes a plan once it has its why."
              : starred
                ? "That's RPM: a Result, its Purpose, and a Massive Action Plan. You don't have to do all of it. You only have to get the Result."
                : "Star the few actions that would get you most of the way. Then it's a plan."}
          </p>
          <div className="flex flex-wrap items-center gap-2 max-md:w-full max-md:flex-col max-md:items-stretch">
            <Button size="lg" disabled={!ready} onClick={finish}>
              {day === today() ? "Put it in today" : "Put it in tomorrow"}
            </Button>
            <Button size="lg" variant="ghost" onClick={() => update((draft) => backToThoughts(draft, block.id))}>
              Choose another one
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
