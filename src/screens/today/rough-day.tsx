"use client";

import { useState } from "react";
import { Star } from "@/components/shared/icon";
import { Tip } from "@/components/shared/tip";
import { useMinute } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { blocksOn, colorOf, handedOver, mustsOf, nameOfBlock, weekPlan } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Data, Day } from "@/lib/data/types";
import { clock, duration, inSentence } from "@/lib/dates";
import { dayItems, GotIt, MenuWord, Pill } from "./bits";
import { blockTimeOn, mustMinutes, mustsDone, openActions, openMusts, startRough } from "./day";
import { WhatFits } from "./what-fits";
import { useGotIt } from "./whole-day";

/** The day, cut to its musts. It shows what will change before anything does. */
export function RoughDay({ day, onClose }: { day: Day; onClose: () => void }) {
  const data = useData();
  const minute = useMinute();
  const gotIt = useGotIt();
  const [chosen, setChosen] = useState<Record<string, Day | null>>({});
  const open = blocksOn(data, day).filter((block) => !block.achievedOn && !handedOver(data, block.id));
  // Without a must, a Result waits for a better day, unless the person stars one or picks the day
  const away = Object.fromEntries(open.filter((block) => block.id in chosen || !mustsOf(block).length).map((block) => [block.id, chosen[block.id] ?? null]));
  // When its musts are done, maybe they have it already. So that's a question, and nothing is sent away.
  const asked = open.filter((block) => !(block.id in away) && mustsDone(block));
  const staying = open.filter((block) => !(block.id in away) && !asked.includes(block));
  const leaving = open.filter((block) => block.id in away);
  const after = structuredClone(data);
  startRough(after, day, minute, away);

  const need = mustMinutes(staying);
  const room = data.settings.eveningTime - minute;
  const send = (id: string, to: Day | null) => setChosen({ ...chosen, [id]: to });
  const keep = (id: string) => setChosen(Object.fromEntries(Object.entries(chosen).filter(([key]) => key !== id)));

  // 3 to Thrive first, then the order of the day
  const { thrive } = weekPlan(data, day);
  const first = (block: Block) => (thrive.includes(block.id) ? thrive.indexOf(block.id) : thrive.length);
  const musts = open.filter((block) => openMusts(block).length).sort((a, b) => first(a) - first(b));
  const keepOnly = (ids: string[]) => setChosen({ ...Object.fromEntries(Object.entries(chosen).filter(([id]) => !musts.some((block) => block.id === id))), ...Object.fromEntries(musts.filter((block) => !ids.includes(block.id)).map((block) => [block.id, null])) });

  // There isn't room for all of them. Choosing what fits is the first thing to do, and keeping them all is still fine.
  const tight = musts.length > 1 && room > 0 && need > room;

  const confirm = () => {
    update((draft) => startRough(draft, day, minute, away), staying.length ? "Only your musts today" : "Today is clear");
    onClose();
  };

  return (
    <Dialog
      open
      size="lg"
      width={620}
      title="Make today smaller"
      onOpenChange={(next) => !next && onClose()}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Not now
          </Button>
          <Button variant={tight ? "secondary" : "primary"} onClick={confirm}>{staying.length ? "Keep the musts" : "Clear today"}</Button>
        </>
      }
    >
      <div className="flex flex-col gap-7 pb-2 text-body">
        <div>
          <p data-autofocus tabIndex={-1} className="text-heading font-medium tracking-tight text-pretty text-ink outline-none">
            {staying.length ? `Your musts take ${duration(need)}.` : asked.length ? "Your musts are done." : "Nothing has to happen today."}
            {leaving.length > 0 && <span className="text-muted">{leaving.length === 1 ? " One Result gets another day." : ` ${leaving.length} Results get another day.`}</span>}
          </p>
          <p className="mt-1 text-label text-pretty text-muted">
            {need > room && room > 0 ? `There's ${duration(room)} left before the evening, so something here could move.` : "The rest can wait. Your Results stay the same."} <Tip id="roughDay" />
          </p>
        </div>
        <WhatFits blocks={musts} room={room} onKeep={keepOnly} />

        {asked.length > 0 && (
          <section>
            <h3 className="text-label text-muted">{asked.length === 1 ? "Its musts are done. Did you get it?" : "Their musts are done. Did you get them?"}</h3>
            <ul>
              {asked.map((block) => (
                <li key={block.id} className={`${colorOf(data, block.categoryId)} border-b border-line py-4 last:border-0`}>
                  <p dir="auto" className="font-medium text-pretty wrap-anywhere text-ink">{nameOfBlock(block)}</p>
                  <p dir="auto" className="text-label text-pretty wrap-anywhere text-muted">{block.purpose}</p>
                  <GotIt name={nameOfBlock(block)} where="Not yet" items={[{ label: "Leave it where it is", checked: true }, ...dayItems(day, (to) => send(block.id, to)).map((item, i) => ({ ...item, divider: i === 0 || item.divider }))]} onGot={() => gotIt(block.id)} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {staying.length > 0 && (
          <section>
            <h3 className="text-label text-muted">Stays today</h3>
            <ul>
              {staying.map((block) => (
                <Line key={block.id} block={block} day={day} text={changeOf(data, after, block, day)} menu={dayItems(day, (to) => send(block.id, to))}>
                  <ul className="mt-1.5 flex flex-col gap-1">
                    {openMusts(block).map((action) => (
                      <li key={action.id} className="flex gap-2 text-label wrap-anywhere">
                        <span className="mt-0.5 text-must">
                          <Star filled size={14} />
                        </span>
                        <span>
                          {action.text} <span className="text-muted">{duration(action.minutes)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </Line>
              ))}
            </ul>
          </section>
        )}

        {leaving.length > 0 && (
          <section>
            <h3 className="text-label text-muted">Gets another day</h3>
            <ul>
              {leaving.map((block) => (
                <Line
                  key={block.id}
                  block={block}
                  day={day}
                  text={away[block.id] ? `Moves to ${inSentence(away[block.id]!)}` : "Waits for a new day"}
                  menu={[...(mustsOf(block).length ? [{ label: "Keep it today", onSelect: () => keep(block.id) }] : []), ...dayItems(day, (to) => send(block.id, to), away[block.id])]}
                >
                  {!mustsOf(block).length && openActions(block).length > 0 && <StarOne block={block} onStar={() => keep(block.id)} />}
                </Line>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Dialog>
  );
}

function Line({ block, text, menu, children }: { block: Block; day: Day; text: string; menu: React.ComponentProps<typeof DropdownMenu>["items"]; children?: React.ReactNode }) {
  const data = useData();
  const name = nameOfBlock(block);
  return (
    <li className={`${colorOf(data, block.categoryId)} border-b border-line py-4 last:border-0`}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 md:flex-nowrap">
        <div className="min-w-0 flex-1 basis-full md:basis-0">
          <p dir="auto" className="text-body font-medium text-pretty wrap-anywhere text-ink">{name}</p>
          <p dir="auto" className="text-label text-pretty wrap-anywhere text-muted">{block.purpose}</p>
        </div>
        <DropdownMenu
          align="end"
          title="Move it to"
          items={menu}
          trigger={({ triggerProps }) => (
            <MenuWord {...triggerProps} aria-label={`${text}: ${name}. Change`} className="text-ink hover:bg-subtle md:-mt-1.5">
              {text}
            </MenuWord>
          )}
        />
      </div>
      {children}
    </li>
  );
}

/** A Result without musts asks for one. Starring it keeps the Result today. */
function StarOne({ block, onStar }: { block: Block; onStar: () => void }) {
  return (
    <div className="mt-2">
      <p className="text-label text-muted">Or keep it, and star the one thing that has to happen:</p>
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {openActions(block).map((action) => (
          <li key={action.id} className="max-w-full">
            <Pill
              onClick={() => {
                update((draft) => {
                  const found = draft.blocks.find((one) => one.id === block.id)?.actions.find((one) => one.id === action.id);
                  if (found) found.must = true;
                });
                onStar();
              }}
            >
              <Star filled={false} size={14} />
              <span dir="auto" className="min-w-0 wrap-anywhere">{action.text}</span>
            </Pill>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What happens to a Result's time, compared with now */
function changeOf(before: Data, after: Data, block: Block, day: Day) {
  const [was, will] = [before, after].map((data) => blockTimeOn(data, block.id, day).at(-1));
  if (!will) return "Stays today";
  if (will.start === null) return "When there's room";
  return was?.start === will.start ? `Stays at ${clock(will.start)}` : `Moves to ${clock(will.start)}`;
}
