"use client";

import { useRef, useState } from "react";
import { ActionHelp, ResultHelp, WhyHelp } from "@/components/shared/ai-help";
import { ActionList } from "@/components/shared/action-list";
import { CategoryPicker } from "@/components/shared/category";
import { Lit } from "@/components/shared/lit";
import { InlineText, SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { closeness, findBlock } from "@/lib/data/select";
import { quietly, update, useData } from "@/lib/data/store";
import type { Block } from "@/lib/data/types";
import { likelyCategory } from "./changes";

/** What makes a Result, in the order the course asks it: what do I really want, why is it a must, and what could get me there */
export function ThreeQuestions({
  id,
  field,
  light = "rounded-none px-5 pt-16 pb-7 md:px-10 md:pt-10 md:pb-10",
  plan = "px-5 py-7 md:px-10 md:py-9",
  ask = "What do I really want from this?",
  reason,
}: {
  id: string;
  /** The id of the Result's text field. Its why is the same with -why. */
  field: string;
  /** How the light and the plan sit in what's around them */
  light?: string;
  plan?: string;
  /** The first question, when it can be asked closer to their own words */
  ask?: string;
  /** A why they already gave, offered here again */
  reason?: string;
}) {
  const data = useData();
  const block = findBlock(data, id);
  const list = useRef<HTMLElement>(null);
  /** They're done writing the Result, so a remark won't interrupt them */
  const [left, setLeft] = useState(true);
  if (!block) return null;
  /** Its part of life, when their words make it clear. It's shown above, and one press changes it. */
  const leave = () => {
    setLeft(true);
    const likely = !block.categoryId && likelyCategory(data, block.result);
    if (likely) quietly((draft) => void Object.assign(findBlock(draft, id)!, { categoryId: likely }));
  };
  const edit = (next: Partial<Block>, merge?: string) => update((draft) => void Object.assign(findBlock(draft, id)!, next), { merge: merge && `${merge}-${id}` });
  return (
    <>
      <Lit up={closeness(block)} className={light}>
        <div className="flex flex-col md:max-w-[62%]">
          <div className="mb-5 flex min-w-0">
            <CategoryPicker value={block.categoryId} onChange={(categoryId) => edit({ categoryId })} allowNone />
          </div>
          <Question id={field} tip="result">
            {ask}
          </Question>
          <h2 onFocus={() => setLeft(false)} onBlur={() => leave()} className="text-result font-medium tracking-tight text-pretty">
            <InlineText
              id={field}
              label="Result: what do I really want from this?"
              placeholder="Say it in one line"
              value={block.result}
              onChange={(result) => edit({ result }, "result")}
              onDone={() => document.getElementById(`${field}-why`)?.focus()}
            />
          </h2>
          <ResultHelp about={block} writing={!left} short="How would you know you got it?" onUse={(result) => edit({ result })} />
          <div className="mt-6">
            <Question id={`${field}-why`} tip="purpose">
              Why is it a must?
            </Question>
            <InlineText id={`${field}-why`} label="Purpose: why is it a must?" placeholder="Who it's for, and what it gives you" value={block.purpose} onChange={(purpose) => edit({ purpose }, "purpose")} onDone={() => toPlan(list.current)} className="text-title" />
            {reason?.trim() && !block.purpose.trim() && (
              <button type="button" onClick={() => edit({ purpose: reason.trim() })} className="press -ml-3 min-h-11 cursor-pointer rounded-control px-3 py-1.5 text-left text-label text-pretty wrap-anywhere hover:bg-black/20">
                The same reason: <span className="font-medium underline underline-offset-4">{reason.trim()}</span>
              </button>
            )}
            <WhyHelp about={block} onUse={(purpose) => edit({ purpose })} />
          </div>
        </div>
      </Lit>
      <section ref={list} className={plan}>
        <SectionTitle>
          What could get me there? <Tip id="plan" />
        </SectionTitle>
        <p className="text-label text-pretty text-muted">Star the few that matter most.</p>
        <div className="mt-2">
          <ActionList block={block} />
          <ActionHelp about={block} />
        </div>
      </section>
    </>
  );
}

/** After the why comes the plan: its first star, or a place to add more when there's hardly anything to choose from */
const toPlan = (plan: HTMLElement | null) => {
  const stars = plan?.querySelectorAll<HTMLElement>("[aria-pressed]") ?? [];
  (stars.length > 1 ? stars[0] : plan?.querySelector<HTMLElement>("form input"))?.focus();
};

const Question = ({ id, tip, children }: { id: string; tip: "result" | "purpose"; children: string }) => (
  <div className="flex min-h-7 items-center gap-1 text-label">
    <label htmlFor={id}>{children}</label>
    <Tip id={tip} />
  </div>
);
