"use client";

import { Icon } from "@/components/shared/icon";
import { SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { freeTime, giveTime } from "@/lib/data/actions";
import { newId } from "@/lib/data/make";
import { mustsOf, slotsOf } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Data, Day, Slot } from "@/lib/data/types";
import { addDays, clock, daysBetween, duration, fullName, inSentence, today } from "@/lib/dates";
import { once } from "@/components/shared/once";

/** "today", or "on Tuesday" */
export const onDay = (day: Day) => `${Math.abs(daysBetween(today(), day)) <= 1 ? "" : "on "}${inSentence(day)}`;
/** "tomorrow at 10 AM", or only the day while there's no hour */
export const whenWords = (day: Day, start: number | null) => `${inSentence(day)}${start === null ? "" : ` at ${clock(start)}`}`;

/** The first free time in the next two weeks. Days to skip already have time for the same Result. */
export function nextFree(data: Data, from: Day, length: number, skip: (Day | null)[] = []): { day: Day; start: number } | null {
  for (let i = 0; i < 14; i++) {
    const day = addDays(from, i);
    const start = skip.includes(day) ? null : freeTime(data, day, length);
    if (start !== null) return { day, start };
  }
  return null;
}

/** As long as the musts take, in half hours, from half an hour to two hours. An hour when nobody knows yet. */
export const goodLength = (block: Block) => {
  const musts = mustsOf(block).reduce((sum, action) => sum + action.minutes, 0);
  return musts ? Math.min(Math.max(Math.ceil(musts / 30) * 30, 30), 120) : 60;
};

/** The time set aside for this Result. Each one can be changed or moved. */
export function BlockTime({ block }: { block: Block }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const mine = slotsOf(data, block.id).filter((slot) => slot.day === null || slot.day >= now);
  if (block.achievedOn && !mine.length) return null;

  const length = goodLength(block);
  const free = nextFree(
    data,
    now,
    length,
    mine.map((slot) => slot.day),
  );
  /** Not saved yet. The time dialog sees that and offers to add it. */
  const another = (): Slot => ({ id: newId(), kind: "block", blockId: block.id, title: "", day: free?.day ?? now, start: free?.start ?? null, length });

  return (
    <section>
      <SectionTitle>
        Block Time <Tip id="blockTime" />
      </SectionTitle>
      {mine.length > 0 && (
        <ul className="mt-1">
          {mine.map((slot) => (
            <li key={slot.id} className="border-b border-line">
              <button
                type="button"
                aria-label={
                  slot.day
                    ? `${fullName(slot.day)}, ${slot.start === null ? "no hour yet" : clock(slot.start)}, ${duration(slot.length)}. Change`
                    : `Waiting for a new day, ${duration(slot.length)}. Choose one`
                }
                onClick={() => ui.openTime({ day: slot.day ?? now, start: slot.start, slot })}
                className="press -mx-2 flex min-h-12 w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-control px-2 text-left text-body hover:bg-subtle"
              >
                <span className={`min-w-0 flex-1 ${slot.day ? "" : "text-life-ink"}`}>{slot.day ? fullName(slot.day) : "Waiting for a new day"}</span>
                <span className="shrink-0 text-label text-muted tabular-nums">{slot.day && (slot.start === null ? "No hour yet" : clock(slot.start))}</span>
                <span className="w-16 shrink-0 text-right text-label text-muted tabular-nums">{duration(slot.length)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!block.achievedOn && !block.resting && (
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
          {free && (
            <Button
              variant="secondary"
              icon={<Icon name="plus" size={14} />}
              onClick={once(() => update((draft) => void giveTime(draft, block.id, free.day, length, free.start), `Time set for ${whenWords(free.day, free.start)}`))}
            >
              {`${fullName(free.day).split(",")[0]} at ${clock(free.start)}, ${duration(length)}`}
            </Button>
          )}
          <Button variant="ghost" onClick={() => ui.openTime({ day: free?.day ?? now, start: free?.start ?? null, slot: another() })}>
            {free ? "Another time" : "Choose a time"}
          </Button>
        </div>
      )}
    </section>
  );
}
