"use client";

import { Icon } from "@/components/shared/icon";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day } from "@/lib/data/types";
import { inWeek, join, leave } from "./week-results";
import { weekWords } from "./which-week";

/** Puts a Result in the week being planned, or takes it out again */
export function JoinButton({ block, week, add }: { block: Block; week: Day; add: string }) {
  const data = useData();
  const when = weekWords(week, useToday());
  const name = nameOfBlock(block);
  const inside = inWeek(data, week, block.id);
  return (
    <Button
      id={`join-${block.id}`}
      size="sm"
      variant={inside ? "ghost" : "secondary"}
      icon={inside && <Icon name="check" size={14} />}
      title={inside ? `Take out of ${when}` : undefined}
      aria-label={inside ? `In the week. Take out of ${when}: ${name}` : `${add}: ${name}`}
      onClick={() => (inside ? update((draft) => leave(draft, week, block.id), `Out of ${when}`) : update((draft) => join(draft, week, block.id)))}
    >
      {inside ? "In the week" : add}
    </Button>
  );
}
