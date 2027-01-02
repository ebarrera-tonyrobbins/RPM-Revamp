"use client";

import { useState, type KeyboardEvent } from "react";
import { Icon, Star } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import type { Drag } from "@/components/shared/use-drag";
import { useToday } from "@/components/shared/use-now";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { dayIn } from "@/lib/data/actions";
import { blocksInWeek, blocksOn, colorOf, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block } from "@/lib/data/types";
import { addDays, mondayOf } from "@/lib/dates";
import { joinWeek } from "@/screens/week/gather/changes";
import { leaveProject } from "../data/changes";
import { handoffOf, heldBy, nextAction, timeOf } from "../data/read";
import { slotFor } from "../next";
import { capital, when, whoHas } from "../words";

const LINK = "press -mx-1.5 inline-flex min-h-11 max-w-full cursor-pointer items-center rounded-small px-1.5 text-left md:min-h-8 hover:bg-subtle";

/** One of the Results a project needs. Press the star if it can't do without it, the time to change it, the words to open it. */
export function KeyResult({ block, fresh, starring, first, last, grip, drag, onKey, onMove }: { block: Block; /** It wasn't here when the page opened */ fresh: boolean; /** The stars are what's asked for right now */ starring: boolean; first: boolean; last: boolean; grip: object; /** Set while this one is being dragged */ drag: Drag | null; onKey: (e: KeyboardEvent) => void; onMove: (by: number) => void }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  // While the why is being written it stays a field, also after the first letter
  const [asking, setAsking] = useState(!block.purpose.trim());
  const name = nameOfBlock(block);
  const slot = timeOf(data, block.id, now);
  const handoff = handoffOf(data, block.id);
  const held = heldBy(data, block);
  const action = nextAction(block);
  const edit = (change: Partial<Block>, merge?: string) => update((draft) => void draft.blocks.forEach((one) => one.id === block.id && Object.assign(one, change)), { merge });
  const openTime = () => {
    const mine = slot ?? slotFor(data, block, now);
    ui.openTime({ day: mine.day ?? now, start: mine.start, slot: mine });
  };
  const inWeek = blocksInWeek(data, now).some((one) => one.id === block.id);
  const nextWeek = addDays(mondayOf(now), 7);
  const inNext = blocksInWeek(data, nextWeek).some((one) => one.id === block.id);
  const inDay = blocksOn(data, now).some((one) => one.id === block.id);

  return (
    <li
      {...grip}
      data-drop={block.id}
      data-glide={drag ? undefined : block.id}
      className={`${colorOf(data, block.categoryId)} relative border-b border-line select-none data-over:rounded-control md:cursor-grab ${drag ? "lifted rounded-control border-transparent bg-surface" : ""}`}
      style={drag ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : undefined}
    >
      <div className={`relative flex items-start gap-1 py-3.5 max-md:flex-wrap md:gap-3 ${fresh ? "landed" : ""}`}>
        <span className="-ml-2 pt-0.5">
          <IconButton
            size="sm"
            data-star=""
            label={block.must ? `A must: ${name}. Make it optional` : `Make ${name} a must`}
            title={block.must ? "It can't do without this" : "It can't do without this? Star it"}
            aria-pressed={block.must}
            className={starring && !block.must ? "bg-subtle!" : "bg-transparent!"}
            icon={
              <span className={block.must ? "text-must" : "text-muted"}>
                <Star filled={block.must} />
              </span>
            }
            onClick={() => edit({ must: !block.must })}
          />
        </span>
        <div className="min-w-0 flex-1 pl-1 max-md:pr-9 md:pl-0">
          <button
            id={`key-${block.id}`}
            type="button"
            aria-describedby="key-keys"
            onKeyDown={onKey}
            onClick={() => ui.openResult(block.id)}
            className="press -mx-2 block w-[calc(100%+1rem)] cursor-[inherit] rounded-control px-2 py-1 text-left hover:bg-subtle"
          >
            <span dir="auto" className="line-clamp-4 text-title font-medium tracking-tight text-pretty wrap-anywhere">{name}</span>
            {!asking && <span dir="auto" className="mt-0.5 line-clamp-3 text-label text-pretty wrap-anywhere text-muted">{block.purpose}</span>}
          </button>
          {asking && (
            // Selecting words in here isn't dragging the row
            <div className="max-w-md cursor-auto py-0.5" onPointerDown={(e) => e.stopPropagation()} onBlur={() => block.purpose.trim() && setAsking(false)}>
              <InlineText label={`Why is ${name} a must?`} placeholder="Why is it a must?" value={block.purpose} onChange={(purpose) => edit({ purpose }, `why-${block.id}`)} className="text-label" />
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 text-label wrap-anywhere text-muted max-md:w-full max-md:pl-8 md:w-60 md:shrink-0 md:flex-col md:items-start md:pt-0.5">
          {held.length > 0 && (
            <button type="button" onClick={() => ui.openHandoff({ blockId: block.id, actionId: held[0].actionId, handoffId: held[0].id })} className={`${LINK} text-ink`}>
              With {whoHas(data, held)}
            </button>
          )}
          {(slot || !held.length) && (
            <button type="button" aria-label={slot?.day ? `${capital(when(slot))} for ${name}. Change` : `${slot ? "Needs a new day" : "No time yet"}: ${name}. Give it ${slot ? "one" : "time"}`} onClick={openTime} className={`${LINK} ${slot?.day ? "text-ink" : block.must ? "font-medium text-life-ink" : ""}`}>
              {slot?.day ? capital(when(slot)) : slot ? "Needs a new day" : "No time yet"}
            </button>
          )}
          {action && <span className="max-w-full min-w-0 truncate">Next: <bdi>{action.text}</bdi></span>}
        </div>
        <div className="max-md:absolute max-md:top-3.5 max-md:right-0">
          <DropdownMenu
            align="end"
            aria-label={`More for ${name}`}
            items={[
              { label: inDay ? "In today's plan" : "Put into today", disabled: inDay, onSelect: () => update((draft) => void (dayIn(draft, now).blockIds.push(block.id), joinWeek(draft, now, block.id)), "Part of today now") },
              { label: inWeek ? "In this week" : "Put into this week", disabled: inWeek, onSelect: () => update((draft) => joinWeek(draft, now, block.id), "Part of this week now") },
              { label: inNext ? "In next week" : "Put into next week", disabled: inNext, onSelect: () => update((draft) => joinWeek(draft, nextWeek, block.id), "Part of next week now") },
              { label: handoff ? "See the hand-off" : "Hand it to someone", description: "With its why, and a check-in", divider: true, onSelect: () => ui.openHandoff({ blockId: block.id, actionId: null, handoffId: handoff?.id }) },
              { label: "Move up", divider: true, disabled: first, onSelect: () => onMove(-1) },
              { label: "Move down", disabled: last, onSelect: () => onMove(1) },
              { label: "Take out of the project", description: "It stays a Result", divider: true, onSelect: () => update((draft) => leaveProject(draft, block.id), "Out of the project. It's still a Result.") },
            ]}
            trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${name}`} title="More" icon={<Icon name="more" />} />}
          />
        </div>
      </div>
    </li>
  );
}
