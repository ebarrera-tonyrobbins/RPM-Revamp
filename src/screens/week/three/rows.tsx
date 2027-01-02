"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { CategoryLabel } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import type { Drag } from "@/components/shared/use-drag";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { nameOfBlock } from "@/lib/data/select";
import type { Block } from "@/lib/data/types";

type Row = { block: Block; grip: object; /** Set while this one is being dragged */ drag: Drag | null };

/** All of the row is the handle. If only a part were, the row itself would count as the place it's dropped. */
function Shell({ id, drop, grip, drag, children }: { id: string; drop?: string; grip: object; drag: Drag | null; children: ReactNode }) {
  return (
    <li
      {...grip}
      data-glide={drag ? undefined : id}
      data-drop={drop}
      className={`relative flex items-start gap-3 border-b border-line py-4 select-none md:cursor-grab ${drag ? "lifted rounded-control border-transparent bg-surface" : ""}`}
      style={drag ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : undefined}
    >
      {children}
    </li>
  );
}

/** One of the top Results. Drag it, use the arrow keys or its menu to change the order. */
export function Pick({ block, at, of, grip, drag, onKey, onPlace, onDrop }: Row & { at: number; of: number; onKey: (e: KeyboardEvent) => void; onPlace: (to: number) => void; onDrop: () => void }) {
  const ui = useUi();
  const name = nameOfBlock(block);
  return (
    <Shell id={block.id} drop={block.id} grip={grip} drag={drag}>
      <div className="flex min-w-0 flex-1 gap-4">
        <span aria-hidden="true" className="w-4 shrink-0 text-heading text-muted tabular-nums">
          {at + 1}
        </span>
        <button type="button" aria-describedby="pick-keys" onKeyDown={onKey} onClick={() => ui.openResult(block.id)} className="press -m-2 min-w-0 flex-1 cursor-[inherit] rounded-control p-2 text-left hover:bg-subtle">
          <span dir="auto" className="line-clamp-4 text-heading font-medium tracking-tight text-pretty wrap-anywhere">{name}</span>
          <Why block={block} />
        </button>
      </div>
      <DropdownMenu
        align="end"
        aria-label={`More for ${name}`}
        items={[
          { label: "Move up", disabled: at === 0, onSelect: () => onPlace(at - 1) },
          { label: "Move down", disabled: at === of - 1, onSelect: () => onPlace(at + 1) },
          { label: "Take out of the top", description: "It stays in the week", divider: true, onSelect: onDrop },
        ]}
        trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${name}`} title="More" icon={<Icon name="more" />} />}
      />
    </Shell>
  );
}

/** A Result that could be one of the top ones */
export function Choice({ block, grip, drag, onTake }: Row & { onTake: () => void }) {
  const ui = useUi();
  return (
    <Shell id={block.id} grip={grip} drag={drag}>
      <div className="min-w-0 flex-1">
        <button type="button" onClick={() => ui.openResult(block.id)} className="press -m-2 w-[calc(100%+1rem)] cursor-[inherit] rounded-control p-2 text-left hover:bg-subtle">
          <span dir="auto" className="line-clamp-4 text-body font-medium text-pretty wrap-anywhere">{nameOfBlock(block)}</span>
          <Why block={block} />
        </button>
      </div>
      <Button size="sm" variant="secondary" aria-label={`Choose ${nameOfBlock(block)}`} onClick={onTake}>
        Choose
      </Button>
    </Shell>
  );
}

const Why = ({ block }: { block: Block }) => (
  <>
    <span dir="auto" className="mt-0.5 line-clamp-4 text-label text-pretty wrap-anywhere text-muted">{block.purpose || "Why is it a must? Open it and say so."}</span>
    <span className="mt-1.5 flex">
      <CategoryLabel id={block.categoryId} />
    </span>
  </>
);
