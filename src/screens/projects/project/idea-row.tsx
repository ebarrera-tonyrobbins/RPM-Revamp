"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import type { Drag } from "@/components/shared/use-drag";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { nameOfBlock } from "@/lib/data/select";
import { quietly, update } from "@/lib/data/store";
import type { Action, Block, Data } from "@/lib/data/types";
import { passFocus } from "@/screens/week/gather/motion";
import { ideasToWeek, ideaToResult, takeIdeas } from "../data/changes";
import { nameOfGroup } from "../data/read";

type Props = {
  projectId: string;
  idea: Action;
  /** The group it's in, or "loose" */
  home: string;
  groups: Block[];
  results: Block[];
  grip: object;
  /** Set while this one is being dragged */
  drag: Drag | null;
  onMove: (to: string) => void;
  /** Left and right arrows: to the group before or after */
  onStep?: (by: number) => void;
};

/** One thought in a project. Press it to change the words, hold or drag it to move it. It works like a thought on This Week. */
export function IdeaRow({ projectId, idea, home, groups, results, grip, drag, onMove, onStep }: Props) {
  const [writing, setWriting] = useState(false);
  const before = useRef(idea.text);
  const id = `idea-${idea.id}`;
  const say = (draft: Data, text: string) => draft.blocks.forEach((block) => block.projectId === projectId && block.actions.forEach((one) => one.id === idea.id && (one.text = text)));
  /** It leaves the list */
  const leave = (run: (draft: Data) => void, message: string) => {
    passFocus(id);
    update(run, message);
  };
  const finish = () => {
    setWriting(false);
    if (idea.text.trim()) return;
    // Emptied means deleted, and Undo should bring back the words it had
    quietly((draft) => say(draft, before.current));
    update((draft) => void takeIdeas(draft, projectId, [idea.id]), "Thought deleted");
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
      {...(writing ? undefined : grip)}
      data-glide={drag ? undefined : idea.id}
      className={`row relative flex items-start gap-1 border-b border-line py-1 select-none ${writing ? "" : "md:cursor-grab"} ${drag ? "lifted rounded-control border-transparent bg-surface" : ""}`}
      style={drag ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : undefined}
    >
      {writing ? (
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
          <InlineText autoFocus label="Thought" placeholder="Nothing here" value={idea.text} onChange={(text) => update((draft) => say(draft, text), { merge: id })} className="text-body" />
        </div>
      ) : (
        <div className="min-w-0 flex-1">
          <button
            id={id}
            type="button"
            aria-label={`${idea.text}. Change the words`}
            aria-describedby={onStep ? "idea-keys" : undefined}
            onClick={() => {
              before.current = idea.text;
              setWriting(true);
            }}
            onKeyDown={keys}
            className={`slip press -mx-2 block w-fit max-w-[calc(100%+1rem)] cursor-[inherit] rounded-control px-2 py-1.5 text-left text-body max-md:py-2 ${drag ? "" : "hover:bg-subtle"}`}
          >
            <span dir="auto" className="line-clamp-3 wrap-anywhere">{idea.text}</span>
          </button>
        </div>
      )}
      <span className="extra pt-0.5 max-md:pt-1">
        <DropdownMenu
          align="end"
          aria-label={`More for ${idea.text}`}
          items={[
            {
              label: "Move to a group",
              submenu: [
                ...groups.map((group) => ({ label: nameOfGroup(group), checked: group.id === home, onSelect: () => group.id !== home && onMove(group.id) })),
                { label: "A new group", divider: groups.length > 0, onSelect: () => onMove("new") },
                ...(home === "loose" ? [] : [{ label: "No group", onSelect: () => onMove("loose") }]),
              ],
            },
            ...(results.length ? [{ label: "Add to a Result", submenu: results.map((block) => ({ label: nameOfBlock(block), onSelect: () => onMove(block.id) })) }] : []),
            { label: "It's a Result itself", onSelect: () => leave((draft) => void ideaToResult(draft, projectId, idea.id), "One of its key Results now") },
            { label: "Move to this week", description: "Out of this project", divider: true, onSelect: () => leave((draft) => ideasToWeek(draft, projectId, [idea.id]), "On your mind for this week") },
            { label: "Delete", danger: true, divider: true, onSelect: () => leave((draft) => void takeIdeas(draft, projectId, [idea.id]), "Thought deleted") },
          ]}
          trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${idea.text}`} title="More" icon={<Icon name="more" />} />}
        />
      </span>
    </li>
  );
}
