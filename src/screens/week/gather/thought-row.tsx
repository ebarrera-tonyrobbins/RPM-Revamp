"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { CategoryLabel } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import type { Drag } from "@/components/shared/use-drag";
import { useToday } from "@/components/shared/use-now";
import { IconButton } from "@/components/ui/icon-button";
import { quietly, update } from "@/lib/data/store";
import type { Day, Thought } from "@/lib/data/types";
import { daysBetween, inSentence } from "@/lib/dates";
import { change, removeThought, splitThought } from "./changes";
import { keepFocus } from "./motion";
import { PickDay } from "./pick-day";
import { ThoughtMenu } from "./thought-menu";

/** One captured thought. Press it to change the words, hold or drag it to move it. */
export function ThoughtRow({
  thought,
  week,
  grip,
  drag,
  onResult,
  onStep,
  alone,
}: {
  thought: Thought;
  week: Day;
  grip?: object;
  /** Set while this one is being dragged */
  drag?: Drag | null;
  onResult: () => void;
  /** Left and right arrows: to the group before or after */
  onStep?: (by: number) => void;
  /** In no group, so it can become a Result by itself */
  alone?: boolean;
}) {
  const now = useToday();
  const [mode, setMode] = useState<"read" | "write" | "day">("read");
  const before = useRef(thought.text);
  const id = `thought-${thought.id}`;

  const write = () => {
    before.current = thought.text;
    setMode("write");
  };
  const type = (text: string) =>
    update(
      (draft) => {
        const found = draft.thoughts.find((one) => one.id === thought.id);
        if (found) found.text = text;
      },
      { merge: id },
    );
  const finish = () => {
    setMode("read");
    if (thought.text.trim()) return;
    // Emptied means deleted, and Undo should bring back the words it had
    quietly((draft) => void draft.thoughts.forEach((one) => one.id === thought.id && (one.text = before.current)));
    update((draft) => removeThought(draft, thought.id), "Thought deleted");
  };
  const split = (before: string, after: string) => {
    setMode("read");
    update((draft) => splitThought(draft, thought.id, before, after), "Now two thoughts");
    keepFocus(id);
  };
  const keys = (e: KeyboardEvent) => {
    const by = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!by || !onStep) return;
    e.preventDefault();
    onStep(by);
  };

  return (
    // All of the row is the handle. If only a part were, the row itself would count as the place it's dropped.
    <li
      {...(mode === "read" ? grip : undefined)}
      data-glide={drag ? undefined : thought.id}
      className={`row relative flex items-start gap-1 border-b border-line py-1 select-none ${grip && mode === "read" ? "md:cursor-grab" : ""} ${drag ? "lifted rounded-control border-transparent bg-surface" : ""}`}
      style={drag ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : undefined}
    >
      {mode === "write" ? (
        <div
          className="min-w-0 flex-1 py-1.5 select-text"
          onBlur={finish}
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            e.stopPropagation();
            (e.target as HTMLElement).blur();
          }}
          onFocus={(e) => {
            const field = e.target as unknown as HTMLTextAreaElement;
            field.setSelectionRange?.(field.value.length, field.value.length);
          }}
        >
          <InlineText autoFocus label="Thought" placeholder="Nothing here" value={thought.text} onChange={type} onSplit={split} className="text-body" />
        </div>
      ) : mode === "day" ? (
        <div className="min-w-0 flex-1">
          <PickDay label={`A day for ${thought.text}`} onLeave={() => setMode("read")} onPick={(day) => update((draft) => change(draft, thought.id, { day }), `Waiting for you ${inSentence(day)}`)} />
        </div>
      ) : (
        <div className="min-w-0 flex-1">
          <button
            id={id}
            type="button"
            aria-label={`${thought.text}. Change the words`}
            aria-describedby={onStep ? "thought-keys" : undefined}
            onClick={write}
            onKeyDown={keys}
            className={`slip press -mx-2 block w-fit max-w-[calc(100%+1rem)] cursor-[inherit] rounded-control px-2 py-1.5 text-left text-body thumb:-my-0.5 thumb:py-2.5 ${drag ? "" : "hover:bg-subtle"}`}
          >
            <span dir="auto" className="line-clamp-6 wrap-anywhere">{thought.text}</span>
            {thought.categoryId && !thought.groupId && <CategoryLabel id={thought.categoryId} className="mt-0.5 text-caption" />}
            {thought.day && thought.day < now && daysBetween(thought.day, now) < 14 && <span className="block text-caption text-muted">Was for {inSentence(thought.day)}</span>}
          </button>
        </div>
      )}
      <span className="extra flex pt-0.5 max-md:pt-1">
        {alone && mode === "read" && <IconButton size="sm" label={`Turn into a Result: ${thought.text}`} title="Turn into a Result" icon={<Icon name="target" />} onClick={onResult} />}
        <ThoughtMenu thought={thought} week={week} onResult={onResult} onOtherDay={() => setMode("day")} />
      </span>
    </li>
  );
}
