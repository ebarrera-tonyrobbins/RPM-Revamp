"use client";

import { DayRibbon } from "@/components/shared/day-ribbon";
import { Icon } from "@/components/shared/icon";
import { ResultRow } from "@/components/shared/result-row";
import { TimeGrid } from "@/components/shared/time-grid";
import { useUi } from "@/components/shared/ui-context";
import { useMinute } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { achieve } from "@/lib/data/actions";
import { nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day } from "@/lib/data/types";
import { clock, inSentence, today } from "@/lib/dates";
import { blockTimeOn, dayResults, standing } from "./day";
import { KeptThoughts } from "./loose-ends";
import { useMoves } from "./move";

/** Reaching a Result, from anywhere on this page */
export function useGotIt() {
  const ui = useUi();
  return (id: string) => {
    update((draft) => achieve(draft, id));
    ui.celebrate(id);
  };
}

/** The whole day, one tap away: its line, and under it the hours and every Result with its why */
export function WholeDay({ day, focus, open, onOpen, onPick, onPlan }: { day: Day; focus?: string; open: boolean; onOpen: () => void; onPick: (id: string) => void; onPlan?: () => void }) {
  const data = useData();
  const results = dayResults(data, day);
  return (
    <section aria-label="The whole day">
      <DayRibbon day={day} selected={focus} open={open} onOpen={onOpen} />
      {open && (
        <div className="settle mt-3 mb-4 grid gap-8 md:grid-cols-2">
          <TimeGrid days={[day]} selected={focus} onPick={onPick} className="h-[24rem] md:h-[30rem]" />
          <div>
            <ol className="flex flex-col gap-5 pt-1">
              {results.map((block) => (
                <li key={block.id} data-drop={`result:${block.id}`} className="rounded-control">
                  <DayResult block={block} day={day} onPick={() => onPick(block.id)} />
                </li>
              ))}
            </ol>
            <div className="mt-8 empty:hidden">
              <KeptThoughts day={day} results={results.filter((block) => !block.achievedOn)} />
            </div>
            {onPlan && (
              <Button size="sm" variant="ghost" className="mt-4! -ml-3.5!" onClick={onPlan}>
                Change the plan
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function DayResult({ block, day, onPick }: { block: Block; day: Day; onPick: () => void }) {
  const data = useData();
  const ui = useUi();
  const gotIt = useGotIt();
  const moves = useMoves(day);
  const minute = useMinute();
  const times = blockTimeOn(data, block.id, day).map((slot) => (slot.start === null ? "No hour yet" : clock(slot.start)));
  const at = standing(data, block, day, minute);
  return (
    <ResultRow
      block={block}
      onOpen={onPick}
      aside={
        !block.achievedOn && (
          <DropdownMenu
            align="end"
            items={[
              ...(day === today() ? [{ label: "I got it", icon: <Icon name="check" />, onSelect: () => gotIt(block.id) }] : []),
              { label: "Open it", icon: <Icon name="right" />, onSelect: () => ui.openResult(block.id) },
              ...(at.slot ? [{ label: "Move its time", icon: <Icon name="today" />, submenu: moves.items(at.slot) }] : []),
            ]}
            trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${nameOfBlock(block)}`} icon={<Icon name="more" />} />}
          />
        )
      }
    >
      <span className="tabular-nums">{block.achievedOn ? `Got it${block.achievedOn === day ? "" : ` ${inSentence(block.achievedOn)}`}` : times.join(", ")}</span>
    </ResultRow>
  );
}
