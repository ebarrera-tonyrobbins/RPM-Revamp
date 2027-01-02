"use client";

import { useRef, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { TextField } from "@/components/ui/text-field";
import { mark } from "@/lib/data/actions";
import { newAction } from "@/lib/data/make";
import { settled, withWhom } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Action, Block, Status } from "@/lib/data/types";
import { duration } from "@/lib/dates";
import { Icon, Star } from "./icon";
import { useSettle } from "./motion";
import { InlineText } from "./text";
import { useUi } from "./ui-context";
import { useDrag } from "./use-drag";
import { useSwipe } from "./use-swipe";
import { useDraft, useLeftover } from "./use-draft";

/** The course's end-of-day marks, in plain words */
export const MARKS: { status: Status; label: string; about: string }[] = [
  { status: "open", label: "Still open", about: "Not started" },
  { status: "progress", label: "In progress", about: "Started, not finished" },
  { status: "done", label: "Done", about: "Finished" },
  { status: "notNeeded", label: "Not needed", about: "I can get the Result without it" },
  { status: "carried", label: "Carried over", about: "Back to what I've captured this week" },
];
export const LENGTHS = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180];

function Row({ block, action, at, of, grip, lifted, shift }: { block: Block; action: Action; /** Its place in the list, from 0 */ at: number; /** How many there are */ of: number; grip: object; lifted: boolean; shift: number }) {
  const data = useData();
  const ui = useUi();
  const off = settled(action);
  const handoff = data.handoffs.find((one) => one.actionId === action.id);
  const tag = action.status === "leveraged" ? withWhom(data, handoff) || "With someone" : MARKS.find((one) => one.status === action.status && one.status !== "open" && one.status !== "done")?.label;

  const edit = (change: Partial<Action>, merge?: string) =>
    update(
      (draft) => {
        const found = draft.blocks.find((one) => one.id === block.id)?.actions.find((one) => one.id === action.id);
        if (found) Object.assign(found, change);
      },
      { merge },
    );
  const set = (status: Status) =>
    update((draft) => mark(draft, block.id, action.id, status), status === "carried" ? "Back with what you've captured this week" : status === "notNeeded" ? "Not needed after all" : undefined);
  const shiftBy = (by: number) =>
    update((draft) => {
      const list = draft.blocks.find((one) => one.id === block.id)?.actions;
      const from = list?.findIndex((one) => one.id === action.id) ?? -1;
      if (!list || from < 0) return;
      const [moved] = list.splice(from, 1);
      list.splice(from + by, 0, moved);
    });
  const toggle = () => set(action.status === "done" ? "open" : "done");
  const { by, ready, swipe } = useSwipe({ onRight: toggle, onLeft: () => set(action.status === "carried" ? "open" : "carried") });
  const name = action.text || "this action";

  const length = (
    <DropdownMenu
      align="end"
      title="How long will it take?"
      items={LENGTHS.map((minutes) => ({ label: duration(minutes), checked: minutes === action.minutes, onSelect: () => edit({ minutes }) }))}
      trigger={({ triggerProps }) => (
        <button type="button" {...triggerProps} aria-label={`${duration(action.minutes)} for ${name}. Change`} className="press flex h-11 min-w-11 thumb:-mt-0.5 md:h-9 cursor-pointer items-center justify-center rounded-small px-1.5 text-caption text-muted tabular-nums hover:bg-subtle hover:text-ink">
          {duration(action.minutes)}
        </button>
      )}
    />
  );

  return (
    <li data-drop={action.id} data-glide={lifted ? undefined : action.id} className={`relative ${lifted ? "lifted rounded-control" : ""}`} style={lifted ? { transform: `translateY(${shift}px)` } : undefined}>
      {by !== 0 && (
        <div aria-hidden="true" className={`absolute inset-0 flex items-center rounded-control px-4 text-label font-medium ${ready ? "bg-life text-white" : "bg-life-soft text-life-ink"} ${by > 0 ? "justify-start" : "justify-end"}`}>
          {by > 0 ? (action.status === "done" ? "Open again" : "Done") : "Carry over"}
        </div>
      )}
      <div {...swipe} className={`group relative flex touch-pan-y items-start gap-1 border-b border-line py-1 ${by || lifted ? "bg-surface" : ""} ${by ? "" : "transition-transform duration-200"}`} style={by ? { transform: `translateX(${by}px)` } : undefined}>
        <span {...grip} aria-hidden="true" className="absolute top-1 -left-7 hidden h-9 w-6 cursor-grab items-center justify-center rounded-small text-muted opacity-0 group-hover:opacity-100 md:flex">
          <Icon name="grip" />
        </span>
        <div className="pt-2 pr-1">
          <Checkbox aria-label={`Done: ${name}`} checked={action.status === "done"} onChange={toggle} />
        </div>
        <div className="min-w-0 flex-1 pt-1.5 pb-1">
          <InlineText label={`Action ${at + 1} of ${of}`} placeholder="An action" value={action.text} onChange={(text) => edit({ text }, `action-${action.id}`)} className={`text-body ${off ? "text-muted" : action.must ? "font-medium" : ""} ${action.status === "done" ? "line-through decoration-1" : ""}`} />
          {tag && (
            <div className="text-caption wrap-anywhere text-muted">
              {handoff ? (
                <button type="button" onClick={() => ui.openHandoff({ blockId: block.id, actionId: action.id, handoffId: handoff.id })} className="cursor-pointer py-1 underline max-md:-my-2 max-md:min-h-11 underline-offset-2">
                  {tag}
                </button>
              ) : (
                tag
              )}
            </div>
          )}
        </div>
        {length}
        <IconButton
          size="sm"
          label={action.must ? `A must: ${name}. Make it optional` : `Make ${name} a must`}
          title={action.must ? "A must" : "Make it a must"}
          aria-pressed={action.must}
          className="bg-transparent! thumb:mt-1! thumb:ml-0.5!"
          icon={
            <span className={action.must ? "text-must" : "text-muted"}>
              <Star filled={action.must} />
            </span>
          }
          onClick={() => edit({ must: !action.must })}
        />
        <DropdownMenu
          align="end"
          aria-label={`More for ${name}`}
          className="thumb:mt-1 thumb:-mr-1.5 thumb:ml-2"
          items={[
            ...MARKS.map((one) => ({ label: one.label, description: one.about, checked: action.status === one.status, onSelect: () => set(one.status) })),
            { label: handoff ? "See the hand-off" : "Hand it to someone", description: "With its why, and a check-in", divider: true, onSelect: () => ui.openHandoff({ blockId: block.id, actionId: action.id, handoffId: handoff?.id }) },
            { label: "Move up", divider: true, disabled: at === 0, onSelect: () => shiftBy(-1) },
            { label: "Move down", disabled: at === of - 1, onSelect: () => shiftBy(1) },
            {
              label: "Delete",
              danger: true,
              divider: true,
              onSelect: () =>
                update((draft) => {
                  const found = draft.blocks.find((one) => one.id === block.id);
                  if (found) found.actions = found.actions.filter((one) => one.id !== action.id);
                  draft.handoffs = draft.handoffs.filter((one) => one.actionId !== action.id);
                }, "Action deleted"),
            },
          ]}
          trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${name}`} title="More" icon={<Icon name="more" />} />}
        />
      </div>
    </li>
  );
}

/** A Result's Massive Action Plan: a menu of actions with their minutes and musts. Reorder by dragging, or from each action's menu. */
export function ActionList({ block, mustsOnly = false, canAdd = true }: { block: Block; mustsOnly?: boolean; canAdd?: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const line = `plan-${block.id}`;
  const [text, setText] = useDraft(line);
  const put = (words: string) => update((draft) => void draft.blocks.find((one) => one.id === block.id)?.actions.push(newAction(words)));
  useLeftover(line, put);
  const { drag, handle } = useDrag({
    onDrop: ({ id, over }) => {
      if (!over || over === id) return;
      update((draft) => {
        const actions = draft.blocks.find((one) => one.id === block.id)?.actions;
        if (!actions) return;
        const from = actions.findIndex((one) => one.id === id);
        const to = actions.findIndex((one) => one.id === over);
        if (from < 0 || to < 0) return;
        const [moved] = actions.splice(from, 1);
        actions.splice(to, 0, moved);
      });
    },
  });
  const shown = mustsOnly ? block.actions.filter((action) => action.must) : block.actions;
  useSettle(list, shown.map((action) => action.id).join());

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    put(text.trim());
    setText("");
  };

  return (
    <div>
      <ul ref={list}>
        {shown.map((action, i) => (
          <Row key={action.id} block={block} action={action} grip={handle(action.id)} at={i} of={shown.length} lifted={drag?.id === action.id} shift={drag?.dy ?? 0} />
        ))}
      </ul>
      {!shown.length && <p className="py-2 text-label text-muted">{mustsOnly ? "No musts yet. Star the few actions that matter most." : "What could get you there? List everything. You won't need it all."}</p>}
      {canAdd && !mustsOnly && (
        <form onSubmit={add} className="mt-3 flex items-center gap-2">
          <TextField dir="auto" className="flex-1" aria-label="New action" placeholder={block.actions.length ? "What else could get me there?" : "What could get me there?"} value={text} enterKeyHint="done" onChange={(e) => setText(e.target.value)} />
          <Button type="submit" variant="secondary" disabled={!text.trim()}>
            Add
          </Button>
        </form>
      )}
    </div>
  );
}
