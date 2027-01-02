"use client";

import { Icon } from "@/components/shared/icon";
import { Button } from "@/components/ui/button";
import { nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day } from "@/lib/data/types";
import { inWeek, join, leave } from "./week-results";

/** Puts a Result in the week being planned, or takes it out again */
export function JoinButton({ block, week, add }: { block: Block; week: Day; add: string }) {
  const data = useData();
  const name = nameOfBlock(block);
  return inWeek(data, week, block.id) ? (
    <Button size="sm" variant="ghost" icon={<Icon name="check" size={14} />} aria-label={`In the week: ${name}. Leave it out`} onClick={() => update((draft) => leave(draft, week, block.id), "Left out of this plan")}>
      In the week
    </Button>
  ) : (
    <Button size="sm" variant="secondary" aria-label={`${add}: ${name}`} onClick={() => update((draft) => join(draft, week, block.id))}>
      {add}
    </Button>
  );
}
