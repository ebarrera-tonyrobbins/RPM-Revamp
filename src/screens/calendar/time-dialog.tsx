"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { CategoryLabel, CategoryPicker } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { MIDNIGHT } from "@/components/shared/time-grid/layout";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog } from "@/components/ui/dialog";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { TimePicker } from "@/components/ui/time-picker";
import { dropSlot, freeTime, makeResult, moveSlot } from "@/lib/data/actions";
import { newId } from "@/lib/data/make";
import { blockMinutesOn, blocksInWeek, blocksOn, colorOf, findBlock, nameOfBlock, openBlocks, slotsOn } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Data, Slot } from "@/lib/data/types";
import { clock, duration, fromDay, toDay } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import { nextFree, onDay, whenWords } from "@/screens/result/block-time";
import { useKeyboardRoom } from "@/components/shared/use-keyboard-room";
import { useDraft } from "@/components/shared/use-draft";

export type TimeDialogProps = { day: string; start: number | null; slot?: Slot; onClose: () => void };

const LENGTHS = [15, 30, 45, 60, 90, 120, 150, 180, 240, 300, 360];
type Fresh = Pick<Block, "result" | "purpose" | "categoryId">;
const NOTHING: Fresh = { result: "", purpose: "", categoryId: "" };
const read = (kept: string): Fresh | null => {
  try {
    return kept ? { ...NOTHING, ...JSON.parse(kept) } : null;
  } catch {
    return null;
  }
};
const hhmm = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
const minutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));

/**
 * Time on the calendar: for a Result (Block Time), or an appointment.
 * A slot that's already saved changes right away. One that isn't saved yet is added with the main button.
 */
