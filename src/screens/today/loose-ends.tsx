"use client";

import { Icon } from "@/components/shared/icon";
import { SectionTitle } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { useDrag } from "@/components/shared/use-drag";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { addToResult, dropSlot, makeResult, moveSlot } from "@/lib/data/actions";
import { checkInsDue, dayThoughts, findBlock, findPerson, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day, Slot } from "@/lib/data/types";
import { duration, inSentence, today } from "@/lib/dates";
import { dayItems, MenuWord, QuietLine } from "./bits";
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
        {thoughts.map((thought) => {
          const lifted = drag?.id === thought.id;
          return (
            <li
              key={thought.id}
              data-glide={lifted ? undefined : thought.id}
              className={`relative flex items-center gap-3 border-b border-line py-1.5 last:border-0 ${lifted ? "lifted rounded-control bg-surface px-3" : ""}`}
              style={lifted ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : undefined}
            >
              <span {...handle(thought.id)} className="min-w-0 flex-1 cursor-grab py-2 text-body text-pretty wrap-anywhere select-none">
                {thought.text}
              </span>
              <DropdownMenu
                align="end"
                title="What is it part of?"
                items={[
                  ...results.map((block) => ({ label: nameOfBlock(block), onSelect: () => update((draft) => addToResult(draft, block.id, [thought.id]), "Added to the plan") })),
                  { label: "Make it a Result of its own", divider: results.length > 0, onSelect: () => update((draft) => joinDay(draft, makeResult(draft, [], { result: take(draft.thoughts, thought.id) }), day)) },
                  { label: "Back to the week", onSelect: () => update((draft) => backToWeek(draft, thought.id), "Back with this week's thoughts") },
                ]}
                trigger={({ triggerProps }) => (
                  <MenuWord {...triggerProps} aria-label={`Where does “${thought.text}” belong?`} className="text-muted hover:bg-subtle hover:text-ink">
                    Put it in
                  </MenuWord>
                )}
              />
            </li>
          );
        })}
      </ul>
    </section>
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
  const move = (to: Day | null) => update((draft) => moveSlot(draft, slot.id, { day: to, start: null }), to ? `Moved to ${inSentence(to)}` : "It waits for a day");
  return (
    <DropdownMenu
      align="end"
      title={`${duration(slot.length)} from earlier`}
      items={[...dayItems(today(), move), { label: "Let it go", description: "The Result stays", onSelect: () => update((draft) => dropSlot(draft, slot.id), "Let go. The Result is still there.") }]}
      trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`Time from earlier for ${name}`} icon={<Icon name="more" />} />}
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
    <section aria-label="From earlier">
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
            From earlier: <span className="text-ink">{name}</span>, {duration(slot.length)}
            {block?.purpose && <span className="block">{block.purpose}</span>}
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
            How is it going with <span className="text-ink">{who}</span>? {what}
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
