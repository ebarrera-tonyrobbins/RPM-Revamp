"use client";

import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { ResultRow } from "@/components/shared/result-row";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { rest } from "@/lib/data/actions";
import { blocksInWeek, nameOfBlock, openBlocks } from "@/lib/data/select";
import { say, update, useData } from "@/lib/data/store";
import type { Block, Day } from "@/lib/data/types";
import { CHOICES } from "@/lib/product-choices";
import { isWhole, joinWeek, unfinished } from "../gather/changes";
import { MakeResult } from "../gather/make-result";
import { addToTop, leaveWeek, topOf } from "./changes";
import { Fold } from "@/components/shared/fold";

export const FULL = `${CHOICES.thriveMost === 5 ? "Five" : CHOICES.thriveMost} is the most for one week. Take one out first.`;

/** A quiet way to bring in the Results that aren't in this week */
export function Outside({ week, name }: { week: Day; /** "this week", in the middle of a sentence */ name: string }) {
  const data = useData();
  const [asking, setAsking] = useState<string | null>(null);
  const mine = blocksInWeek(data, week);
  const waiting = unfinished(data);
  const outside = openBlocks(data).filter((block) => !mine.includes(block) && !waiting.includes(block));
  if (!outside.length) return null;
  const bring = (block: Block) => (isWhole(data, block) ? update((draft) => joinWeek(draft, week, block.id), "Part of the week now") : setAsking(block.id));
  return (
    <div>
      <Fold start={!mine.length} label={`${outside.length} ${outside.length === 1 ? "Result" : "Results"} not in ${name}`}>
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
      {asking && <MakeResult id={asking} week={week} onClose={() => setAsking(null)} />}
    </div>
  );
}

/** What can happen to a Result in the week's list */
export function More({ block, week, name: when }: { block: Block; week: Day; name: string }) {
  const data = useData();
  const top = topOf(data, week);
  const full = top.length >= CHOICES.thriveMost;
  const name = nameOfBlock(block);
  return (
    <DropdownMenu
      align="end"
      aria-label={`More for ${name}`}
      items={[
        !top.includes(block) && { label: "Add to 3 to Thrive", onSelect: () => (full ? say(FULL) : update((draft) => addToTop(draft, week, block.id), "One of your top Results now")) },
        { label: `Take out of ${when}`, description: "Its Block Time waits for a day", divider: true, onSelect: () => update((draft) => leaveWeek(draft, week, block.id), `Out of ${when}`) },
        { label: "Set it aside", description: "Kept, but out of every plan", onSelect: () => update((draft) => rest(draft, block.id), "Set aside. Its Block Time is free again.") },
      ].filter((one) => one !== false)}
      trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${name}`} title="More" icon={<Icon name="more" />} />}
    />
  );
}
