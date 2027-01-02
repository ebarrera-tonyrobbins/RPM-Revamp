"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/shared/icon";
import { useSettle } from "@/components/shared/motion";
import { InlineText } from "@/components/shared/text";
import { useDrag } from "@/components/shared/use-drag";
import { DropdownMenu, type DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { newId } from "@/lib/data/make";
import { quietly, update } from "@/lib/data/store";
import type { Category, Item, Outcome } from "@/lib/data/types";
import { edit } from "./parts";

export type ListPart = "roles" | "thrive" | "resources" | "oneYear" | "ninetyDays";

/**
 * A short list that reads like words on a page and is changed right there. Enter adds the next line, an emptied line goes away.
 * A new line is only saved once it has a letter in it.
 */
export function Lines({
  category,
  part,
  one,
  where,
  question,
  add,
  most,
  numbered,
  flow,
  className,
  more,
  under,
  typed,
}: {
  category: Category;
  part: ListPart;
  /** What one of them is called: "Role" */
  one: string;
  /** Which list this is, when two have lines with the same name: "in a year" */
  where?: string;
  /** The course's question, which starts an empty list */
  question: string;
  /** The full name of the button that adds one */
  add: string;
  most?: number;
  numbered?: boolean;
  /** Side by side, like words, instead of under each other */
  flow?: boolean;
  className: string;
  /** Extra things one line can do */
  more?: (item: Outcome) => DropdownMenuItem[];
  /** A quiet note under one line */
  under?: (item: Outcome) => ReactNode;
  /** What else one line should remember when its words change */
  typed?: (item: Outcome) => Partial<Outcome>;
}) {
  const uid = useId();
  const box = useRef<HTMLElement>(null);
  const before = useRef("");
  const [blank, setBlank] = useState<{ id: string; at: number } | null>(null);
  const items: Outcome[] = category[part];
  const fresh = blank && !items.some((item) => item.id === blank.id);
  const shown = fresh ? items.toSpliced(blank.at, 0, { id: blank.id, text: "" }) : items;
  const room = most === undefined || items.length < most;

  const write = (next: Item[], options?: Parameters<typeof update>[1]) => update((draft) => edit(draft, category.id, { [part]: next }), options);
  const field = (id: string) => document.getElementById(`${uid}-${id}`) as HTMLTextAreaElement | null;
  const start = (at = items.length) => {
    const id = newId();
    flushSync(() => setBlank({ id, at }));
    field(id)?.focus();
  };
  const type = (item: Item, text: string) =>
    write(
      shown.map((other) => (other.id === item.id ? { ...other, ...typed?.(item), text } : other)),
      { merge: `${part}-${item.id}` },
    );
  const drop = (item: Item, text = item.text) => {
    // Undo should bring back the words it had
    if (text !== item.text) quietly((draft) => edit(draft, category.id, { [part]: items.map((other) => (other.id === item.id ? { ...other, text } : other)) }));
    update((draft) => edit(draft, category.id, { [part]: items.filter((other) => other.id !== item.id) }), `${one} removed`);
  };
  const leave = (item: Item) => {
    if (blank?.id === item.id) setBlank(null);
    if (item.text.trim() || !items.includes(item)) return;
    if (before.current.trim()) drop(item, before.current);
    else quietly((draft) => edit(draft, category.id, { [part]: items.filter((other) => other.id !== item.id) }));
  };
  const keys = (e: KeyboardEvent, item: Item, at: number) => {
    const last = shown[at - 1];
    if (e.key !== "Backspace" || item.text || !last || !(e.target instanceof HTMLTextAreaElement)) return;
    e.preventDefault();
    const end = field(last.id);
    end?.focus();
    end?.setSelectionRange(end.value.length, end.value.length);
  };
  const move = (item: Item, to: number) => write(items.filter((other) => other.id !== item.id).toSpliced(to, 0, item));

  const land = useSettle(box, items.map((item) => item.id).join());
  const { drag, handle } = useDrag({
    onDrop: (at) => {
      land(at);
      const item = items.find((other) => other.id === at.id);
      const to = items.findIndex((other) => other.id === at.over);
      if (item && to >= 0 && at.over !== at.id) move(item, to);
    },
  });

  const words = (item: Item, i: number, look: string) => (
    <InlineText
      id={`${uid}-${item.id}`}
      label={`${one} ${i + 1}${where ? ` ${where}` : ""}`}
      placeholder={one}
      value={item.text}
      onChange={(text) => type(item, text)}
      onDone={() => item.text.trim() && room && start(i + 1)}
      className={look}
    />
  );

  if (!shown.length)
    return (
      <button type="button" onClick={() => start(0)} className="press -mx-2 -my-2.5 flex min-h-11 cursor-pointer items-start gap-2.5 rounded-control px-2 py-2.5 text-left text-body text-pretty text-muted hover:bg-subtle hover:text-ink">
        <span className="flex h-6 items-center">
          <Icon name="plus" size={14} />
        </span>
        {question}
      </button>
    );

  const List = numbered ? "ol" : "ul";
  return (
    <div className={flow ? "-mt-2 thumb:-mt-1 flex flex-wrap items-center" : numbered ? "-mt-2.5" : "-mt-2"}>
      <List ref={box as never} className={flow ? "contents" : "flex flex-col"}>
        {shown.map((item, i) => {
          const name = item.text || one.toLowerCase();
          const lifted = drag?.id === item.id;
          const common = { onFocus: (e: { target: EventTarget }) => e.target instanceof HTMLTextAreaElement && (before.current = item.text), onKeyDown: (e: KeyboardEvent) => keys(e, item, i), onBlur: (e: { target: EventTarget }) => e.target instanceof HTMLTextAreaElement && leave(item) };
          if (flow)
            return (
              <li key={item.id} {...common} className="group flex max-w-full items-center thumb:min-h-11">
                {/* As wide as its words, not as wide as an empty field */}
                {words(item, i, `${className} min-w-0 [&>textarea]:w-0 [&>textarea]:min-w-full!`)}
                <span className="-mr-2 ml-0.5 opacity-0 group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100 pointer-coarse:pointer-events-none pointer-coarse:group-focus-within:pointer-events-auto">
                  <IconButton size="sm" label={`Remove ${name}`} icon={<Icon name="close" size={12} />} onMouseDown={(e) => e.preventDefault()} onClick={() => drop(item)} />
                </span>
              </li>
            );
          return (
            <li
              key={item.id}
              {...common}
              data-drop={item.id}
              data-glide={lifted ? undefined : item.id}
              className={`group relative flex items-start gap-2 ${lifted ? "lifted rounded-control bg-surface" : ""}`}
              style={lifted ? { transform: `translateY(${drag.dy}px)` } : undefined}
            >
              <span {...handle(item.id)} aria-hidden="true" className="absolute top-1 -left-8 hidden h-9 w-6 cursor-grab items-center justify-center rounded-small text-muted opacity-0 group-hover:opacity-100 pointer-fine:flex">
                <Icon name="grip" />
              </span>
              {numbered && <span className="w-5 shrink-0 py-2 text-heading text-life-ink tabular-nums">{i + 1}</span>}
              <div className="min-w-0 flex-1 py-1.5 thumb:py-2">
                {words(item, i, `${className} ${item.gotOn ? "text-muted" : ""}`)}
                {under?.(item)}
              </div>
              <DropdownMenu
                align="end"
                aria-label={`More for ${name}`}
                className={`pt-1.5 ${more ? "" : "pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100"}`}
                items={[
                  ...(item.text.trim() ? (more?.(item) ?? []) : []),
                  { label: "Move up", divider: Boolean(more), disabled: i === 0, onSelect: () => move(item, i - 1) },
                  { label: "Move down", disabled: i === shown.length - 1, onSelect: () => move(item, i + 1) },
                  { label: "Remove", danger: true, divider: true, onSelect: () => drop(item) },
                ]}
                trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${name}`} title="More" icon={<Icon name="more" />} />}
              />
            </li>
          );
        })}
      </List>
      {room && !fresh && (
        <button type="button" aria-label={add} onClick={() => start()} className={`press -mx-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink ${flow ? "ml-0" : "-mb-3"}`}>
          <Icon name="plus" size={14} />
          Add
        </button>
      )}
    </div>
  );
}
