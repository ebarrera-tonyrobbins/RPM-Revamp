"use client";

import { useState } from "react";
import { CategoryLabel, CategoryPicker } from "@/components/shared/category";
import { Icon, Star } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { LENGTHS } from "@/components/shared/action-list";
import { Tip } from "@/components/shared/tip";
import { moveSlot } from "@/lib/data/actions";
import { newAction, newId } from "@/lib/data/make";
import { categoriesOf, colorOf, handedOver, mustsOf, nameOfBlock, withWhom } from "@/lib/data/select";
import { say, update, useData } from "@/lib/data/store";
import type { Action, Block, Day, Slot } from "@/lib/data/types";
import { clock, duration, inSentence } from "@/lib/dates";
import { dayItems, MenuWord, Pill, useKept } from "./bits";
import { blockTimeOn, findHour, joinDay, leaveDay, openActions, usualLength } from "./day";

const SHOWN = 6;

/** One Result while the day is being planned: what, why, its musts and its time, all in one place */
export function PlanRow({ block, day, tip }: { block: Block; day: Day; /** Explains musts, on the first row that asks for them */ tip: boolean }) {
  const data = useData();
  const ui = useUi();
  const [all, setAll] = useState(false);
  const [adding, setAdding] = useState(false);
  const slots = blockTimeOn(data, block.id, day);
  const handoff = handedOver(data, block.id);
  const open = openActions(block);
  const shown = all || adding ? open : open.slice(0, SHOWN);
  const edit = (change: (found: Block) => void, merge?: string) =>
    update(
      (draft) => {
        const found = draft.blocks.find((one) => one.id === block.id);
        if (found) change(found);
      },
      { merge },
    );

  return (
    <li data-drop={`result:${block.id}`} data-glide={block.id} className={`${colorOf(data, block.categoryId)} border-b border-line py-5 last:border-0 data-[over=true]:rounded-control data-[over=true]:bg-life-soft data-[over=true]:shadow-[0_0_0_10px_var(--life-soft)] data-[over=true]:outline-none!`}>
      <h3>
        <button type="button" onClick={() => ui.openResult(block.id)} className="press -mx-1.5 max-w-full cursor-pointer rounded-small px-1.5 text-left text-heading font-medium tracking-tight text-pretty wrap-anywhere hover:bg-subtle">
          {nameOfBlock(block)}
        </button>
      </h3>
      {/* After what and why comes how, so Enter goes on to the actions */}
      <InlineText id={`why-${block.id}`} label={`Why it's a must: ${nameOfBlock(block)}`} placeholder="Why is it a must?" value={block.purpose} onChange={(purpose) => edit((found) => (found.purpose = purpose), `why-${block.id}`)} onDone={() => setAdding(true)} className="mt-0.5 text-body text-muted" />
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-6">
        {handoff ? (
          <span className="flex flex-wrap items-center gap-x-3 text-caption wrap-anywhere text-muted">
            <CategoryLabel id={block.categoryId} />
            {withWhom(data, handoff)}
          </span>
        ) : block.categoryId ? <CategoryLabel id={block.categoryId} /> : categoriesOf(data).length ? <CategoryPicker value="" onChange={(id) => edit((found) => (found.categoryId = id))} /> : <span />}
        <div className="flex flex-wrap items-center gap-x-4">
          {(slots.length ? slots : [null]).map((slot) => (
            <TimeOf key={slot?.id ?? "none"} slot={slot} block={block} day={day} />
          ))}
        </div>
      </div>
      <div className="mt-1.5">
        {open.length > 0 && !mustsOf(block).length && <p className="mb-2 flex items-center gap-1 text-label text-life-ink">Which of these are musts? {tip && <Tip id="musts" />}</p>}
        <ul className="flex flex-wrap gap-1.5">
          {shown.map((action) => (
            <li key={action.id} className="max-w-full">
              <MustChip action={action} onToggle={() => edit((found) => found.actions.forEach((one) => one.id === action.id && (one.must = !one.must)))} />
            </li>
          ))}
          {open.length > shown.length && (
            <li>
              <button type="button" onClick={() => setAll(true)} className="press min-h-11 cursor-pointer px-2 text-label text-muted hover:text-ink md:min-h-9">
                {open.length - shown.length} more
              </button>
            </li>
          )}
          <li className="max-w-full min-w-0">
            <AddAction id={block.id} bare={!open.length} open={adding} onOpen={setAdding} onAdd={(text) => edit((found) => void found.actions.push(newAction(text)))} />
          </li>
        </ul>
      </div>
    </li>
  );
}

