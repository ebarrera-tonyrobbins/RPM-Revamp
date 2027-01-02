"use client";

import type { ReactNode } from "react";
import { CategoryLabel } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { EmptyNote, InlineText } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { freeTime, giveTime, moveSlot, weekIn } from "@/lib/data/actions";
import { newId } from "@/lib/data/make";
import { colorOf, findBlock, nameOfBlock, slotsOf, weekPlan } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Data, Day, Slot } from "@/lib/data/types";
import { clock, duration, weekOf } from "@/lib/dates";
import { usualLength, weekday } from "../hours/moves";
import { focusOn } from "../hours/focus";
import type { PartProps } from "./parts";

export const thriveOf = (data: Data, week: Day) => weekPlan(data, week).thrive.flatMap((id) => findBlock(data, id) ?? []).filter((block) => !block.resting && !block.achievedOn);
export const timesOf = (data: Data, block: Block, week: Day) => slotsOf(data, block.id).filter((slot) => slot.day && weekOf(week).includes(slot.day));

/** Stage 4. The course calls the top Results profound musts: they get their time first, and a plan for when something gets in the way. */
export function SetUpToWin({ week, go }: PartProps) {
  const data = useData();
  const blocks = thriveOf(data, week);
  if (!blocks.length)
    return (
      <EmptyNote
        action={
          <Button variant="secondary" onClick={() => go("three")}>
            Choose them
          </Button>
        }
      >
        Choose the few Results that matter most first. Then they get their time here, before anything else does.
      </EmptyNote>
    );
  return (
    <ol className="flex flex-col">
      {blocks.map((block, i) => (
        <One key={block.id} block={block} week={week} first={i === 0} />
      ))}
    </ol>
  );
}

const Line = ({ name, children }: { name: ReactNode; children: ReactNode }) => (
  <div className="gap-4 md:flex md:items-start">
    <div className="flex min-h-8 shrink-0 items-center gap-1 text-label text-muted md:min-h-11 md:w-36">{name}</div>
    <div className="min-w-0 flex-1">{children}</div>
  </div>
);

function One({ block, week, first }: { block: Block; week: Day; first: boolean }) {
  const data = useData();
  const ahead = weekPlan(data, week).ahead.find((one) => one.blockId === block.id);
  const write = (key: "challenge" | "backup") => (text: string) =>
    update(
      (draft) => {
        const list = weekIn(draft, week).ahead;
        const found = list.find((one) => one.blockId === block.id);
        if (found) found[key] = text;
        else list.push({ blockId: block.id, challenge: "", backup: "", [key]: text });
      },
      { merge: `${key}-${block.id}` },
    );
  return (
    <li className={`${colorOf(data, block.categoryId)} border-b border-line py-7 first:pt-0 last:border-0 last:pb-0`}>
      <CategoryLabel id={block.categoryId} className="text-label" />
      <h3 className="mt-1 text-heading font-medium tracking-tight text-pretty wrap-anywhere">{nameOfBlock(block)}</h3>
      <p className="mt-0.5 text-body text-pretty wrap-anywhere text-muted">{block.purpose || "Why is it a must?"}</p>
      <div className="mt-4 flex flex-col gap-1">
        <Line name="Block Time">
          <Times block={block} week={week} />
        </Line>
        <Line
          name={
            <>
              In the way {first && <Tip id="ahead" />}
            </>
          }
        >
          <div className="py-2">
            <InlineText label={`What might get in the way of: ${nameOfBlock(block)}`} placeholder="Anything likely to come up?" value={ahead?.challenge ?? ""} onChange={write("challenge")} className="text-body" />
          </div>
        </Line>
        {(ahead?.challenge || ahead?.backup) && (
          <Line name="Backup plan">
            <div className="py-2">
              <InlineText label={`Backup plan for: ${nameOfBlock(block)}`} placeholder="Then what will I do?" value={ahead.backup} onChange={write("backup")} className="text-body" />
            </div>
          </Line>
        )}
      </div>
    </li>
  );
}

/** A day and hour to lock in: the day it already has, or the first day with room where no other top Result has its time yet */
function suggest(data: Data, block: Block, week: Day, now: Day): { slot?: Slot; day: Day; start: number; length: number } | null {
  const mine = timesOf(data, block, week).filter((slot) => slot.start === null && slot.day! >= now);
  for (const slot of mine) {
    const start = freeTime(data, slot.day!, slot.length);
    if (start !== null) return { slot, day: slot.day!, start, length: slot.length };
  }
  const days = weekOf(week).filter((day) => day >= now);
  const others = thriveOf(data, week).filter((one) => one.id !== block.id);
  const taken = new Set(others.flatMap((one) => timesOf(data, one, week).flatMap((slot) => (slot.start === null ? [] : slot.day))));
  const length = usualLength(data, block, days);
  for (const day of [...days.filter((one) => !taken.has(one)), ...days]) {
    const start = freeTime(data, day, length);
    if (start !== null) return { day, start, length };
  }
  return null;
}

const SHOWN = 3;
function Times({ block, week }: { block: Block; week: Day }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const set = timesOf(data, block, week).filter((slot) => slot.start !== null && slot.day! >= now);
  const good = suggest(data, block, week, now);
  const another = (): Slot => good?.slot ?? { id: newId(), kind: "block", blockId: block.id, title: "", day: good?.day ?? weekOf(week)[0], start: good?.start ?? null, length: good?.length ?? 60 };
  const open = (slot: Slot) => ui.openTime({ day: slot.day!, start: slot.start, slot });
  const row = `times-${block.id}`;
  const use = () => {
    if (!good) return;
    update((draft) => {
      if (good.slot) moveSlot(draft, good.slot.id, { start: good.start });
      else giveTime(draft, block.id, good.day, good.length, good.start);
    });
    focusOn(() => document.querySelector<HTMLElement>(`#${CSS.escape(row)} button`));
  };

  if (!set.length)
    return (
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
        {good && (
          <>
            {/* Said plainly, so nobody reads it as advice about when to do it */}
            <span className="mr-2 text-label text-muted max-md:w-full">First free hour</span>
            <Button variant="secondary" icon={<Icon name="plus" size={14} />} aria-label={`First free hour: ${weekday(good.day)} at ${clock(good.start)}, ${duration(good.length)}, for ${nameOfBlock(block)}`} onClick={use}>
              {`${weekday(good.day)} at ${clock(good.start)}, ${duration(good.length)}`}
            </Button>
          </>
        )}
        <Button variant="ghost" onClick={() => open(another())}>
          {good ? "Another time" : "Choose a time"}
        </Button>
      </div>
    );
  const shown = set.slice(0, SHOWN);
  return (
    <ul id={row} className="flex flex-wrap items-center gap-2 md:min-h-11">
      {shown.map((slot) => (
        <li key={slot.id} className="landed">
          <button type="button" onClick={() => open(slot)} aria-label={`${weekday(slot.day!)} at ${clock(slot.start!)}, ${duration(slot.length)}. Change`} className="press flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-life-soft px-4 text-label font-medium text-life-ink tabular-nums md:min-h-9">
            {weekday(slot.day!)} at {clock(slot.start!)}
            <span className="font-normal">{duration(slot.length)}</span>
          </button>
        </li>
      ))}
      {set.length > SHOWN && <li className="px-1 text-label text-muted">and {set.length - SHOWN} more</li>}
      <li>
        <IconButton label={`Another time for ${nameOfBlock(block)}`} title="Another time" icon={<Icon name="plus" size={14} />} onClick={() => open(another())} />
      </li>
    </ul>
  );
}
