"use client";

import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { InlineText, SectionTitle } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { useDrag } from "@/components/shared/use-drag";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { addToResult, dropSlot, makeResult, moveSlot } from "@/lib/data/actions";
import { checkInsDue, dayThoughts, findBlock, findPerson, nameOfBlock, weekThoughts } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Data, Day, Slot, Thought } from "@/lib/data/types";
import { duration, inSentence, today } from "@/lib/dates";
import { dayItems, focusOn, MenuWord, QuietLine, useKept } from "./bits";
import { backToWeek, capital, fromEarlier, joinDay } from "./day";

/** Thoughts kept for this day. Each can join a Result, become one, or go back to the week. */
export function KeptThoughts({ day, results, onPlan = false }: { day: Day; results: Block[]; /** In the plan, capturing is right here too */ onPlan?: boolean }) {
  const data = useData();
  const ui = useUi();
  const thoughts = dayThoughts(data, day);
  const { drag, handle } = useDrag({
    onDrop: ({ id, over }) => {
      const [kind, blockId] = over?.split(":") ?? [];
      if (kind === "result") update((draft) => addToResult(draft, blockId, [id]), "Added to the plan");
    },
  });
  if (!thoughts.length) return null;
  return (
    <section aria-labelledby="kept">
      <SectionTitle
        id="kept"
        action={
          onPlan && (
            <div className="-mr-[13px]">
              <Button size="sm" variant="ghost" icon={<Icon name="plus" size={14} />} onClick={() => ui.openCapture(day)}>
                Capture
              </Button>
            </div>
          )
        }
      >
        Kept for {inSentence(day)}
      </SectionTitle>
      <ul className="mt-1">
        {thoughts.map((thought) => (
          <ThoughtLine key={thought.id} thought={thought} day={day} results={results} grip={handle(thought.id)} lifted={drag?.id === thought.id ? drag : undefined} />
        ))}
      </ul>
    </section>
  );
}

const SHOWN = 6;

/** Thoughts that wait for the week. One quiet line, and they can be brought into this day from there. */
export function WeekThoughts({ day, results }: { day: Day; results: Block[] }) {
  const data = useData();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const thoughts = weekThoughts(data, today());
  if (!thoughts.length) return null;
  return (
    <section aria-label="Waiting in this week">
      <QuietLine
        actions={
          <Button size="sm" variant="ghost" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "Close" : "Look at them"}
          </Button>
        }
      >
        {thoughts.length === 1 ? "One thought is" : `${thoughts.length} thoughts are`} waiting in this week
      </QuietLine>
      {open && (
        <ul className="settle">
          {(all ? thoughts : thoughts.slice(0, SHOWN)).map((thought) => (
            <ThoughtLine key={thought.id} thought={thought} day={day} results={results} />
          ))}
        </ul>
      )}
      {open && !all && thoughts.length > SHOWN && (
        <Button variant="ghost" size="sm" className="mt-2! -ml-3.5!" onClick={() => setAll(true)}>
          {`${thoughts.length - SHOWN} more`}
        </Button>
      )}
    </section>
  );
}

/** One thought, and where it belongs: in a Result, as a Result of its own, this day or the week */
function ThoughtLine({ thought, day, results, grip, lifted }: { thought: Thought; day: Day; results: Block[]; grip?: object; lifted?: { dx: number; dy: number } }) {
  const [asking, setAsking] = useState(false);
  const here = thought.day === day;
  const keep = () => update((draft) => void draft.thoughts.forEach((one) => one.id === thought.id && (one.day = day)), `Kept for ${inSentence(day)}`);
  return (
    <li
      data-glide={lifted ? undefined : thought.id}
      className={`relative border-b border-line py-1.5 last:border-0 ${lifted ? "lifted rounded-control bg-surface px-3" : ""}`}
      style={lifted ? { transform: `translate(${lifted.dx}px, ${lifted.dy}px)` } : undefined}
    >
      <div className="flex items-center gap-3">
        <span dir="auto" {...grip} className={`min-w-0 flex-1 py-2 text-body text-pretty wrap-anywhere ${grip ? "cursor-grab select-none" : ""}`}>
          {thought.text}
        </span>
        <DropdownMenu
          align="end"
          title="Where does it belong?"
          items={[
            ...results.map((block) => ({ label: nameOfBlock(block), onSelect: () => update((draft) => addToResult(draft, block.id, [thought.id]), "Added to the plan") })),
            { label: "In a Result of its own", divider: results.length > 0, onSelect: () => setAsking(true) },
            here
              ? { label: "Back to the week", onSelect: () => update((draft) => backToWeek(draft, thought.id), "Back with this week's thoughts") }
              : { label: `Keep it for ${inSentence(day)}`, onSelect: keep },
          ]}
          trigger={({ triggerProps }) => (
            <MenuWord {...triggerProps} aria-label={`Where to? ${thought.text}`} className="text-muted hover:bg-subtle hover:text-ink">
              Where to?
            </MenuWord>
          )}
        />
      </div>
      {asking && <ItsResult thought={thought} day={day} onClose={() => setAsking(false)} />}
    </li>
  );
}

