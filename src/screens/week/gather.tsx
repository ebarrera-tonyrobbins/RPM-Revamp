"use client";

import { useRef, useState } from "react";
import { AiInvite, Reading } from "@/components/shared/ai";
import { Icon } from "@/components/shared/icon";
import { ResultRow } from "@/components/shared/result-row";
import { SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { update, useData } from "@/lib/data/store";
import type { Day, Thought } from "@/lib/data/types";
import { LOOSE } from "@/lib/grouping";
import { AddThought } from "./gather/add-thought";
import { backToThoughts, byGroup, startResult, unfinished, ungroup } from "./gather/changes";
import { Groups, type From } from "./gather/groups";
import { MakeResult, weekName } from "./gather/make-result";
import { NewResult } from "./gather/new-result";
import { ThoughtRow } from "./gather/thought-row";
import { GatherStyle, useGathering } from "./gather/use-gathering";

/** From how many thoughts on it helps to gather them */
const ENOUGH = 3;
const SHOWN = 12;
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** Everything captured for the week, gathering into groups, and turning a group into a Result. Used on This Week and inside the weekly plan. */
export function Gather({ week, adds = true }: { /** Any day in the week, usually its Monday */ week: Day; /** Also offer a Result without capturing first */ adds?: boolean }) {
  const data = useData();
  const now = useToday();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [all, setAll] = useState(false);
  const { piling, round, gather, slow, skip, marks } = useGathering(section, stage);
  const [making, setMaking] = useState<string | null>(null);
  const { all: thoughts, loose, groups } = byGroup(data, now);
  const open = unfinished(data).filter((block) => block.id !== making);
  const grouped = groups.length > 0;

  const turn = (from: From) => {
    let made = "";
    update((draft) => void (made = startResult(draft, from)));
    setMaking(made);
  };
  const shown = all || thoughts.length <= SHOWN + 2 ? thoughts : thoughts.slice(0, SHOWN);

  return (
    <section ref={section} aria-label="On your mind" {...marks} className="gather scroll-mt-20">
      <GatherStyle />
      <SectionTitle
        action={
          grouped ? (
            <>
              {loose.length > 0 && (
                <Button size="sm" variant="secondary" disabled={piling} onClick={() => gather(loose, { fresh: false })}>
                  {loose.length === 1 ? "Put it with others" : "Gather these too"}
                </Button>
              )}
              <DropdownMenu
                align="end"
                aria-label="More for the groups"
                items={[
                  { label: "Gather again", description: "Starts the groups over", onSelect: () => gather(thoughts, { again: true }) },
                  { label: "Ungroup them all", description: "Back to one list", onSelect: () => update((draft) => ungroup(draft), "Back to one list") },
                ]}
                trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label="More for the groups" title="More" icon={<Icon name="more" />} />}
              />
            </>
          ) : thoughts.length >= ENOUGH ? (
            <Button size="sm" variant="secondary" disabled={piling} onClick={() => gather(loose)}>
              Gather these
            </Button>
          ) : null
        }
      >
        On your mind <Tip id={grouped ? "group" : "capture"} />
      </SectionTitle>

      {open.length > 0 && (
        <ul aria-label="Nearly ready for your week" className="mt-4 flex flex-col gap-5 pb-4">
          {open.map((block) => (
            <li key={block.id}>
              <ResultRow
                block={block}
                onOpen={() => setMaking(block.id)}
                aside={
                  <IconButton
                    size="sm"
                    label="Turn it back into thoughts"
                    title="Turn it back into thoughts"
                    icon={<Icon name="undo" />}
                    onClick={() => update((draft) => backToThoughts(draft, block.id), "Back with your thoughts")}
                  />
                }
              />
            </li>
          ))}
        </ul>
      )}

      {thoughts.length >= ENOUGH && !grouped && <AiInvite className="pt-1" />}
      <AddThought first={!thoughts.length} />
      <div ref={stage}>
        {grouped ? (
          <>
            <Count groups={groups} loose={loose.length} />
            <Groups key={round.n} box={stage} groups={groups} loose={loose} week={week} pile={round.pile} onResult={turn} />
          </>
        ) : (
          <ul aria-label="Captured">
            {shown.map((thought) => (
              <ThoughtRow key={thought.id} thought={thought} week={week} onResult={() => turn({ thoughtId: thought.id })} />
            ))}
          </ul>
        )}
      </div>
      {!grouped && shown.length < thoughts.length && (
        <button type="button" onClick={() => setAll(true)} className="arriving press -mx-2 flex min-h-12 cursor-pointer items-center rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
          Show all {thoughts.length}
        </button>
      )}
      {!thoughts.length && !open.length && <p className="pt-3 text-label text-pretty text-muted">Anything you capture waits here for your weekly plan.</p>}
      {adds && (
        <div className="arriving pt-4">
          <NewResult week={week} name={weekName(week)} />
        </div>
      )}
      {slow && <Reading onSkip={skip} />}
      {making && <MakeResult key={making} id={making} week={week} onClose={() => setMaking(null)} />}
    </section>
  );
}

/** "14 thoughts, really 4 things", in the person's own numbers and never prettier than it is. It's focused when the thoughts have settled. */
export function Count({ groups, loose, className = "" }: { className?: string; groups: { group: { name: string; ai?: boolean }; thoughts: Thought[] }[]; loose: number }) {
  const full = groups.filter((one) => one.thoughts.length);
  const things = full.filter((one) => one.group.name !== LOOSE).length;
  const own = full.filter((one) => one.group.name === LOOSE).reduce((sum, one) => sum + one.thoughts.length, loose);
  const total = full.reduce((sum, one) => sum + one.thoughts.length, loose);
  // One thought, or one group, needs no sum
  const plain = things === 1 && !own;
  if (!things) return null;
  return (
    <div className={`arriving pt-7 pb-3 ${className}`}>
      <p data-count tabIndex={-1} className="text-heading tracking-tight text-pretty outline-none">
        {plain
          ? total === 1
            ? "Start here."
            : `${many(total, "thought")}, really one thing.`
          : own > total / 3
            ? `${many(total, "thought")}. ${things === 1 ? "One thing stands" : `${things} things stand`} out.`
            : `${many(total, "thought")}, really ${many(things, "thing")}${own > 0 ? `, and ${own} on ${own === 1 ? "its" : "their"} own` : ""}`}
      </p>
      {total > 1 && (
        <p className="flex flex-wrap items-center text-label text-pretty text-muted">
          Anything in the wrong place? Move it. <Tip id={full.some((one) => one.group.ai) ? "sortedByAi" : "sorted"} />
        </p>
      )}
    </div>
  );
}
