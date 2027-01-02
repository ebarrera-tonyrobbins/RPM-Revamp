"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import type { Drag } from "@/components/shared/use-drag";
import { useToday } from "@/components/shared/use-now";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { update, useData } from "@/lib/data/store";
import type { Category } from "@/lib/data/types";
import { aliveIn, edit, isBare, nameOfPart, quietLately, remove } from "./parts";

/** One part of life in its own color. The colors run into each other, because it's one life. */
export function Band({ id, color, drag, grip, children }: { id: string; color: string; drag?: Drag | null; grip?: object; children: ReactNode }) {
  return (
    <li data-drop={id} {...grip} className={`life-${color} group relative ${drag ? "z-50" : ""}`}>
      <div
        data-glide={drag ? undefined : id}
        className={`relative grid gap-x-10 gap-y-5 px-5 py-7 md:grid-cols-[minmax(0,1fr)_15rem] md:px-10 md:py-9 ${drag ? "lifted rounded-card bg-life-soft" : ""}`}
        style={drag ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : undefined}
      >
        {children}
      </div>
    </li>
  );
}

export function Part({ category, at, of, onPlace, onRename }: { category: Category; at: number; of: number; onPlace: (to: number, area?: Category["area"]) => void; onRename: () => void }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const name = nameOfPart(category);
  const line = category.vision.trim() || category.purpose.trim();
  const alive = aliveIn(data, category, now);
  const other = category.area === "Personal" ? "Professional" : "Personal";
  const keys = (e: KeyboardEvent) => {
    const to = e.key === "ArrowUp" ? at - 1 : e.key === "ArrowDown" ? at + 1 : -1;
    if (to < 0 || to >= of) return;
    e.preventDefault();
    onPlace(to);
  };

  return (
    <>
      <div className="min-w-0">
        <h3 className="text-[24px] leading-[30px] font-medium tracking-tight text-pretty wrap-anywhere text-life-ink max-md:pr-10 md:text-[28px] md:leading-[35px]">
          {/* The whole band opens it */}
          <button id={`part-${category.id}`} type="button" aria-describedby="part-keys" onKeyDown={keys} onClick={() => ui.go(`/life/${category.id}`)} className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-(--aui-focus)">
            {name}
          </button>
        </h3>
        <p className={`mt-2 line-clamp-4 text-title text-pretty wrap-anywhere ${line ? "" : "text-ink/75"}`}>{line || "What do I want it to look like?"}</p>
      </div>
      <div className="min-w-0 md:pt-2 md:pr-8">
        {alive && (
          <>
            <p className="text-caption text-ink/75">{alive.when}</p>
            {alive.blockId ? (
              <button type="button" onClick={() => ui.openResult(alive.blockId!)} className="press relative -mx-2 -my-1 mt-0 block w-[calc(100%+1rem)] cursor-pointer rounded-control px-2 py-1 text-left hover:bg-surface/60">
                <span className="line-clamp-3 text-label font-medium text-pretty wrap-anywhere">{alive.text}</span>
                <span className="mt-0.5 line-clamp-3 text-label text-pretty wrap-anywhere text-ink/75">{alive.why || "Why is it a must? Open it and say so."}</span>
              </button>
            ) : (
              <p className="mt-1 line-clamp-3 text-label font-medium text-pretty wrap-anywhere">{alive.text}</p>
            )}
            {alive.more > 0 && <p className="mt-1.5 text-caption text-ink/75">And {alive.more} more</p>}
          </>
        )}
        {quietLately(data, category.id, now) && <p className={`text-label text-ink/75 ${alive ? "mt-2" : ""}`}>Nothing planned here lately</p>}
      </div>
      <div className="absolute top-6.5 right-3 md:top-9.5 md:right-5">
        <DropdownMenu
          align="end"
          aria-label={`More for ${name}`}
          items={[
            { label: "Rename", onSelect: onRename },
            { label: "Move up", divider: true, disabled: at === 0, onSelect: () => onPlace(at - 1) },
            { label: "Move down", disabled: at === of - 1, onSelect: () => onPlace(at + 1) },
            { label: `Move to ${other}`, onSelect: () => onPlace(Infinity, other) },
            isBare(data, category)
              ? { label: "Delete", danger: true, divider: true, onSelect: () => update((draft) => remove(draft, category.id), `${name} is deleted`) }
              : { label: "Put it away", description: "Nothing in it is lost", divider: true, onSelect: () => update((draft) => edit(draft, category.id, { archived: true }), `${name} is put away`) },
          ]}
          trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${name}`} title="More" icon={<Icon name="more" />} />}
        />
      </div>
    </>
  );
}