function MustChip({ action, onToggle }: { action: Action; onToggle: () => void }) {
  return (
    <Pill on={action.must} aria-pressed={action.must} aria-label={`Must: ${action.text}`} onClick={onToggle}>
      <span className={action.must ? "text-must" : ""}>
        <Star filled={action.must} size={14} />
      </span>
      <span dir="auto" className="min-w-0 wrap-anywhere">{action.text || "An action"}</span>
      <span className="shrink-0 font-normal text-muted tabular-nums">{duration(action.minutes)}</span>
    </Pill>
  );
}

/** One action after another: Enter adds it, and the cursor stays. Leaving the field adds what's there. */
function AddAction({ id, bare, open, onOpen, onAdd }: { id: string; /** No actions yet, so it asks the question */ bare: boolean; open: boolean; onOpen: (open: boolean) => void; onAdd: (text: string) => void }) {
  const [text, setText] = useKept(`action-${id}`);
  const add = () => {
    if (!text.trim()) return;
    onAdd(text.trim());
    setText("");
  };
  if (!open && !text)
    return (
      <button type="button" onClick={() => onOpen(true)} className="press flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-2.5 text-label text-muted hover:text-ink md:min-h-9">
        <Icon name="plus" size={14} />
        {bare ? "What could get you there?" : "Action"}
      </button>
    );
  return (
    <span
      className="block w-72 max-w-full px-2 pt-1.5"
      onBlur={() => {
        add();
        onOpen(false);
      }}
    >
      <InlineText autoFocus={open} stay label="New action" placeholder="Something that gets you there" value={text} onChange={setText} onDone={add} className="text-label" />
    </span>
  );
}

/** When a Result has its time. One tap finds a free hour, and makes the time first if there is none. */
function TimeOf({ slot, block, day }: { slot: Slot | null; block: Block; day: Day }) {
  const ui = useUi();
  const name = nameOfBlock(block);
  const find = (after?: number) => {
    let found = false;
    update((draft) => {
      joinDay(draft, block.id, day);
      found = findHour(draft, slot?.id ?? blockTimeOn(draft, block.id, day)[0].id, day, after);
    });
    if (!found) say("There's no free time that long. Make it shorter, or choose an hour yourself.");
  };
  const start = slot?.start ?? null;
  const length = slot?.length ?? usualLength(block);
  const choose = () => ui.openTime({ day, start, slot: slot ?? { id: newId(), kind: "block", blockId: block.id, title: "", day, start, length } });
  const items = [
    { label: start === null ? "Find a free time" : "Another free time", onSelect: () => find(start === null ? undefined : start + 15) },
    { label: "Choose an hour", onSelect: choose },
    ...(slot ? [{ label: "How long", submenu: LENGTHS.filter((minutes) => minutes >= 15).map((minutes) => ({ label: duration(minutes), checked: minutes === length, onSelect: () => update((draft) => moveSlot(draft, slot.id, { length: minutes })) })) }] : []),
    ...(!slot || start === null ? [] : [{ label: "Choose the hour later", onSelect: () => update((draft) => moveSlot(draft, slot.id, { start: null })) }]),
    { label: `Not ${inSentence(day)}`, divider: true, submenu: dayItems(day, (to) => update((draft) => leaveDay(draft, block.id, day, to), to ? `Moved to ${inSentence(to)}, with its time` : "Its time waits for a new day")) },
  ];
  return (
    <div className="flex items-center gap-2">
      {start === null && (
        <Button size="sm" variant="secondary" aria-label={`Find a time for ${name}`} onClick={() => find()}>
          Find a time
        </Button>
      )}
      <DropdownMenu
        align="end"
        title={name.length > 60 ? "This time" : name}
        items={items}
        trigger={({ triggerProps }) => (
          <MenuWord {...triggerProps} aria-label={`${start === null ? "about " : `${clock(start)}, `}${duration(length)} for ${name}. Change`} className="text-ink hover:bg-subtle">
            {start !== null && `${clock(start)}, `}
            <span className="text-muted">
              {start === null && "about "}
              {duration(length)}
            </span>
          </MenuWord>
        )}
      />
    </div>
  );
}