/** A thought is usually something to do. This asks what it's for, and that's the Result. */
function ItsResult({ thought, day, onClose }: { thought: Thought; day: Day; onClose: () => void }) {
  const [text, setText] = useKept(`gives-${thought.id}`);
  const make = (how: (draft: Data) => string) => {
    let id = "";
    update((draft) => joinDay(draft, (id = how(draft)), day));
    setText("");
    // Its why comes next, where the plan is in view
    focusOn(`why-${id}`);
  };
  const add = () => text.trim() && make((draft) => makeResult(draft, [thought.id], { result: text.trim() }));
  return (
    <div className="settle pb-3">
      <InlineText autoFocus stay label={`What would it give you? ${thought.text}`} placeholder="What would it give you?" value={text} onChange={setText} onDone={add} className="text-title font-medium" />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {text.trim() && (
          <Button size="sm" variant="secondary" onClick={add}>
            {`Add it to ${inSentence(day)}`}
          </Button>
        )}
        <Button size="sm" variant={text.trim() ? "ghost" : "secondary"} onClick={() => make((draft) => makeResult(draft, [], { result: take(draft.thoughts, thought.id) }))}>
          Keep these words
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setText("");
            onClose();
          }}
        >
          Not now
        </Button>
      </div>
    </div>
  );
}

/** Takes a thought out of the list and gives back its words */
function take(thoughts: { id: string; text: string }[], id: string) {
  const at = thoughts.findIndex((thought) => thought.id === id);
  return at < 0 ? "" : thoughts.splice(at, 1)[0].text;
}

/** What can happen to time from earlier, besides using it on the day being planned */
export function EarlierMenu({ slot }: { slot: Slot }) {
  const data = useData();
  const name = nameOfBlock(findBlock(data, slot.blockId));
  const move = (to: Day | null) => update((draft) => moveSlot(draft, slot.id, { day: to, start: null }), to ? `Moved to ${inSentence(to)}` : "It waits for a new day");
  return (
    <DropdownMenu
      align="end"
      title={`${duration(slot.length)} waiting for a day`}
      items={[...dayItems(today(), move), { label: "Let it go", description: "The Result stays", onSelect: () => update((draft) => dropSlot(draft, slot.id), "Let go. The Result is still there.") }]}
      trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`Time waiting for a day: ${name}`} icon={<Icon name="more" />} />}
    />
  );
}

/** Block Time that lost its day, for Results that aren't offered elsewhere on the page */
export function Earlier({ day, except }: { day: Day; except: string[] }) {
  const data = useData();
  const slots = fromEarlier(data).filter((slot) => !except.includes(slot.blockId!));
  if (!slots.length) return null;
  const here = inSentence(day);
  return (
    <section aria-label="Waiting for a day">
      {slots.slice(0, 3).map((slot) => {
        const block = findBlock(data, slot.blockId);
        const name = nameOfBlock(block);
        return (
          <QuietLine
            key={slot.id}
            actions={
              <>
                <Button size="sm" variant="ghost" aria-label={`${here}: ${name}`} onClick={() => update((draft) => joinMoved(draft, slot.id, day), `Moved to ${here}`)}>
                  {capital(here)}
                </Button>
                <EarlierMenu slot={slot} />
              </>
            }
          >
            Waiting for a day: <span dir="auto" className="text-ink">{name}</span>, {duration(slot.length)}
            {block?.purpose && <span dir="auto" className="block">{block.purpose}</span>}
          </QuietLine>
        );
      })}
    </section>
  );
}
function joinMoved(draft: Parameters<typeof moveSlot>[0], slotId: string, day: Day) {
  moveSlot(draft, slotId, { day, start: null });
  const blockId = draft.slots.find((slot) => slot.id === slotId)?.blockId;
  if (blockId) joinDay(draft, blockId, day);
}

/** Check-ins that are due. One line each, and it opens the hand-off. */
export function CheckIns({ day }: { day: Day }) {
  const data = useData();
  const ui = useUi();
  const due = checkInsDue(data, day);
  if (!due.length) return null;
  return (
    <section aria-label="Check-ins">
      {due.slice(0, 2).map(({ handoff, check }) => {
        const block = findBlock(data, handoff.blockId);
        const what = block?.actions.find((action) => action.id === handoff.actionId)?.text ?? nameOfBlock(block);
        const who = findPerson(data, handoff.personId)?.name ?? "someone";
        return (
          <QuietLine
            key={check.id}
            actions={
              <Button size="sm" variant="ghost" aria-label={`Check in with ${who} about ${what}`} onClick={() => ui.openHandoff({ blockId: handoff.blockId, actionId: handoff.actionId, handoffId: handoff.id })}>
                Check in
              </Button>
            }
          >
            How is it going with <span dir="auto" className="text-ink">{who}</span>? {what}
          </QuietLine>
        );
      })}
      {due.length > 2 && (
        <Button size="sm" variant="ghost" className="-ml-3.5!" onClick={() => ui.go("/leverage")}>
          {`${due.length - 2} more`}
        </Button>
      )}
    </section>
  );
}
