"use client";

import { useId } from "react";
import { ActionList } from "@/components/shared/action-list";
import { CategoryPicker } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { Lit } from "@/components/shared/lit";
import { Sheet } from "@/components/shared/sheet";
import { InlineText, SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { Button } from "@/components/ui/button";
import { closeness, colorOf, findBlock } from "@/lib/data/select";
import { getData, say, update, useData } from "@/lib/data/store";
import type { Block, Day } from "@/lib/data/types";
import { daysBetween, mondayOf, today } from "@/lib/dates";
import { soundsLikeTask } from "@/lib/grouping";
import { backToThoughts, hasBoth, joinWeek, type Before } from "./changes";

const weekName = (week: Day) => (daysBetween(mondayOf(today()), mondayOf(week)) === 0 ? "this week" : daysBetween(mondayOf(today()), mondayOf(week)) === 7 ? "next week" : "that week");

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
  const edit = (next: Partial<Block>, merge?: string) => update((draft) => void Object.assign(findBlock(draft, id)!, next), { merge: merge && `${merge}-${id}` });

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
        <Lit up={closeness(block)} className="rounded-none px-5 pt-16 pb-7 md:px-10 md:pt-10 md:pb-10">
          <div className="flex flex-col md:max-w-[62%]">
            <div className="mb-5 flex min-w-0">
              <CategoryPicker value={block.categoryId} onChange={(categoryId) => edit({ categoryId })} allowNone />
            </div>
            <Question id={field} tip="result">
              What do I really want from this?
            </Question>
            <h2 className="text-result font-medium tracking-tight text-pretty">
              <InlineText
                id={field}
                label="Result: what do I really want from this?"
                placeholder="Say it in one line"
                value={block.result}
                onChange={(result) => edit({ result }, "result")}
                onDone={() => document.getElementById(`${field}-why`)?.focus()}
              />
            </h2>
            {soundsLikeTask(block.result) && <p className="settle mt-1 text-label">That sounds like something to do. What would it give you?</p>}
            <div className="mt-6">
              <Question id={`${field}-why`} tip="purpose">
                Why is it a must?
              </Question>
              <InlineText id={`${field}-why`} label="Purpose: why is it a must?" placeholder="Who it's for, and what it gives you" value={block.purpose} onChange={(purpose) => edit({ purpose }, "purpose")} className="text-title" />
            </div>
          </div>
        </Lit>
        <section className="px-5 py-7 md:px-10 md:py-9">
          <SectionTitle>
            What could get me there? <Tip id="plan" />
          </SectionTitle>
          <p className="text-label text-pretty text-muted">Star the few that matter most.</p>
          <div className="mt-2">
            <ActionList block={block} />
          </div>
        </section>
      </div>
    </Sheet>
  );
}

const Question = ({ id, tip, children }: { id: string; tip: "result" | "purpose"; children: string }) => (
  <div className="flex min-h-7 items-center gap-1 text-label">
    <label htmlFor={id}>{children}</label>
    <Tip id={tip} />
  </div>
);
