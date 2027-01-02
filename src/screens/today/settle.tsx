"use client";

import { useState } from "react";
import { MARKS } from "@/components/shared/action-list";
import { Icon } from "@/components/shared/icon";
import { Tip } from "@/components/shared/tip";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { achieve, reopen } from "@/lib/data/actions";
import { blocksOn, colorOf, dayThoughts, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Action, Block, Day, Status } from "@/lib/data/types";
import { addDays, inSentence } from "@/lib/dates";
import { dayItems, GotIt, MenuWord } from "./bits";
import { capital, dayAfter, goesTo, likelyMark, openActions, settle } from "./day";

/** The course's marks, and who can take it from here */
const CHOICES: { status: Status; label: string; about: string }[] = [
  ...MARKS.filter((mark) => mark.status !== "open"),
  { status: "leveraged", label: "Leveraged", about: "Someone else has it now" },
];

/** What's left of the day. Everything already has a likely place, so closing the day is enough. Anything can be changed. */
export function Settle({ day, goes, onGo }: { day: Day; goes: Record<string, Day | null>; onGo: (id: string, to: Day | null) => void }) {
  const data = useData();
  // What was open when this opened stays in view, also after it's settled
  const [started] = useState(() => blocksOn(data, day).filter((block) => !block.achievedOn || openActions(block).length).map((block) => ({ id: block.id, asked: !block.achievedOn, actions: openActions(block).map((action) => action.id) })));
  const thoughts = dayThoughts(data, day);
  const left = started.flatMap(({ id, actions }) => {
    const block = data.blocks.find((one) => one.id === id);
    return block ? [{ block, actions: block.actions.filter((action) => actions.includes(action.id)) }] : [];
  });

  // The ones to answer first. Then the ones reached earlier, for the actions they left over.
  const asked = left.filter(({ block }) => started.find((one) => one.id === block.id)?.asked);
  const rows = [...asked, ...left.filter((one) => !asked.includes(one))];

  if (!left.length && !thoughts.length)
    return (
      <section aria-label="What's left">
        <p className="text-title text-pretty text-muted">Nothing is left to settle. All of it is done.</p>
      </section>
    );
  return (
    <section aria-labelledby="left">
      <h3 id="left" className="flex items-center gap-1 text-title font-medium tracking-tight">
        {asked.length ? "Did you get what you were after?" : "What's left"} <Tip id="close" />
      </h3>
      <p className="text-label text-pretty text-muted">{asked.length ? "Forget the list for a moment. What you didn't get already has a place to go." : "Everything has a place to go. Change what you like."}</p>
      <ul className="mt-2">
        {rows.map(({ block, actions }) => (
          <Left key={block.id} block={block} actions={actions} day={day} to={block.id in goes ? goes[block.id] : goesTo(data, block.id, day)} onGo={(to) => onGo(block.id, to)} />
        ))}
      </ul>
      {thoughts.length > 0 && (
        <div className="mt-6">
          <h4 className="text-label text-muted">Kept for {inSentence(day)}</h4>
          <ul>
            {thoughts.map((thought) => (
              <li key={thought.id} className="flex items-center gap-3 border-b border-line py-1 last:border-0">
                <span dir="auto" className="min-w-0 flex-1 py-1.5 text-pretty wrap-anywhere">{thought.text}</span>
                <DropdownMenu
                  align="end"
                  items={[
                    { label: "Back to the week", checked: true },
                    { label: capital(inSentence(dayAfter(day))), onSelect: () => update((draft) => draft.thoughts.forEach((one) => one.id === thought.id && (one.day = dayAfter(day))), `Kept for ${inSentence(dayAfter(day))}`) },
                    { label: "Done already", divider: true, onSelect: () => update((draft) => void (draft.thoughts = draft.thoughts.filter((one) => one.id !== thought.id)), "Done") },
                  ]}
                  trigger={({ triggerProps }) => (
                    <MenuWord {...triggerProps} aria-label={`Back to the week: ${thought.text}. Change`} className="text-muted hover:bg-subtle hover:text-ink">
                      Back to the week
                    </MenuWord>
                  )}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/** One Result of the day: did they get it, or where does it go? Its actions are folded, since the Result is what counts. */
function Left({ block, actions, day, to, onGo }: { block: Block; actions: Action[]; day: Day; to: Day | null; onGo: (to: Day | null) => void }) {
  const data = useData();
  const [open, setOpen] = useState(false);
  const [before] = useState(block.achievedOn);
  const name = nameOfBlock(block);
  const all = (status: Status) => update((draft) => actions.forEach((action) => settle(draft, block.id, action.id, status)), "All marked");
  const more = actions.length > 0 && (
    <button type="button" aria-expanded={open} aria-label={`Its actions: ${name}`} onClick={() => setOpen(!open)} className="press flex min-h-11 cursor-pointer items-center gap-1.5 rounded-small px-2 text-label text-muted hover:text-ink max-md:-ml-2 md:ml-auto md:min-h-9">
      Its actions <Icon name="down" size={12} className={`transition-transform ${open ? "rotate-180" : ""}`} />
    </button>
  );
  return (
    <li className={`${colorOf(data, block.categoryId)} border-b border-line py-5 last:border-0`}>
      <p dir="auto" className="text-title font-medium text-pretty wrap-anywhere">{name}</p>
      <p dir="auto" className="mt-0.5 text-label text-pretty wrap-anywhere text-muted">{block.purpose}</p>
      {block.achievedOn ? (
        <div className="settle mt-2.5 flex flex-wrap items-center gap-2">
          <p className="flex min-h-11 items-center gap-1.5 pr-2 text-label font-medium text-life-ink md:min-h-9">
            <Icon name="check" size={14} /> Got it
          </p>
          {!before && (
            <button type="button" aria-label={`Not yet: ${name}`} onClick={() => update((draft) => reopen(draft, block.id))} className="press min-h-11 cursor-pointer rounded-small px-2 text-label text-muted hover:text-ink md:min-h-9">
              Not yet
            </button>
          )}
          {more}
        </div>
      ) : (
        <GotIt name={name} where={to ? `Goes to ${inSentence(to)}` : "Waits for a new day"} items={dayItems(addDays(dayAfter(day), -1), onGo, to)} onGot={() => update((draft) => achieve(draft, block.id, day), "You got it. It's with your wins.")}>
          {more}
        </GotIt>
      )}
      {open && (
        <div className="settle mt-1">
          <ul>
            {actions.map((action) => (
              <ActionLine key={action.id} block={block} action={action} />
            ))}
          </ul>
          {actions.length > 1 && (
            <DropdownMenu
              title={name}
              items={CHOICES.map((mark) => ({ label: mark.label, description: mark.about, onSelect: () => all(mark.status) }))}
              trigger={({ triggerProps }) => (
                <MenuWord {...triggerProps} aria-label={`Mark all of them: ${name}`} className="text-muted hover:bg-subtle hover:text-ink">
                  Mark all of them
                </MenuWord>
              )}
            />
          )}
        </div>
      )}
    </li>
  );
}

function ActionLine({ block, action }: { block: Block; action: Action }) {
  const status = action.status === "open" ? likelyMark(action, block) : action.status;
  // Still open means it goes with its Result, plan and all
  const label = CHOICES.find((mark) => mark.status === status)?.label ?? "Goes with it";
  const set = (next: Status) => update((draft) => settle(draft, block.id, action.id, next));
  return (
    <li className="flex items-center gap-2.5">
      <Checkbox aria-label={`Done: ${action.text}`} checked={status === "done"} onChange={() => set(status === "done" ? "open" : "done")} />
      <span dir="auto" className={`min-w-0 flex-1 py-1.5 text-label wrap-anywhere ${status === "done" || status === "notNeeded" ? "text-muted" : ""} ${status === "done" ? "line-through decoration-1" : ""}`}>{action.text}</span>
      <DropdownMenu
        align="end"
        title={action.text}
        items={[
          ...(block.achievedOn ? [] : [{ label: "Goes with it", description: "Carried over with its Result", checked: status === "open", onSelect: () => set("open") }]),
          ...CHOICES.map((mark) => ({ label: mark.label, description: mark.about, checked: status === mark.status, onSelect: () => set(mark.status) })),
        ]}
        trigger={({ triggerProps }) => (
          <MenuWord {...triggerProps} aria-label={`${label}: ${action.text}. Change`} className="text-muted hover:bg-subtle hover:text-ink">
            {label}
          </MenuWord>
        )}
      />
    </li>
  );
}
