"use client";

import { useId } from "react";
import { Icon } from "@/components/shared/icon";
import { Sheet } from "@/components/shared/sheet";
import { Button } from "@/components/ui/button";
import { colorOf, findBlock } from "@/lib/data/select";
import { getData, say, update, useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { daysBetween, mondayOf, today } from "@/lib/dates";
import { backToThoughts, hasBoth, joinWeek, type Before } from "./changes";
import { ThreeQuestions } from "./three-questions";

export const weekName = (week: Day) => (daysBetween(mondayOf(today()), mondayOf(week)) === 0 ? "this week" : daysBetween(mondayOf(today()), mondayOf(week)) === 7 ? "next week" : "that week");

/**
 * A group becomes a Result. The three questions in their order: what do I really want, why is it a must, and the thoughts as the plan.
 * It joins the week once it has its why. Left without a word, it's a group again.
 */
export function MakeResult({ id, before, week, onClose }: { id: string; before?: Before; week: Day; onClose: () => void }) {
  const data = useData();
  const field = useId();
  const block = findBlock(data, id);
  if (!block) return null;
  const ready = hasBoth(block);

  const leave = () => {
    const now = findBlock(getData()!, id);
    onClose();
    if (!now) return;
    if (hasBoth(now)) update((draft) => joinWeek(draft, week, id), `Part of ${weekName(week)} now`);
    else if (before && !now.result.trim() && !now.purpose.trim()) update((draft) => backToThoughts(draft, id, before));
    else say("Kept with your thoughts. It joins the week once it has its why.");
  };

  return (
    <Sheet
      label="Turn into a Result"
      onClose={leave}
      focus={block.result ? `${field}-why` : field}
      className={colorOf(data, block.categoryId)}
      footer={
        <>
          <p className="text-label text-pretty text-muted max-md:hidden">{ready ? "" : "It joins the week once it has its why."}</p>
          <Button size="lg" className="max-md:flex-1" disabled={!ready} onClick={leave}>
            Add to {weekName(week)}
          </Button>
        </>
      }
    >
      <button type="button" aria-label="Close" title="Close" onClick={leave} className="press float absolute top-4 right-4 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-subtle md:top-5 md:right-5 md:size-9">
        <Icon name="close" size={18} />
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <ThreeQuestions id={id} field={field} />
      </div>
    </Sheet>
  );
}
