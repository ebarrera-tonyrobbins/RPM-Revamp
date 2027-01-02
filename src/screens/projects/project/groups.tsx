"use client";

import { useState, type RefObject } from "react";
import { Icon } from "@/components/shared/icon";
import { useSettle } from "@/components/shared/motion";
import { useDrag } from "@/components/shared/use-drag";
import { nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Action, Block, Project } from "@/lib/data/types";
import { keepFocus, passFocus } from "@/screens/week/gather/motion";
import { addGroup, moveIdeas } from "../data/changes";
import { nameOfGroup, partsOf } from "../data/read";
import { GroupCard } from "./group-card";
import { IdeaRow } from "./idea-row";

const SHOWN = 14;

/** The groups first, each asking for its words, then what's loose. Drag a thought to another group or onto a Result, or use its menu or the arrow keys. */
export function Groups({ box, project, ideas, groups, shaping, onShaping, pile }: { /** What the thoughts move in */ box: RefObject<HTMLDivElement | null>; project: Project; ideas: Action[]; groups: Block[]; shaping: string | null; onShaping: (id: string | null) => void; /** They were just gathered, so they start as a pile, here in this box */ pile: { x: number; y: number } | null }) {
  const data = useData();
  const [all, setAll] = useState(false);
  const [opened, setOpened] = useState(0);
  const [said, setSaid] = useState("");
  const { open } = partsOf(data, project, shaping);
  const grouped = groups.length > 0;
  /** One group at a time is the next thing to write in */
  const asked = shaping ?? groups.find((group) => !group.result.trim())?.id;
  const shown = all || ideas.length <= SHOWN + 2 ? ideas : ideas.slice(0, SHOWN);
  const land = useSettle(box, [opened, all, ideas.map((one) => one.id), ...groups.map((group) => [group.id, ...group.actions.map((one) => one.id)])].join("|"), pile);

  const homeOf = (id: string) => groups.find((group) => group.actions.some((action) => action.id === id))?.id ?? "loose";
  const nameOfPlace = (to: string) => {
    if (to === "new") return "a new group";
    if (to === "loose") return "no group";
    const result = open.find((block) => block.id === to);
    return result ? nameOfBlock(result) : nameOfGroup(groups.find((group) => group.id === to)!);
  };
  const move = (idea: Action, to: string) => {
    const place = nameOfPlace(to);
    const joins = open.some((block) => block.id === to);
    // It leaves this list for the plan of a Result
    if (joins) passFocus(`idea-${idea.id}`);
    update((draft) => moveIdeas(draft, project.id, [idea.id], to), joins ? "Now part of that Result" : to === "new" ? "Moved to a new group" : undefined);
    setSaid(`${idea.text}: ${place}`);
    if (!joins) keepFocus(`idea-${idea.id}`);
  };
  const { drag, handle } = useDrag({
    onDrop: (at) => {
      land(at);
      const idea = [...ideas, ...groups.flatMap((group) => group.actions)].find((one) => one.id === at.id);
      const known = ["new", "loose", ...groups.map((group) => group.id), ...open.map((block) => block.id)];
      if (idea && at.over && known.includes(at.over) && at.over !== homeOf(at.id)) move(idea, at.over);
    },
  });
  const step = (idea: Action, by: number) => {
    const at = groups.findIndex((group) => group.id === homeOf(idea.id));
    const to = at < 0 ? groups.at(by > 0 ? 0 : -1) : groups[at + by];
    if (to) move(idea, to.id);
  };
  const row = (idea: Action) => (
    <IdeaRow
      key={idea.id}
      projectId={project.id}
      idea={idea}
      home={homeOf(idea.id)}
      groups={groups}
      results={open}
      grip={handle(idea.id)}
      drag={drag?.id === idea.id ? drag : null}
      onMove={(to) => move(idea, to)}
      onStep={grouped ? (by) => step(idea, by) : undefined}
    />
  );

  return (
    <div className="@container">
      <p id="idea-keys" hidden>
        Left and right arrows move it to another group.
      </p>
      {grouped && (
        <div className="grid grid-cols-1 gap-x-12 gap-y-12 pt-5 @min-[38rem]:grid-cols-2">
          {groups.map((group) => (
            <GroupCard
              key={group.id}
              project={project}
              group={group}
              asked={group.id === asked}
              others={groups.filter((one) => one.id !== group.id)}
              results={open}
              row={row}
              onMore={() => setOpened(opened + 1)}
              onShaping={onShaping}
              onDone={() => {
                onShaping(null);
                const next = groups.find((one) => one.id !== group.id && !one.result.trim());
                window.setTimeout(() => document.getElementById(next ? `group-${next.id}` : `key-${group.id}`)?.focus(), 30);
              }}
            />
          ))}
          <div data-drop="new" className="arriving -m-3 self-start rounded-card p-3">
            <button type="button" onClick={() => update((draft) => void addGroup(draft, project.id), "A new group")} className="press -mx-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
              <Icon name="plus" size={14} />
              {drag ? "Let go here for a new group" : "New group"}
            </button>
          </div>
        </div>
      )}
      {ideas.length > 0 && (
        <section data-drop={grouped ? "loose" : undefined} aria-label={grouped ? "Not in a group yet" : "Thoughts"} className={grouped ? "-mx-3 mt-12 rounded-card px-3" : ""}>
          {grouped && <h3 className="arriving mb-1 text-label font-medium text-muted">On {ideas.length === 1 ? "its" : "their"} own</h3>}
          <ul>{shown.map(row)}</ul>
          {shown.length < ideas.length && (
            <button type="button" onClick={() => setAll(true)} className="arriving press -mx-2 flex min-h-12 cursor-pointer items-center rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
              Show all {ideas.length}
            </button>
          )}
        </section>
      )}
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  );
}
