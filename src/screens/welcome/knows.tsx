"use client";

import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { InlineText, SectionTitle } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { newCategory } from "@/lib/data/make";
import { categoriesOf, nextColor } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import { LIFE_COLORS, type Category, type Data } from "@/lib/data/types";
import { areaOf, LIFE_AREAS } from "@/lib/grouping";

/** For people who already live with RPM: no lesson. Their plans, their categories, and straight to the week. */
export function Knows() {
  const data = useData();
  const ui = useUi();
  const mine = categoriesOf(data);
  const open = data.blocks.filter((block) => !block.achievedOn).length;
  const go = (path: string) => {
    update((draft) => void Object.assign(draft, { welcomed: true, knowsRpm: true }));
    ui.go(path);
  };
  return (
    <div className="mx-auto max-w-[52rem] px-5 pt-28 pb-28 md:px-8 md:pt-36">
      <h1 className="text-display font-medium tracking-tight text-balance">Good. Let&apos;s plan your week.</h1>
      <p className="mt-3 max-w-[36rem] text-title text-pretty text-muted">Results, purposes, musts and Block Time work the way you know them.</p>

      <section className="mt-12 md:mt-16">
        <SectionTitle>Your plans</SectionTitle>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="max-w-[30rem] text-body text-pretty text-muted">{open ? `${open} ${open === 1 ? "Result is" : "Results are"} here.` : "Bring them over from the RPM app. You see everything first, and nothing is added until you say so."}</p>
          <Button variant="secondary" icon={<Icon name="upload" />} onClick={() => ui.go("/import")}>
            {open ? "Bring in more" : "Bring in my plans"}
          </Button>
        </div>
      </section>

      <section className="mt-10 md:mt-14">
        <SectionTitle>Your categories</SectionTitle>
        <p className="text-body text-pretty text-muted">Use the names that make you want to open them. Vision, purpose and roles have their place in My Life.</p>
        <Categories mine={mine} />
      </section>

      <div className="mt-12 flex flex-wrap items-center gap-2 max-md:flex-col max-md:items-stretch">
        <Button size="lg" onClick={() => go("/week/plan")}>
          Plan my week
        </Button>
        <Button size="lg" variant="ghost" onClick={() => go("/today")}>
          Go to Today
        </Button>
      </div>
    </div>
  );
}

function Categories({ mine }: { mine: Category[] }) {
  const [name, setName] = useState("");
  const have = new Set(mine.map((one) => one.name));
  const left = LIFE_AREAS.filter((area) => !have.has(area.name));
  const edit = (id: string, next: Partial<Category>, merge?: string) => update((draft) => void Object.assign(draft.categories.find((one) => one.id === id)!, next), { merge: merge && `${merge}-${id}` });
  const add = (draft: Data, next: Partial<Category>) => {
    const free = next.color && !draft.categories.some((one) => one.color === next.color);
    draft.categories.push(newCategory({ ...next, color: free ? next.color : nextColor(draft) }));
  };
  const keep = () => {
    if (name.trim()) update((draft) => add(draft, { name: name.trim(), color: areaOf(name)?.color }));
    setName("");
  };
  return (
    <div className="mt-4">
      <ul>
        {mine.map((one) => (
          <li key={one.id} className={`life-${one.color} settle flex min-h-13 items-center gap-2 border-b border-line py-1`}>
            <DropdownMenu
              aria-label={`Color of ${one.name}`}
              title="Its color"
              items={LIFE_COLORS.map((color) => ({
                label: color[0].toUpperCase() + color.slice(1),
                icon: <span className={`life-${color} block size-3 rounded-full bg-(--life-ink)`} />,
                checked: color === one.color,
                onSelect: () => edit(one.id, { color }),
              }))}
              trigger={({ triggerProps }) => (
                <button type="button" {...triggerProps} aria-label={`Color of ${one.name || "this category"}: ${one.color}`} className="press -ml-3 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-subtle">
                  <span className="size-3.5 rounded-full bg-life-ink" />
                </button>
              )}
            />
            <div className="min-w-0 flex-1 text-title">
              <InlineText label="Category" placeholder="Name this category" value={one.name} onChange={(next) => edit(one.id, { name: next }, "name")} />
            </div>
            <IconButton size="sm" label={`Take out ${one.name || "this category"}`} title="Take out" icon={<Icon name="close" size={14} />} onClick={() => update((draft) => void (draft.categories = draft.categories.filter((other) => other.id !== one.id)), `${one.name || "The category"} taken out`)} />
          </li>
        ))}
        <li className="flex min-h-13 items-center gap-2 border-b border-line py-1">
          <Icon name="plus" className="mr-3 shrink-0 text-muted" />
          <div className="min-w-0 flex-1 text-title" onBlur={keep}>
            <InlineText stay label="Add a category" placeholder="Add a category" value={name} onChange={setName} onDone={keep} />
          </div>
        </li>
      </ul>
      {left.length > 0 && (
        <ul aria-label="Common ones" className="mt-4 flex flex-wrap gap-2">
          {left.map((area) => (
            <li key={area.name}>
              <button type="button" onClick={() => update((draft) => add(draft, { name: area.name, area: area.area, color: area.color }))} className={`life-${area.color} press flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-life-soft px-4 text-label text-life-ink md:min-h-9`}>
                <Icon name="plus" size={12} />
                {area.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
