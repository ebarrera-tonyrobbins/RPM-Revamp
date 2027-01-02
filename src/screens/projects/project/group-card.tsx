"use client";

import { useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { nameOfBlock } from "@/lib/data/select";
import { update } from "@/lib/data/store";
import type { Action, Block, Project } from "@/lib/data/types";
import { soundsLikeTask } from "@/lib/grouping";
import { joinGroups, moveIdeas, nameGroup, ungroup } from "../data/changes";
import { nameOfGroup } from "../data/read";

const SHOWN = 6;

/**
 * Thoughts that belong together, asking the one question that makes them a Result. Answer it right here, then say why.
 * It becomes a key Result when they're done with it: by pressing Enter on the why, the button, or by moving on.
 */
export function GroupCard({ project, group, asked, others, results, row, onMore, onShaping, onDone }: { project: Project; group: Block; /** The next one to write in */ asked: boolean; others: Block[]; results: Block[]; row: (idea: Action) => ReactNode; /** Its height is about to change */ onMore: () => void; onShaping: (id: string | null) => void; /** It's a Result now. The cursor goes to the next group. */ onDone: () => void }) {
  const [all, setAll] = useState(false);
  const words = useRef<HTMLDivElement>(null);
  const name = nameOfGroup(group);
  const ids = group.actions.map((action) => action.id);
  const shown = all ? group.actions : group.actions.slice(0, ids.length === SHOWN + 1 ? SHOWN + 1 : SHOWN);
  const why = (purpose: string) => update((draft) => void draft.blocks.forEach((one) => one.id === group.id && (one.purpose = purpose)), { merge: `why-${group.id}` });

  return (
    <section data-drop={group.id} aria-label={name} className="-m-3 flex min-w-0 flex-col rounded-card p-3">
      <div
        ref={words}
        className="arriving"
        onFocus={() => onShaping(group.id)}
        // Enter goes from one field to the next, so this waits to see where the cursor ends up
        onBlur={() => window.setTimeout(() => !words.current?.contains(document.activeElement) && words.current && onShaping(null))}
      >
        <div className="flex items-start gap-1">
          {/* A line to write on, with a cursor that waits, like the questions on Today */}
          <h3 className={`group relative min-w-0 flex-1 border-b pb-1.5 text-heading font-medium tracking-tight transition-colors ${asked ? "border-ink/50 focus-within:border-ink" : "border-transparent"}`}>
            {asked && !group.result && <span aria-hidden="true" className="absolute top-[calc(0.5lh+2px)] -left-1.5 h-[0.9em] w-0.5 -translate-y-1/2 animate-pulse rounded-full bg-ink group-focus-within:hidden" />}
            <InlineText
              id={`group-${group.id}`}
              label={`What do I want from these? ${name}`}
              placeholder="What do I want from these?"
              value={group.result}
              onChange={(result) => update((draft) => nameGroup(draft, group.id, result), { merge: `group-${group.id}` })}
              onDone={() => document.getElementById(`why-${group.id}`)?.focus()}
            />
          </h3>
          <DropdownMenu
            align="end"
            aria-label={`More for the group ${name}`}
            items={[
              ...(others.length ? [{ label: "Put together with", submenu: others.map((one) => ({ label: nameOfGroup(one), onSelect: () => update((draft) => joinGroups(draft, group.id, one.id), "Now together") })) }] : []),
              ...(results.length && ids.length ? [{ label: "Add to a Result", submenu: results.map((block) => ({ label: nameOfBlock(block), onSelect: () => update((draft) => moveIdeas(draft, project.id, ids, block.id), "Now part of that Result") })) }] : []),
              { label: "Ungroup", description: "The thoughts stay", onSelect: () => update((draft) => ungroup(draft, project.id, group.id), "No longer a group") },
            ]}
            trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} className="mt-0.5" label={`More for the group ${name}`} title="More" icon={<Icon name="more" />} />}
          />
        </div>
        {group.result.trim() && (
          <div className="settle">
            {soundsLikeTask(group.result) && <p className="text-label text-muted">That sounds like something to do. What would it give you?</p>}
            <div className="mt-2">
              <InlineText id={`why-${group.id}`} label="Purpose: why is it a must?" placeholder="Why is it a must?" value={group.purpose} onChange={why} onDone={onDone} className="text-body" />
            </div>
            <div className="mt-2 mb-1">
              <Button size="sm" onClick={onDone}>
                That&apos;s a Result
              </Button>
            </div>
          </div>
        )}
      </div>
      {ids.length ? <ul className="mt-1">{shown.map(row)}</ul> : <p className="mt-2 py-2 text-label text-muted">Drag a thought here, or move one from its menu.</p>}
      {shown.length < ids.length && (
        <button
          type="button"
          onClick={() => {
            setAll(true);
            onMore();
          }}
          className="arriving press -mx-2 flex min-h-11 w-fit cursor-pointer items-center rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink"
        >
          {ids.length - shown.length} more
        </button>
      )}
    </section>
  );
}
