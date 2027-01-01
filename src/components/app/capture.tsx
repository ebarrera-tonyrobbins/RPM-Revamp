"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { addDays, today } from "@/lib/dates";
import { newId, NUDGES, splitThoughts } from "@/lib/rpm";
import { update, useData } from "@/lib/store";
import { Composer, Pill, QuietCard, QuietPlace, Thoughts, useNudge } from "./quiet";

const WHEN = { week: "This week", today: "Today", tomorrow: "Tomorrow" };
type When = keyof typeof WHEN;
const dayOf = (when: When) => (when === "week" ? null : when === "today" ? today() : addDays(today(), 1));

/** A quiet place to set things down. Each thing is saved the moment it's sent, so closing never loses anything. */
export function Capture({ onClose, onGroup }: { onClose: () => void; onGroup: () => void }) {
  const data = useData();
  const box = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [when, setWhen] = useState<When>("week");
  const [ids, setIds] = useState<string[]>([]);
  const [rest, setRest] = useState(false);
  const { nudge, next, clear } = useNudge(NUDGES);
  useEffect(() => box.current?.showModal(), []);

  const items = ids.flatMap((id) => data.thoughts.find((thought) => thought.id === id) ?? []);
  const keep = () => {
    const found = splitThoughts(text).map((item) => ({ id: newId(), text: item, day: dayOf(when) }));
    if (!found.length) return 0;
    update((draft) => void draft.thoughts.unshift(...found));
    setIds([...ids, ...found.map((item) => item.id)]);
    setText("");
    clear();
    return found.length;
  };
  const move = (to: When) => {
    setWhen(to);
    if (ids.length) update((draft) => draft.thoughts.forEach((thought) => void (ids.includes(thought.id) && (thought.day = dayOf(to)))));
  };
  const remove = (id: string) => {
    update((draft) => void (draft.thoughts = draft.thoughts.filter((thought) => thought.id !== id)));
    setIds(ids.filter((other) => other !== id));
  };
  const done = () => {
    // One or two quick things don't need a pause. A full head does.
    if (items.length + keep() > 2) setRest(true);
    else onClose();
  };
  return (
    <dialog
      ref={box}
      aria-label="Capture"
      onCancel={keep}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent"
    >
      {rest ? (
        <QuietPlace
          key="rest"
          wide
          up={1}
          header={null}
          title="Breathe for a moment."
          hint={`${items.length} things are out of your head. ${when === "week" ? "They'll wait for you in This Week." : `They'll wait for you ${WHEN[when].toLowerCase()}.`}`}
        >
          <div className="quiet-in flex flex-wrap justify-center gap-2">
            <Button size="lg" autoFocus onClick={onClose}>
              Back to my day
            </Button>
            {when === "week" && (
              <Button size="lg" variant="secondary" onClick={onGroup}>
                Turn them into Results
              </Button>
            )}
          </div>
        </QuietPlace>
      ) : (
        <QuietPlace
          up={Math.min(items.length / 8, 1)}
          header={
            <>
              <span />
              <Button variant="ghost" onClick={done}>
                Done
              </Button>
            </>
          }
          title="What's on your mind?"
          hint="Set it down here. You don't have to sort it, or do it, right now."
          note="Saved as you go. Only you can see this."
        >
          <QuietCard
            label={items.length ? `${items.length} ${items.length === 1 ? "thing" : "things"} out of your head` : "Out of your head"}
            aside={
              <DropdownMenu
                align="end"
                title="Keep these for"
                items={(Object.keys(WHEN) as When[]).map((key) => ({ label: WHEN[key], onSelect: () => move(key) }))}
                trigger={({ triggerProps }) => (
                  <Button size="sm" variant="ghost" {...triggerProps} aria-label={`Keep these for: ${WHEN[when]}`}>
                    {WHEN[when]}
                  </Button>
                )}
              />
            }
            foot={
              <Composer label="What's on your mind?" placeholder={nudge || (items.length ? "What else?" : "Call Mom")} value={text} onChange={setText} onSend={keep}>
                <Pill onClick={next}>Need a nudge?</Pill>
              </Composer>
            }
          >
            <Thoughts items={items} onRemove={remove} empty="Big or small, it all counts." />
          </QuietCard>
        </QuietPlace>
      )}
    </dialog>
  );
}
