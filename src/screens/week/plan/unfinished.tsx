"use client";

import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { ResultRow } from "@/components/shared/result-row";
import { SectionTitle } from "@/components/shared/text";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { moveSlot, removeBlock, rest } from "@/lib/data/actions";
import { blocksInWeek, nameOfBlock, openBlocks, weekThoughts } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Data, Day } from "@/lib/data/types";
import { addDays, duration } from "@/lib/dates";
import { JoinButton } from "./join-button";
import type { PartProps } from "./parts";
import { behind, inWeek, join } from "./week-results";

/** Results still open from the week before, and loose ones from earlier. Ones inside a project show up with their project. */
function stillOpen(data: Data, week: Day): string[] {
  const before = new Set(blocksInWeek(data, addDays(week, -7)).map((block) => block.id));
  return openBlocks(data)
    .filter((block) => before.has(block.id) || (!block.projectId && !inWeek(data, week, block.id)))
    .map((block) => block.id);
}

/** What's left can come along, be set aside or be let go. All three are fine. */
export function Unfinished({ week, caught }: Pick<PartProps, "week" | "caught">) {
  const data = useData();
  const now = useToday();
  // The list stays as it was when this opened, so a row that comes along doesn't jump away
  const [ids] = useState(() => stillOpen(data, week));
  const blocks = ids.flatMap((id) => data.blocks.find((block) => block.id === id && !block.resting && !block.achievedOn) ?? []);
  const out = blocks.filter((block) => !inWeek(data, week, block.id));
  const thoughts = weekThoughts(data, now).filter((thought) => !caught[thought.id]);
  if (!blocks.length && !thoughts.length) return null;
  const some = thoughts.length === 1 ? "One thought is" : `${thoughts.length} thoughts are`;
  const ofThem = new Set(thoughts.map((thought) => thought.id));
  return (
    <section>
      <SectionTitle
        as="h3"
        action={
          out.length > 1 && (
            <Button size="sm" variant="ghost" onClick={() => update((draft) => out.forEach((block) => join(draft, week, block.id)), "They all come along")}>
              Bring them all
            </Button>
          )
        }
      >
        Still unfinished
      </SectionTitle>
      <ul>
        {blocks.map((block) => (
          <One key={block.id} block={block} week={week} />
        ))}
        {thoughts.length > 0 && (
          <li className="flex items-center gap-3 border-b border-line py-3">
            <p className="min-w-0 flex-1 text-body text-pretty">
              {some} still waiting. <span className="text-muted">You&apos;ll gather {thoughts.length === 1 ? "it" : "them"} in a moment.</span>
            </p>
            <DropdownMenu
              align="end"
              aria-label="More for the waiting thoughts"
              items={[
                { label: "Set them aside", description: "Kept, but out of your way", onSelect: () => update((draft) => draft.thoughts.forEach((one) => ofThem.has(one.id) && (one.resting = true)), "Set aside") },
                { label: "Let them go", onSelect: () => update((draft) => void (draft.thoughts = draft.thoughts.filter((one) => !ofThem.has(one.id))), "Let go") },
              ]}
              trigger={({ triggerProps }) => <IconButton {...triggerProps} label="More for the waiting thoughts" icon={<Icon name="more" />} />}
            />
          </li>
        )}
      </ul>
    </section>
  );
}

function One({ block, week }: { block: Block; week: Day }) {
  const data = useData();
  const now = useToday();
  const old = behind(data, block, week, now);
  const time = duration(old.reduce((sum, slot) => sum + slot.length, 0));
  return (
    <li className="flex flex-col gap-x-4 gap-y-2 border-b border-line py-4 md:flex-row md:items-start">
      <div className="min-w-0 flex-1">
        <ResultRow block={block} />
      </div>
      <div className="flex items-center gap-1 max-md:-ml-2.5 md:-mr-2">
        <JoinButton block={block} week={week} add="Bring it along" />
        <DropdownMenu
          align="end"
          aria-label={`More for ${nameOfBlock(block)}`}
          items={[
            ...(old.length
              ? [
                  {
                    label: `Bring its ${time} too`,
                    description: "Block Time from days gone by. You give it a new day in Hours.",
                    onSelect: () =>
                      update((draft) => {
                        join(draft, week, block.id);
                        old.forEach((slot) => moveSlot(draft, slot.id, { day: null }));
                      }, `${time} waits for a new day`),
                  },
                ]
              : []),
            { label: "Set it aside", description: "Kept, but out of every plan", onSelect: () => update((draft) => rest(draft, block.id), "Set aside") },
            { label: "Let it go", onSelect: () => update((draft) => removeBlock(draft, block.id), "Let go") },
          ]}
          trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${nameOfBlock(block)}`} icon={<Icon name="more" />} />}
        />
      </div>
    </li>
  );
}
