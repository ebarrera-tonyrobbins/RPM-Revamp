"use client";

import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { ResultRow } from "@/components/shared/result-row";
import { SectionTitle } from "@/components/shared/text";
import { useMinute, useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { removeBlock, rest } from "@/lib/data/actions";
import { nameOfBlock, weekThoughts } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day } from "@/lib/data/types";
import { focusOn } from "../hours/focus";
import { JoinButton } from "./join-button";
import type { PartProps } from "./parts";
import { TimeGone } from "./time-gone";
import { gotIt, inWeek, join, neverHadADay, stillOpen } from "./week-results";
import { weekWords } from "./which-week";

/** What's left from before: Results that only need a week, ones that are still open, and thoughts. Some were reached without anyone saying so. The others come along, are set aside or let go. All of it is fine. */
export function Unfinished({ week }: Pick<PartProps, "week">) {
  const data = useData();
  const now = useToday();
  // The lists stay as they were when this opened, so a row that comes along doesn't jump away
  const [fresh] = useState(() => neverHadADay(data, week).map((block) => block.id));
  const [old] = useState(() => stillOpen(data, week).flatMap((block) => (fresh.includes(block.id) ? [] : block.id)));
  const still = (ids: string[]) => ids.flatMap((id) => data.blocks.find((block) => block.id === id && !block.resting && !block.achievedOn) ?? []);
  return (
    <>
      <Ready blocks={still(fresh)} week={week} now={now} />
      <Open blocks={still(old)} week={week} now={now} />
    </>
  );
}

type Blocks = { blocks: Block[]; week: Day; now: Day };
const bring = (blocks: Block[], week: Day, now: Day) => {
  const out = blocks.map((block) => block.id);
  update((draft) => out.forEach((id) => join(draft, week, id)), `${out.length === 1 ? "It's" : "They're"} part of ${weekWords(week, now)} now`);
  focusOn(`join-${out[0]}`);
};

/** Made in the week before and never given a day. One step brings them all, so nobody plans a week without them by accident. */
function Ready({ blocks, week, now }: Blocks) {
  const data = useData();
  if (!blocks.length) return null;
  const out = blocks.filter((block) => !inWeek(data, week, block.id));
  const one = blocks.length === 1;
  return (
    <section>
      <h3 id="ready" className="text-heading font-medium tracking-tight text-pretty">
        {one ? "A Result is ready" : `${blocks.length} Results are ready`} for {weekWords(week, now)}
      </h3>
      <p className="mt-0.5 text-body text-pretty text-muted">{one ? "It hasn't" : "They haven't"} had a day yet.</p>
      <ul className="mt-2">
        {blocks.map((block) => (
          <One key={block.id} block={block} week={week} now={now} ready />
        ))}
      </ul>
      {out.length > 0 && (
        <Button className="mt-5!" variant="secondary" onClick={() => bring(out, week, now)}>
          {out.length === 1 ? "Bring it along" : out.length === blocks.length ? `Bring all ${out.length} along` : `Bring the other ${out.length} along`}
        </Button>
      )}
    </section>
  );
}

function Open({ blocks, week, now }: Blocks) {
  const data = useData();
  const out = blocks.filter((block) => !inWeek(data, week, block.id));
  const thoughts = weekThoughts(data, now).filter((thought) => !thought.categoryId || thought.createdOn < now);
  if (!blocks.length && !thoughts.length) return null;
  const some = thoughts.length === 1 ? "One thought is" : `${thoughts.length} thoughts are`;
  const ofThem = new Set(thoughts.map((thought) => thought.id));
  return (
    <section>
      <SectionTitle
        as="h3"
        id="unfinished"
        action={
          out.length > 1 && (
            <Button size="sm" variant="ghost" onClick={() => bring(out, week, now)}>
              Bring them all
            </Button>
          )
        }
      >
        Still unfinished
      </SectionTitle>
      <ul>
        {blocks.map((block) => (
          <One key={block.id} block={block} week={week} now={now} />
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
                {
                  label: "Set them aside",
                  description: "Kept, but out of your way",
                  onSelect: () => {
                    update((draft) => draft.thoughts.forEach((one) => ofThem.has(one.id) && (one.resting = true)), "Set aside");
                    focusOn("unfinished", nextTitle);
                  },
                },
                {
                  label: "Let them go",
                  onSelect: () => {
                    update((draft) => void (draft.thoughts = draft.thoughts.filter((one) => !ofThem.has(one.id))), "Let go");
                    focusOn("unfinished", nextTitle);
                  },
                },
              ]}
              trigger={({ triggerProps }) => <IconButton {...triggerProps} label="More for the waiting thoughts" icon={<Icon name="more" />} />}
            />
          </li>
        )}
      </ul>
    </section>
  );
}

/** The section went away with its last row */
const nextTitle = () => document.querySelector<HTMLElement>("#main h2");

function One({ block, week, now, ready }: { block: Block; week: Day; now: Day; /** One button for all of them brings it along */ ready?: boolean }) {
  const data = useData();
  const name = nameOfBlock(block);
  const row = `left-${block.id}`;
  const inside = inWeek(data, week, block.id);
  const alone = ready && !inside;
  const minute = useMinute();
  /** This row goes away, so the next one gets the focus */
  const gone = (change: () => void) => {
    const li = document.getElementById(row);
    const near = (li?.nextElementSibling ?? li?.previousElementSibling)?.id;
    change();
    focusOn(() => (near ? document.querySelector<HTMLElement>(`#${CSS.escape(near)} button`) : null), ready ? "ready" : "unfinished", nextTitle);
  };
  return (
    <li id={row} className="flex flex-col gap-x-4 gap-y-2 border-b border-line py-4 md:flex-row md:items-start">
      <div className="min-w-0 flex-1">
        <ResultRow block={block} />
        <TimeGone block={block} week={week} />
      </div>
      <div className="flex items-center gap-2 self-start md:-mr-2">
        {block.result.trim() && (
          <Button size="sm" variant="secondary" aria-label={`I got it: ${name}`} onClick={() => gone(() => update((draft) => gotIt(draft, week, block, now, minute), "You got it. It's with what you're celebrating."))}>
            I got it
          </Button>
        )}
        {!alone && <JoinButton block={block} week={week} add="Bring it along" />}
        <DropdownMenu
          align="end"
          aria-label={`More for ${name}`}
          items={[
            ...(alone ? [{ label: "Bring only this one", onSelect: () => bring([block], week, now) }] : []),
            { label: "Set it aside", description: "Kept, but out of every plan", onSelect: () => gone(() => update((draft) => rest(draft, block.id), "Set aside")) },
            { label: "Let it go", onSelect: () => gone(() => update((draft) => removeBlock(draft, block.id), "Let go")) },
          ]}
          trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${name}`} icon={<Icon name="more" />} />}
        />
      </div>
    </li>
  );
}
