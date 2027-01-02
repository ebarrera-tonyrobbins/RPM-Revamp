"use client";

import { useId, useState } from "react";
import { Dot } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { InlineText, SectionTitle } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { DropdownMenu, type DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { nameOfBlock } from "@/lib/data/select";
import { LIFE_COLORS, type Category, type LifeColor } from "@/lib/data/types";
import { NO_CATEGORY, type CategoryChoice, type One } from "@/lib/transfer";
import { Inside, insideOf } from "./inside";
import type { Seen } from "./use-file";
import { count, listed, many } from "./words";

const dot = (color: LifeColor) => (
  <span className={`life-${color}`}>
    <span className="block size-2.5 rounded-full bg-life-ink" />
  </span>
);

/** The parts of their life, in their own words. Each can be renamed, joined with another one or left in the file. */
export function Parts({ seen }: { seen: Seen }) {
  const { lists } = seen.sorted;
  // What's already here only shows when something new belongs to it
  const shown = lists.categories.filter((one) => one.fate === "new" || seen.next.sum.parts.has(one.item.id) || insideOf(seen, one.item.id).some((inside) => inside.place !== "stays"));
  const active = shown.filter((one) => !one.item.archived);
  const away = shown.filter((one) => one.item.archived);
  if (!shown.length) return null;
  return (
    <section>
      <SectionTitle>Your categories</SectionTitle>
      <ul>
        {[...active, ...away].map((one) => (
          <Part key={one.key} one={one} seen={seen} />
        ))}
      </ul>
    </section>
  );
}

function Part({ one, seen }: { one: One<"categories">; seen: Seen }) {
  const [open, setOpen] = useState(false);
  const uid = useId();
  const { sorted, next, choices, change } = seen;
  const { item } = one;
  const choice = choices.categories[item.id] ?? {};
  const isNew = one.fate === "new";
  const nameOf = (other: One<"categories">) => (choices.categories[other.item.id]?.name ?? other.item.name) || "A category without a name";
  const name = nameOf(one);
  const here = sorted.base.categories.filter((other) => !other.archived);
  const others = sorted.lists.categories.filter((other) => other !== one && other.fate === "new" && !choices.categories[other.item.id]?.to && !choices.categories[other.item.id]?.out);
  const target: Pick<Category, "name" | "color"> | undefined = choice.to?.startsWith("file:")
    ? others.filter((other) => `file:${other.item.id}` === choice.to).map((other) => ({ name: nameOf(other), color: choices.categories[other.item.id]?.color ?? other.item.color }))[0]
    : here.find((other) => other.id === choice.to);
  const current = one.here ? sorted.base.categories.find((other) => other.id === one.here) : undefined;
  const color = target?.color ?? current?.color ?? choice.color ?? item.color;
  const set = (to: CategoryChoice) => change((draft) => void (draft.categories[item.id] = { ...draft.categories[item.id], ...to }));
  /** Nothing can join this one while it joins another */
  const joined = Object.values(choices.categories).some((other) => other.to === `file:${item.id}`);

  const parts = next.sum.parts.get(item.id) ?? { open: 0, aside: 0, projects: 0, wins: 0 };
  const inside = insideOf(seen, item.id);
  const ready = inside.filter((other): other is One<"blocks"> => other.kind === "blocks" && (choices.blocks[other.item.id] ?? other.place) === "open");
  const coming = listed([
    parts.open > 0 && `${many(parts.open, "Result")} ready`,
    parts.projects > 0 && many(parts.projects, "project"),
    parts.aside > 0 && `${count(parts.aside)} set aside`,
    parts.wins > 0 && `${count(parts.wins)} for your Journal`,
  ]);

  if (choice.out)
    return (
      <li className="flex items-center gap-3 border-b border-line py-3">
        <p className="min-w-0 flex-1 text-body wrap-anywhere text-muted">{name} stays in your file, with everything in it.</p>
        <Button size="sm" variant="secondary" aria-label={`Bring ${name} too`} onClick={() => set({ out: false })}>
          Bring it
        </Button>
      </li>
    );

  const join: DropdownMenuItem[] = [
    ...here.map((other) => ({ label: other.name || "A category without a name", icon: dot(other.color), checked: choice.to === other.id, onSelect: () => set({ to: other.id }) })),
    ...others.map((other) => ({ label: nameOf(other), icon: dot(choices.categories[other.item.id]?.color ?? other.item.color), checked: choice.to === `file:${other.item.id}`, onSelect: () => set({ to: `file:${other.item.id}` }) })),
  ];
  return (
    <li className={`life-${color} border-b border-line py-4 md:py-5`}>
      <div className="flex items-start gap-1">
        {isNew && !target ? (
          <DropdownMenu
            title="Its color"
            aria-label={`Color of ${name}`}
            items={LIFE_COLORS.map((one) => ({ label: one[0].toUpperCase() + one.slice(1), icon: dot(one), checked: one === color, onSelect: () => set({ color: one }) }))}
            trigger={({ triggerProps }) => (
              <button type="button" {...triggerProps} aria-label={`Color of ${name}: ${color}`} title="Its color" className="press -ml-4 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-subtle">
                <span className="size-3 rounded-full bg-life-ink" />
              </button>
            )}
          />
        ) : (
          <span className="-ml-4 flex size-11 shrink-0 items-center justify-center">
            <Dot className="size-3!" />
          </span>
        )}
        <div className="min-w-0 flex-1 pt-1.5 md:pt-1">
          {isNew && !target ? (
            <h3 className="text-heading font-medium tracking-tight text-life-ink">
              <InlineText label={`Name of ${item.name || "this category"}`} placeholder="Name this category" value={choice.name ?? item.name} onChange={(name) => set({ name })} />
            </h3>
          ) : (
            <h3 dir="auto" className="py-0.5 text-heading font-medium tracking-tight text-pretty wrap-anywhere text-life-ink">{target?.name || current?.name || name}</h3>
          )}
          {target && (
            <p className="text-label text-pretty text-muted">
              {target.name.trim().toLowerCase() === name.trim().toLowerCase() ? "You have this one already, so they become one." : `${name} becomes part of it.`} Your own words there stay.
            </p>
          )}
          {item.id === NO_CATEGORY && !target && <p className="text-label text-pretty text-muted">These came without a category. Give this a name, or join it with another.</p>}
          {!open && ready.length > 0 && (
            <ul className="mt-1 flex max-w-[38rem] flex-col gap-1">
              {ready.slice(0, 2).map((result) => (
                <li dir="auto" key={result.key} className="line-clamp-2 text-body text-pretty wrap-anywhere">
                  {nameOfBlock(result.item)}
                </li>
              ))}
            </ul>
          )}
          {(open || !ready.length) && !target && item.vision && <p dir="auto" className="mt-0.5 line-clamp-4 max-w-[38rem] text-body text-pretty wrap-anywhere text-muted">{item.vision}</p>}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={uid}
            disabled={!inside.length}
            onClick={() => setOpen(!open)}
            className="press -mx-2 flex min-h-11 items-center gap-1.5 rounded-control px-2 text-left text-label text-muted enabled:cursor-pointer enabled:hover:bg-subtle enabled:hover:text-ink md:min-h-9"
          >
            <span className="sr-only">{name}: </span>
            {item.archived && "Put away. "}
            {coming || (inside.length ? "Nothing in it is coming along" : current ? "Already here" : "Only the category itself")}
            {inside.length > 0 && <Icon name="down" size={12} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />}
          </button>
        </div>
        {isNew && (
          <DropdownMenu
            align="end"
            aria-label={`More for ${name}`}
            items={[
              ...(target ? [{ label: "Keep it on its own", onSelect: () => set({ to: undefined }) }] : []),
              ...(join.length && !joined ? [{ label: target ? "Join another one" : "Join with another one", submenu: join }] : []),
              { label: "Leave it out", description: "It stays in your file, with everything in it", onSelect: () => set({ out: true }) },
            ]}
            trigger={({ triggerProps }) => <IconButton {...triggerProps} label={`More for ${name}`} title="More" icon={<Icon name="more" />} />}
          />
        )}
      </div>
      {open && (
        <div id={uid} className="settle md:pl-8">
          <Inside key={item.id} list={inside} seen={seen} />
        </div>
      )}
    </li>
  );
}
