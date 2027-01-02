"use client";

import { useState, type RefObject } from "react";
import { Icon } from "@/components/shared/icon";
import { useDrag } from "@/components/shared/use-drag";
import { update } from "@/lib/data/store";
import type { Day, Group, Thought } from "@/lib/data/types";
import { LOOSE } from "@/lib/grouping";
import { addGroup, change } from "./changes";
import { GroupCard } from "./group-card";
import { useSettle } from "@/components/shared/motion";
import { keepFocus } from "./motion";
import { nameOfGroup } from "./thought-menu";
import { ThoughtRow } from "./thought-row";

export type From = { groupId: string } | { thoughtId: string };

/** The thoughts in their groups. Drag one to another group, by mouse or after a short press, or use its menu or the arrow keys. */
export function Groups({ box, groups, loose, week, pile, onResult, start }: { /** What the thoughts move in */ box: RefObject<HTMLDivElement | null>; groups: { group: Group; thoughts: Thought[] }[]; loose: Thought[]; week: Day; /** They were just gathered, so they start as a pile, here in this box */ pile: { x: number; y: number } | null; onResult: (from: From) => void; /** Other words for the button, and the group it's most likely about */ start?: { label: string; likely?: string } }) {
  const [opened, setOpened] = useState(0);
  const [said, setSaid] = useState("");
  const places = groups.map(({ group }) => group);
  const all = [...loose, ...groups.flatMap((one) => one.thoughts)];

  const land = useSettle(box, [opened, loose.map((one) => one.id), ...groups.map(({ group, thoughts }) => [group.id, ...thoughts.map((one) => one.id)])].join("|"), pile);

  const move = (thought: Thought, to: string) => {
    update(
      (draft) => change(draft, thought.id, { groupId: to === "new" ? addGroup(draft) : to === "loose" ? null : to }),
      to === "new" ? "Moved to a new group" : undefined,
    );
    setSaid(`${thought.text}: ${to === "new" ? "a new group" : to === "loose" ? "no group" : nameOfGroup(places.find((one) => one.id === to)?.name ?? "")}`);
  };
  const { drag, handle } = useDrag({
    onDrop: (at) => {
      land(at);
      const thought = all.find((one) => one.id === at.id);
      const here = places.some((one) => one.id === thought?.groupId) ? thought?.groupId : "loose";
      if (thought && at.over && at.over !== here) move(thought, at.over);
    },
  });
  const step = (thought: Thought, by: number) => {
    const at = places.findIndex((one) => one.id === thought.groupId);
    const to = places[at < 0 ? (by > 0 ? 0 : -1) : at + by];
    if (!to) return;
    move(thought, to.id);
    keepFocus(`thought-${thought.id}`);
  };
  const row = (thought: Thought) => (
    <ThoughtRow
      key={thought.id}
      thought={thought}
      week={week}
      grip={handle(thought.id)}
      drag={drag?.id === thought.id ? drag : null}
      onResult={() => onResult({ thoughtId: thought.id })}
      onStep={(by) => step(thought, by)}
      alone={places.find((one) => one.id === thought.groupId)?.name === LOOSE || !places.some((one) => one.id === thought.groupId)}
    />
  );

  return (
    <div className="@container">
      <p id="thought-keys" hidden>
        Left and right arrows move it to another group.
      </p>
      {loose.length > 0 && (
        <section data-drop="loose" aria-label="Not in a group yet" className="-mx-3 mb-9 rounded-card px-3">
          <ul>{loose.map(row)}</ul>
        </section>
      )}
      <div className="grid grid-cols-1 gap-x-12 gap-y-12 pt-5 @min-[38rem]:grid-cols-2 @min-[60rem]:grid-cols-3">
        {groups.map(({ group, thoughts }) => (
          <GroupCard key={group.id} group={group} thoughts={thoughts} week={week} row={row} onMore={() => setOpened(opened + 1)} onResult={() => onResult({ groupId: group.id })} start={start} />
        ))}
        <div data-drop="new" className={`-m-3 self-start rounded-card p-3 arriving`}>
          <button type="button" onClick={() => update((draft) => void addGroup(draft), "A new group")} className="press -mx-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
            <Icon name="plus" size={14} />
            {drag ? "Let go here for a new group" : "New group"}
          </button>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  );
}