export function TimeDialog({ day, start, slot: given, onClose }: TimeDialogProps) {
  const data = useData();
  const room = useKeyboardRoom();
  const done = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<Slot>(() => given ?? { id: newId(), kind: "block", blockId: null, title: "", day, start, length: Math.min(60, MIDNIGHT - (start ?? 0)) });
  // A new Result being written here waits for the next time, also after Escape
  const [kept, keep] = useDraft("time-result");
  const written = useMemo(() => read(kept), [kept]);
  const [writing, setWriting] = useState(Boolean(written) && !given?.blockId);
  const fresh = writing ? (written ?? NOTHING) : null;
  const setFresh = (next: Fresh | null) => {
    setWriting(Boolean(next));
    if (next && next !== NOTHING) keep(next.result || next.purpose || next.categoryId ? JSON.stringify(next) : "");
  };
  const there = data.slots.find((one) => one.id === draft.id);
  // Time that waits for a day, opened with a suggestion. Nothing moves until the person says so.
  const [suggested] = useState(there?.day === null && Boolean(given?.day));
  const saved = suggested ? undefined : there;
  // Opened for something that's gone by now, for example after Undo
  const [wasSaved] = useState(Boolean(saved));
  const slot = saved ?? draft;
  const block = findBlock(data, slot.blockId);
  const mine = slot.kind === "block";

  const change = (next: Partial<Slot>) => {
    const all = { ...slot, ...next };
    // Time ends when the day does
    if (all.start !== null) all.length = Math.min(all.length, MIDNIGHT - all.start);
    if (!saved) return setDraft(all);
    update(
      (state) => {
        moveSlot(state, all.id, { day: all.day, start: all.start, length: all.length });
        Object.assign(state.slots.find((one) => one.id === all.id) ?? {}, { title: all.title, blockId: all.blockId });
      },
      { merge: `slot-${all.id}` },
    );
  };
  const add = () => {
    update(
      (state) => {
        if (suggested) return moveSlot(state, slot.id, { day: slot.day, start: slot.start, length: slot.length });
        const blockId = mine && fresh ? makeResult(state, [], { ...fresh, result: fresh.result.trim() }) : slot.blockId;
        // Hours first, the clock later: time that was waiting for an hour that day gets this one, instead of a second one
        const waiting = mine && slot.start !== null && state.slots.find((one) => one.kind === "block" && one.blockId === blockId && one.day === slot.day && one.start === null);
        if (waiting) moveSlot(state, waiting.id, { start: slot.start, length: slot.length });
        else state.slots.push({ ...slot, blockId, title: mine ? "" : slot.title.trim() });
      },
      `${mine ? "Block Time" : slot.title.trim()} set for ${whenWords(slot.day!, slot.start)}`,
    );
    if (mine && fresh) keep("");
    onClose();
  };
  const ready = slot.day !== null && (mine ? Boolean(fresh ? fresh.result.trim() : block) : Boolean(slot.title.trim()) && slot.start !== null);

  const gone = wasSaved && !saved;
  useEffect(() => {
    if (gone) onClose();
  }, [gone, onClose]);
  if (gone) return null;
  const title = !saved ? (given?.blockId ? "Give it time" : "What's this time for?") : slot.day === null ? "Waiting for a day" : mine ? "Block Time" : "Appointment";
  return (
    <Dialog
      open
      title={
        <span className="flex min-h-7 items-center gap-1">
          {title} <Tip id={mine ? "blockTime" : "appointments"} />
        </span>
      }
      width={520}
      style={room}
      // Saved time opens to be looked at, so a phone's keyboard stays down
      initialFocus={saved ? done : undefined}
      onOpenChange={(open) => !open && onClose()}
      footer={
        saved ? (
          <Button ref={done} onClick={onClose}>
            Done
          </Button>
        ) : (
          <Button disabled={!ready} onClick={add}>
            {slot.day === null ? "Choose a day" : `Set for ${whenWords(slot.day, slot.start)}`}
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-6">
        {!saved && !given?.blockId && (
          <SegmentedControl
            fullWidth
            aria-label="What kind of time"
            options={[
              { value: "block", label: "For a Result" },
              { value: "appointment", label: "Appointment" },
            ]}
            value={slot.kind}
            onChange={(kind) => setDraft({ ...draft, kind, blockId: null })}
          />
        )}

        {!mine ? (
          <div className="text-heading font-medium tracking-tight">
            <InlineText label="What is it?" placeholder="What is it?" value={slot.title} onChange={(title) => change({ title })} />
          </div>
        ) : block && (saved || given?.blockId) ? (
          <TheResult block={block} onClose={onClose} link={Boolean(saved)} />
        ) : (
          <ChooseResult slot={slot} fresh={fresh} onFresh={setFresh} onChoose={(blockId) => change({ blockId })} />
        )}

        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-[1.4fr_1fr] gap-x-2 max-[360px]:grid-cols-[1.75fr_1fr] gap-y-3 md:grid-cols-[1.35fr_1.15fr_1fr]">
            <DatePicker className="max-md:col-span-2" label="Day" placeholder="Choose a day" value={slot.day ? fromDay(slot.day) : null} onChange={(date) => change({ day: toDay(date) })} />
            <div className="relative">
              <TimePicker
                label="Time"
                placeholder={mine ? "No hour" : "Choose"}
                disabled={slot.day === null}
                value={slot.start === null ? null : hhmm(slot.start)}
                onChange={(value) => (value || mine) && change({ start: value ? minutes(value) : null })}
              />
              {mine && slot.start !== null && (
                <button
                  type="button"
                  aria-label="Clear the hour, and choose it later"
                  className="absolute top-0 right-0.5 cursor-pointer text-caption leading-5 text-muted underline underline-offset-2 after:absolute after:-inset-x-2 after:-inset-y-3 hover:text-ink"
                  onClick={() => change({ start: null })}
                >
                  Clear
                </button>
              )}
            </div>
            <Select
              label="Length"
              value={String(slot.length)}
              options={[...new Set([...LENGTHS, slot.length])]
                .filter((length) => slot.start === null || slot.start + length <= MIDNIGHT)
                .sort((a, b) => a - b)
                .map((length) => ({ value: String(length), label: duration(length) }))}
              onChange={(value) => change({ length: Number(value) })}
            />
          </div>
          <Facts data={data} slot={slot} onUse={change} />
        </div>

        {!mine && (
          <Select
            label="It helps with"
            optional
            placeholder="No Result"
            value={slot.blockId ?? ""}
            options={[{ value: "", label: "No Result" }, ...byRelevance(data, slot).map((one) => ({ value: one.id, label: nameOfBlock(one), description: one.purpose || undefined }))]}
            onChange={(value) => change({ blockId: value || null })}
          />
        )}

        {saved && (
          <div className={`flex flex-wrap ${mine && slot.day !== null ? "" : "-mx-3"}`}>
            {mine && slot.day !== null && (
              <Button
                variant="secondary"
                className="mr-1!"
                onClick={() => {
                  update((state) => moveSlot(state, slot.id, { day: null }), "It's waiting for a day");
                  onClose();
                }}
              >
                Choose a day later
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={() => {
                update((state) => dropSlot(state, slot.id), mine ? "Let go. The Result is still there." : "Appointment removed");
                onClose();
              }}
            >
              {mine ? "Let it go" : "Remove"}
            </Button>
          </div>
        )}
      </div>
    </Dialog>
  );
}

/** Open Results, the ones that fit this time best first: the day's, the week's, then the rest */
function byRelevance(data: Data, slot: Slot): Block[] {
  const open = new Set(openBlocks(data));
  const chosen = findBlock(data, slot.blockId);
  const day = slot.day;
  return [...new Set([...(day ? [...blocksInWeek(data, day), ...blocksOn(data, day)] : []), ...open])].filter((block) => open.has(block) || block === chosen);
}

const Why = ({ block }: { block: Block }) => <span dir="auto" className="mt-0.5 line-clamp-2 text-label text-pretty wrap-anywhere text-muted">{block.purpose || "No why yet"}</span>;

/** The Result this time belongs to, with its why. Saved time can open it. */
function TheResult({ block, link, onClose }: { block: Block; link: boolean; onClose: () => void }) {
  const ui = useUi();
  const words = (
    <>
      <span dir="auto" className="line-clamp-3 text-heading font-medium tracking-tight text-pretty wrap-anywhere">{nameOfBlock(block)}</span>
      <Why block={block} />
      <CategoryLabel id={block.categoryId} className="mt-2 text-caption" />
    </>
  );
  if (!link) return <div>{words}</div>;
  return (
    <button
      type="button"
      className="press -m-2 flex cursor-pointer items-center gap-3 rounded-control p-2 text-left hover:bg-subtle"
      onClick={() => {
        onClose();
        ui.openResult(block.id);
      }}
    >
      <span className="min-w-0 flex-1">{words}</span>
      <Icon name="right" className="text-muted" />
    </button>
  );
}

const FIRST = 3;
function ChooseResult({
  slot,
  fresh,
  onFresh,
  onChoose,
}: {
  slot: Slot;
  fresh: Fresh | null;
  onFresh: (fresh: Fresh | null) => void;
  onChoose: (id: string | null) => void;
}) {
  const data = useData();
  const [all, setAll] = useState(false);
  const blocks = byRelevance(data, slot);
  if (fresh || !blocks.length) {
    const now = fresh ?? NOTHING;
    return (
      <div className={`${colorOf(data, now.categoryId)} flex flex-col gap-1`}>
        <div className="text-heading font-medium tracking-tight">
          <InlineText autoFocus label="Result: what do I really want?" placeholder="What do I really want?" value={now.result} onChange={(result) => onFresh({ ...now, result })} />
        </div>
        <InlineText label="Purpose: why is it a must?" placeholder="Why is it a must?" value={now.purpose} onChange={(purpose) => onFresh({ ...now, purpose })} className="text-body" />
        <div className="mt-1 flex items-center justify-between gap-3">
          <CategoryPicker value={now.categoryId} onChange={(categoryId) => onFresh({ ...now, categoryId })} />
          {blocks.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => onFresh(null)}>
              Pick one I have
            </Button>
          )}
        </div>
      </div>
    );
  }
  const shown = all ? blocks : blocks.slice(0, FIRST);
  return (
    <fieldset>
      <legend className="sr-only">Which Result is it for?</legend>
      {shown.map((block) => (
        <label key={block.id} className={`${colorOf(data, block.categoryId)} relative flex cursor-pointer items-start gap-3 border-b border-line py-3`}>
          <input type="radio" name="result" className="peer sr-only" checked={slot.blockId === block.id} onChange={() => onChoose(block.id)} />
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-line-strong text-transparent peer-checked:border-life peer-checked:bg-life peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--aui-focus)"
          >
            <Icon name="check" size={12} />
          </span>
          <span className="min-w-0 flex-1">
            <span dir="auto" className="line-clamp-2 text-body font-medium text-pretty wrap-anywhere">{nameOfBlock(block)}</span>
            <Why block={block} />
          </span>
        </label>
      ))}
      <div className="-mx-3 mt-1 flex flex-wrap">
        <Button variant="ghost" icon={<Icon name="plus" size={14} />} onClick={() => onFresh(NOTHING)}>
          A new Result
        </Button>
        {!all && blocks.length > FIRST && (
          <Button variant="ghost" onClick={() => setAll(true)}>
            Show all {String(blocks.length)}
          </Button>
        )}
      </div>
    </fieldset>
  );
}

/** What's good to know about this time. It informs, and never stops anyone. */
function Facts({ data, slot, onUse }: { data: Data; slot: Slot; onUse: (change: Partial<Slot>) => void }) {
  const now = useToday();
  const facts: ReactNode[] = [];
  const suggest = (day: string, start: number) => (
    <span key="free">
      {whenWords(day, start)[0].toUpperCase() + whenWords(day, start).slice(1)} is free.{" "}
      <button type="button" className="min-h-9 cursor-pointer font-medium text-ink underline underline-offset-4" onClick={() => onUse({ day, start })}>
        Use it
      </button>
    </span>
  );
  if (slot.day === null) {
    const free = nextFree(data, now, slot.length);
    if (free) facts.push(suggest(free.day, free.start));
  } else {
    const { day, start, length } = slot;
    if (start === null) {
      const free = freeTime(data, day, length);
      if (free !== null) facts.push(suggest(day, free));
    } else {
      const over = slotsOn(data, day).filter((one) => one.id !== slot.id && one.start !== null && one.start < start + length && one.start + one.length > start);
      if (over.length) {
        const names = over.map((one) => `${one.kind === "block" ? nameOfBlock(findBlock(data, one.blockId)) : one.title || "an appointment"} (${clock(one.start!)}, ${duration(one.length)})`);
        facts.push(
          <span key="over" className="line-clamp-3">
            At the same time: {names.join(", ")}.
          </span>,
        );
      }
    }
    if (slot.kind === "block") {
      const before = data.slots.find((one) => one.id === slot.id);
      const total = blockMinutesOn(data, day) - (before?.day === day ? before.length : 0) + length;
      if (total > CHOICES.fullDayMinutes)
        facts.push(
          <span key="full">
            That makes {duration(total)} of Block Time {onDay(day)}.
          </span>,
        );
    }
  }
  return (
    <div role="status" className="flex flex-col gap-1 text-label text-muted empty:hidden">
      {facts}
    </div>
  );
}
