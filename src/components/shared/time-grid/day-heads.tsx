"use client";

import { blockMinutesOn, colorOf, findBlock } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Day, Slot } from "@/lib/data/types";
import { duration, format, fullName } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import type { Moves } from "./use-moves";
import { nameOfSlot } from "./words";

/** A day's Block Time in words. A very full day says so, and that's all it does. */
export function DayTotal({ day, className = "" }: { day: Day; className?: string }) {
  const minutes = blockMinutesOn(useData(), day);
  const full = minutes > CHOICES.fullDayMinutes;
  return (
    <span className={`tabular-nums ${full ? "text-ink" : "text-muted"} ${className}`}>
      {minutes > 0 && duration(minutes)}
      {full && ", a full day"}
    </span>
  );
}

/** The name and date of each day, and under them the shelf for Block Time that has a day but no hour yet */
export function DayHeads({ days, now, gutter, moves, onDay, onSlot, onLeave }: { days: Day[]; now: Day; gutter: number; moves: Moves; onDay?: (day: Day) => void; onSlot: (slot: Slot) => void; onLeave?: (day: Day) => void }) {
  const data = useData();
  const many = days.length > 1;
  const { live } = moves;
  const most = many ? 3 : 30;
  // One day only has a shelf when something is on it, or could be. Then it covers the first hours, so nothing moves.
  const over = !many && !data.slots.some((slot) => slot.day === days[0] && slot.start === null);
  if (over && !(live?.mode === "move")) return null;
  const columns = { gridTemplateColumns: `${gutter}px repeat(${days.length}, minmax(0, 1fr))` };
  return (
    <div className={over ? "relative" : "shrink-0 border-b border-line"}>
      {many && (
        <div className="grid" style={columns}>
          <span />
          {days.map((day) => {
            // Two or three days have room to say it in one line
            const face = days.length < 4 ? (
              <span className="flex items-baseline justify-between gap-2 py-0.5 text-label">
                <span className="truncate font-medium">{format(day, { weekday: "long", day: "numeric" }).replace(/^(\d+) (.+)$/, "$2 $1")}</span>
                <DayTotal day={day} className="shrink-0 text-caption" />
              </span>
            ) : (
              <>
                <span className="flex items-center gap-1.5">
                  <span className="text-label text-muted">{format(day, { weekday: "short" })}</span>
                  <span className={`flex h-7 min-w-7 items-center justify-center rounded-full text-title font-medium tabular-nums ${day === now ? "bg-ink text-surface" : "-ml-0.5"}`}>{format(day, { day: "numeric" })}</span>
                </span>
                <DayTotal day={day} className="block min-h-4.5 truncate text-caption" />
              </>
            );
            return (
              <div key={day} className="min-w-0 border-l border-line p-0.5">
                {onDay ? (
                  <button type="button" onClick={() => onDay(day)} aria-label={`Open ${fullName(day)}`} className="press block w-full cursor-pointer rounded-small px-1.5 pt-0.5 pb-1 text-left hover:bg-subtle">
                    {face}
                  </button>
                ) : (
                  <div className="px-1.5 pt-0.5 pb-1">{face}</div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <div className={`grid ${over ? "absolute inset-x-0 top-0 z-30 border-b border-line bg-page shadow-card" : ""}`} style={columns}>
        <span className="py-1.5 pr-2 text-right text-[11px] leading-[13px] text-balance text-muted">No hour yet</span>
        {days.map((day) => {
          const loose = data.slots.filter((slot) => slot.day === day && slot.start === null);
          const coming = live?.over === "place" && live.to.day === day && live.to.start === null && !loose.some((slot) => slot.id === live.slot.id) ? live.slot : null;
          return (
            <div key={day} data-drop={`shelf:${day}`} className={`flex min-h-9 min-w-0 gap-1 p-1 data-[over=true]:bg-subtle data-[over=true]:outline-none! ${many ? "flex-col border-l border-line" : "max-h-28 flex-wrap overflow-y-auto"}`}>
              {loose.slice(0, loose.length > most ? most - 1 : most).map((slot) => (
                <LooseSlot key={slot.id} slot={slot} days={days} moves={moves} onOpen={() => onSlot(slot)} onLeave={onLeave} />
              ))}
              {loose.length > most && (
                <button type="button" onClick={() => onDay?.(day)} className="press cursor-pointer rounded-small px-2 py-1 text-left text-caption text-muted hover:bg-subtle hover:text-ink">
                  {loose.length - most + 1} more
                </button>
              )}
              {coming && <span className={`${colorOf(data, findBlock(data, coming.blockId)?.categoryId)} ${CHIP} opacity-60`} dir="auto">{nameOfSlot(data, coming)}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const CHIP = "block max-w-full min-w-0 truncate rounded-small border border-dashed border-life-ink/45 px-2 py-1 text-left text-caption font-medium text-life-ink max-md:py-2";

function LooseSlot({ slot, days, moves, onOpen, onLeave }: { slot: Slot; days: Day[]; moves: Moves; onOpen: () => void; onLeave?: (day: Day) => void }) {
  const data = useData();
  const name = nameOfSlot(data, slot);
  return (
    <button
      type="button"
      data-slot={slot.id}
      {...moves.grab(`move|${slot.id}`)}
      onClick={onOpen}
      onKeyDown={(e) => moves.nudge(e, slot, days, onLeave)}
      aria-label={`${name}, ${fullName(slot.day!)}, no hour yet, ${duration(slot.length)}`}
      className={`${colorOf(data, findBlock(data, slot.blockId)?.categoryId)} ${CHIP} press cursor-grab hover:bg-life-soft ${moves.live?.slot.id === slot.id ? "opacity-35" : ""}`}
    >
      {name} <span className="font-normal tabular-nums">{duration(slot.length)}</span>
    </button>
  );
}
