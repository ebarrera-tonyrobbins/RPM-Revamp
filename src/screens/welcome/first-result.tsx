"use client";

import { useEffect, useId, useState } from "react";
import { Dot } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { colorOf, mustsOf } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Category } from "@/lib/data/types";
import { clock, nameOf, today } from "@/lib/dates";
import { backToThoughts, hasBoth } from "../week/gather/changes";
import { ThreeQuestions } from "../week/gather/three-questions";
import { begin, firstTimes, type When } from "./changes";

const words = ({ day, start }: When) => (start === null ? `${nameOf(day)}, no hour yet` : `${nameOf(day)} at ${clock(start)}`);

/** One group becomes the first Result. These are RPM's three questions, and answering them is the whole lesson. */
export function FirstResult({ block, category, onOther }: { block: Block; category: Category; onOther: () => void }) {
  const data = useData();
  const ui = useUi();
  const field = useId();
  const ready = hasBoth(block);
  const starred = mustsOf(block).length > 0;
  const times = firstTimes(data);
  const [picked, setPicked] = useState<When | null>(null);
  const when = picked ?? times[0];
  // What they said at the start only helps with a Result for the same part of life
  const same = block.categoryId === category.id && category.vision.trim();
  useEffect(() => {
    if (window.matchMedia("(hover: hover)").matches) document.getElementById(field)?.focus({ preventScroll: true });
  }, [field]);

  const finish = () => {
    update((draft) => begin(draft, block.id, when));
    window.scrollTo({ top: 0, behavior: "instant" });
    ui.go(when.day === today() ? "/today" : `/today?day=${when.day}`);
  };
  const other = () => {
    update((draft) => backToThoughts(draft, block.id), block.result.trim() || block.purpose.trim() ? "Kept with its thoughts for when you come back to it" : undefined);
    onOther();
  };
  return (
    <div className="mx-auto max-w-[52rem] px-4 pt-20 pb-28 md:px-8 md:pt-24">
      {same && (
        <p className={`life-${category.color} mb-5 flex items-baseline gap-2 text-label text-pretty text-life-ink`}>
          <Dot />
          <span className="min-w-0 wrap-anywhere">
            {category.name}: <span dir="auto" className="text-muted">{category.vision}</span>
          </span>
        </p>
      )}
      <div className={`${colorOf(data, block.categoryId)} settle`}>
        <ThreeQuestions
          id={block.id}
          field={field}
          ask={same ? "What would get me closer to that?" : undefined}
          reason={same ? category.purpose : undefined}
          light="px-5 pt-24 pb-7 md:px-9 md:pt-8 md:pb-10"
          plan="pt-9"
        />
        <div className="mt-10 flex flex-col items-start gap-5 border-t border-line pt-7">
          <p className="max-w-[34rem] text-body text-pretty text-muted">
            {!ready
              ? "It becomes a plan once it has its why."
              : starred
                ? "That's RPM: a Result, its Purpose, and a Massive Action Plan. You don't have to do all of it. You only have to get the Result."
                : "Star the few actions that would get you most of the way. Then it's a plan."}
          </p>
          {ready && (
            <div className="settle -my-2 flex flex-wrap items-center gap-x-1 text-body">
              An hour for it
              <DropdownMenu
                aria-label="When"
                title="When is a good time?"
                items={times.map((one) => ({ label: one.start === null ? "Choose the hour later" : words(one), checked: one.day === when.day && one.start === when.start, onSelect: () => setPicked(one) }))}
                trigger={({ triggerProps }) => (
                  <button type="button" {...triggerProps} aria-label={`${words(when)}. Change`} className="press flex min-h-11 cursor-pointer items-center gap-1.5 rounded-control px-2 font-medium hover:bg-subtle">
                    {words(when)}
                    <Icon name="down" size={12} className="text-muted" />
                  </button>
                )}
              />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 max-md:w-full max-md:flex-col max-md:items-stretch">
            <Button size="lg" disabled={!ready} onClick={finish}>
              {when.day === today() ? "Put it in today" : "Put it in tomorrow"}
            </Button>
            <Button size="lg" variant="ghost" onClick={other}>
              Choose another one
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
