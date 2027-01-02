"use client";

import { useState, type ReactNode } from "react";
import { CategoryLabel, CategoryPicker } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { addToResult } from "@/lib/data/actions";
import { categoriesOf, colorOf, findCategory, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Day, Group, Thought } from "@/lib/data/types";
import { CHOICES } from "@/lib/product-choices";
import { LOOSE } from "@/lib/grouping";
import { merge, takeOut, ungroup } from "./changes";
import { nameOfGroup, resultsToJoin } from "./thought-menu";

const SHOWN = 6;

/** A few thoughts that belong together, on their way to becoming one Result */
export function GroupCard({ group, thoughts, week, onResult, onMore, row, start }: { group: Group; thoughts: Thought[]; week: Day; onResult: () => void; /** Its height is about to change */ onMore: () => void; row: (thought: Thought) => ReactNode; start?: { label: string; likely?: string } }) {
  const data = useData();
  const [all, setAll] = useState(false);
  const edit = (next: Partial<Group>, merge?: string) =>
    update((draft) => void draft.groups.forEach((one) => one.id === group.id && Object.assign(one, next)), { merge });
  const name = nameOfGroup(group.name);
  const others = data.groups.filter((one) => one.id !== group.id);
  const categories = categoriesOf(data);
  const results = resultsToJoin(data, week);
  const ids = thoughts.map((thought) => thought.id);
  const shown = all ? thoughts : thoughts.slice(0, thoughts.length === SHOWN + 1 ? SHOWN + 1 : SHOWN);

  return (
    <section data-drop={group.id} aria-label={name} className={`${colorOf(data, group.categoryId)} -m-3 flex min-w-0 flex-col rounded-card p-3`}>
      <header className="arriving flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h3 className="text-heading font-medium tracking-tight">
            <InlineText label="Name of this group" placeholder="What would these give me?" value={group.name} onChange={(next) => edit({ name: next }, `group-${group.id}`)} />
          </h3>
        </div>
        <DropdownMenu
          align="end"
          aria-label={`More for the group ${name}`}
          items={[
            ...(others.length
              ? [{ label: "Put together with", submenu: others.map((one) => ({ label: nameOfGroup(one.name), onSelect: () => update((draft) => merge(draft, group.id, one.id), `Now together in ${nameOfGroup(one.name)}`) })) }]
              : []),
            ...(results.length && ids.length
              ? [
                  {
                    label: "Add to a Result",
                    submenu: results.map((block) => ({
                      label: nameOfBlock(block),
                      onSelect: () => update((draft) => takeOut(draft, ids, () => addToResult(draft, block.id, ids)), "Now part of that Result"),
                    })),
                  },
                ]
              : []),
            ...(CHOICES.groupsShowCategory && categories.length
              ? [{ label: "Part of life", submenu: categories.map((one) => ({ label: one.name || "A category without a name", checked: one.id === group.categoryId, onSelect: () => edit({ categoryId: one.id }) })) }]
              : []),
            { label: "Ungroup", description: "The thoughts stay", onSelect: () => update((draft) => ungroup(draft, group.id), `${name} is no longer a group`) },
          ]}
          trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} className="mt-0.5" label={`More for the group ${name}`} title="More" icon={<Icon name="more" />} />}
        />
      </header>
      {thoughts.length ? <ul className="mt-1">{shown.map(row)}</ul> : <p className="mt-2 py-2 text-label text-muted">Drag a thought here, or move one from its menu.</p>}
      {shown.length < thoughts.length && (
        <button
          type="button"
          onClick={() => {
            setAll(true);
            onMore();
          }}
          className="arriving press -mx-2 flex min-h-11 w-fit cursor-pointer items-center rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink"
        >
          {thoughts.length - shown.length} more
        </button>
      )}
      {thoughts.length > 0 && (
        <div className="arriving mt-3 flex min-h-11 items-center justify-between gap-5 [&>.ui-button]:shrink-0">
          {group.name === LOOSE ? (
            <p className="text-label text-pretty text-muted">
              {start ? "Or start with one of these: press its " : "Any one of these can become a Result too: press its "}
              <Icon name="target" size={14} className="inline align-[-2px]" />
            </p>
          ) : (
            <Button size="sm" variant={start?.likely === group.id ? "primary" : "secondary"} aria-label={start ? `${start.label}: ${name}` : `Turn ${name} into a Result`} onClick={onResult}>
              {start?.label ?? "Turn into a Result"}
            </Button>
          )}
          {CHOICES.groupsShowCategory && (findCategory(data, group.categoryId)?.name ?? name) !== name && (
            <div className="flex min-w-0 flex-1 justify-end">
              <CategoryPicker allowNone align="end" value={group.categoryId} onChange={(categoryId) => edit({ categoryId })}>
                <CategoryLabel id={group.categoryId} />
              </CategoryPicker>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
