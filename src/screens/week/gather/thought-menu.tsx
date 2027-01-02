"use client";

import { Icon } from "@/components/shared/icon";
import { useToday } from "@/components/shared/use-now";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { addToResult } from "@/lib/data/actions";
import { blocksInWeek, nameOfBlock, openBlocks } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Data, Day, Thought } from "@/lib/data/types";
import { addDays, format, inSentence, nameOf } from "@/lib/dates";
import { addGroup, change, removeThought, takeOut } from "./changes";
import { keepFocus, passFocus } from "./motion";

/** Results a thought can join: this week's first, then the other open ones */
export const resultsToJoin = (data: Data, week: Day) => {
  const mine = blocksInWeek(data, week).filter((block) => !block.achievedOn);
  return [...mine, ...openBlocks(data).filter((block) => !mine.includes(block))];
};
export const nameOfGroup = (name: string) => name.trim() || "A group without a name";

/** Everything that can happen to a thought, also without dragging */
export function ThoughtMenu({ thought, week, onResult, onOtherDay }: { thought: Thought; week: Day; onResult: () => void; onOtherDay: () => void }) {
  const data = useData();
  const now = useToday();
  const name = thought.text || "this thought";
  const results = resultsToJoin(data, week);
  const inGroup = data.groups.some((group) => group.id === thought.groupId);

  const move = (groupId: string | null, where: string) => {
    update((draft) => change(draft, thought.id, { groupId }), `Moved ${where}`);
    keepFocus(`thought-${thought.id}`);
  };
  /** It leaves the list */
  const leave = (run: (draft: Data) => void, message: string) => {
    passFocus(`thought-${thought.id}`);
    update(run, message);
  };
  const giveDay = (day: Day) => leave((draft) => change(draft, thought.id, { day }), `Waiting for you ${inSentence(day)}`);

  return (
    <DropdownMenu
      align="end"
      aria-label={`More for ${name}`}
      items={[
        ...(data.groups.length
          ? [
              {
                label: "Move to a group",
                submenu: [
                  ...data.groups.map((group) => ({ label: nameOfGroup(group.name), checked: group.id === thought.groupId, onSelect: () => group.id !== thought.groupId && move(group.id, `to ${nameOfGroup(group.name)}`) })),
                  {
                    label: "A new group",
                    divider: true,
                    onSelect: () => {
                      update((draft) => change(draft, thought.id, { groupId: addGroup(draft) }), "Moved to a new group");
                      keepFocus(`thought-${thought.id}`);
                    },
                  },
                  ...(inGroup ? [{ label: "No group", onSelect: () => move(null, "out of its group") }] : []),
                ],
              },
            ]
          : []),
        { label: "Turn into a Result", onSelect: onResult },
        ...(results.length
          ? [
              {
                label: "Add to a Result",
                submenu: results.map((block) => ({
                  label: nameOfBlock(block),
                  onSelect: () => leave((draft) => takeOut(draft, [thought.id], () => addToResult(draft, block.id, [thought.id])), "Now part of that Result"),
                })),
              },
            ]
          : []),
        {
          label: "Give it a day",
          divider: true,
          submenu: [
            ...Array.from({ length: 7 }, (_, i) => addDays(now, i)).map((day, i) => ({ label: i < 2 ? nameOf(day) : format(day, { weekday: "long" }), onSelect: () => giveDay(day) })),
            { label: "Another day", divider: true, onSelect: onOtherDay },
          ],
        },
        { label: "Set aside", onSelect: () => leave((draft) => change(draft, thought.id, { resting: true }), "Set aside") },
        { label: "Delete", danger: true, divider: true, onSelect: () => leave((draft) => removeThought(draft, thought.id), "Thought deleted") },
      ]}
      trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${name}`} title="More" icon={<Icon name="more" />} />}
    />
  );
}
