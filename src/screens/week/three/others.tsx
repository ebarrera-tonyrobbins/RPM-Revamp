"use client";

import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { ResultRow } from "@/components/shared/result-row";
import { SectionTitle } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { rest } from "@/lib/data/actions";
import { blocksInWeek, nameOfBlock, openBlocks } from "@/lib/data/select";
import { say, update, useData } from "@/lib/data/store";
import type { Block, Day } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import { hasBoth, joinWeek, unfinished } from "../gather/changes";
import { MakeResult } from "../gather/make-result";
import { addToTop, leaveWeek, topOf } from "./changes";
import { Fold } from "./fold";

const SHOWN = 4;
export const FULL = `${CHOICES.thriveMost === 5 ? "Five" : CHOICES.thriveMost} is the most for one week. Take one out first.`;

/** The week's other Results, and a quiet way to bring in the ones that aren't in this week */
export function Others({ week, name, choosing, canChange }: { week: Day; /** "this week", in the middle of a sentence */ name: string; /** 3 to Thrive already lists this week's Results */ choosing: boolean; canChange: boolean }) {
  const data = useData();
  const [all, setAll] = useState(false);
  const [asking, setAsking] = useState<string | null>(null);
  const top = topOf(data, week);
  const mine = blocksInWeek(data, week);
  const others = choosing ? [] : mine.filter((block) => !top.includes(block)).sort((a, b) => Number(Boolean(a.achievedOn)) - Number(Boolean(b.achievedOn)));
  const waiting = unfinished(data);
  const outside = canChange ? openBlocks(data).filter((block) => !mine.includes(block) && !waiting.includes(block)) : [];
  if (!others.length && !outside.length) return null;
  const shown = all || others.length === SHOWN + 1 ? others : others.slice(0, SHOWN);

  const bring = (block: Block) => (hasBoth(block) ? update((draft) => joinWeek(draft, week, block.id), "Part of the week now") : setAsking(block.id));
  return (
    <section>
      {others.length > 0 && (
        <>
          <SectionTitle>{top.length ? `Also ${name}` : `Results for ${name}`}</SectionTitle>
          <ul className="mt-4 flex flex-col gap-6">
            {shown.map((block) => (
              <li key={block.id}>
                <ResultRow block={block} aside={canChange && !block.achievedOn ? <More block={block} week={week} name={name} /> : undefined}>
                  {block.achievedOn && <span>Got it {inSentence(block.achievedOn)}</span>}
                </ResultRow>
              </li>
            ))}
          </ul>
          {shown.length < others.length && (
            <button type="button" onClick={() => setAll(true)} className="press -mx-2 mt-3 flex min-h-11 cursor-pointer items-center rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
              {others.length - shown.length} more
            </button>
          )}
        </>
      )}
      {outside.length > 0 && (
        <div className={others.length ? "mt-4" : ""}>
          <Fold label={`${outside.length} ${outside.length === 1 ? "Result" : "Results"} not in ${name}`}>
            <ul className="flex flex-col gap-6 pb-2">
              {outside.map((block) => (
                <li key={block.id}>
                  <ResultRow
                    block={block}
                    aside={
                      <Button size="sm" variant="secondary" aria-label={`Bring ${nameOfBlock(block)} into the week`} onClick={() => bring(block)}>
                        Bring in
                      </Button>
                    }
                  />
                </li>
              ))}
            </ul>
          </Fold>
        </div>
      )}
      {asking && <MakeResult id={asking} week={week} onClose={() => setAsking(null)} />}
    </section>
  );
}

function More({ block, week, name: when }: { block: Block; week: Day; name: string }) {
  const data = useData();
  const full = topOf(data, week).length >= CHOICES.thriveMost;
  const name = nameOfBlock(block);
  return (
    <DropdownMenu
      align="end"
      aria-label={`More for ${name}`}
      items={[
        { label: "Add to 3 to Thrive", onSelect: () => (full ? say(FULL) : update((draft) => addToTop(draft, week, block.id), "One of your top Results now")) },
        { label: `Take out of ${when}`, description: "Its Block Time waits for a new day", divider: true, onSelect: () => update((draft) => leaveWeek(draft, week, block.id), `Out of ${when}`) },
        { label: "Set it aside", description: "Kept, but out of every plan", onSelect: () => update((draft) => rest(draft, block.id), "Set aside. Its Block Time is free again.") },
      ]}
      trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${name}`} title="More" icon={<Icon name="more" />} />}
    />
  );
}
