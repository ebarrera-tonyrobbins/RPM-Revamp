"use client";

import { useState } from "react";
import { CategoryLabel } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { IconButton } from "@/components/ui/icon-button";
import { capture } from "@/lib/data/actions";
import { newCategory } from "@/lib/data/make";
import { categoriesOf, colorOf, nextColor } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Category, Item } from "@/lib/data/types";
import { LIFE_AREAS } from "@/lib/grouping";
import { Catch } from "./catch";
import type { PartProps } from "./parts";

const and = (some: string[]) => new Intl.ListFormat("en-US").format(some);
const words = (items: Item[]) => items.map((item) => item.text.trim()).filter(Boolean);

/** Stage 2. Every part of life in the person's own words, with one open line for whatever comes to mind. */
export function Categories({ caught, onCatch }: PartProps) {
  const data = useData();
  const categories = categoriesOf(data);
  const [starting] = useState(!categories.length);
  const areas = (["Personal", "Professional"] as const).map((area) => categories.filter((one) => one.area === area)).filter((some) => some.length);
  return (
    <div>
      {starting && <FirstCategories />}
      {areas.map((some) => (
        <section key={some[0].area} aria-label={some[0].area} className="mt-6 first:mt-0">
          {areas.length > 1 && <h3 className="pb-1 text-label text-muted">{some[0].area}</h3>}
          <ul>
            {some.map((category) => (
              <OneCategory key={category.id} category={category} caught={caught} onCatch={onCatch} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function OneCategory({ category, caught, onCatch }: { category: Category } & Pick<PartProps, "caught" | "onCatch">) {
  const data = useData();
  const roles = words(category.roles);
  const outcomes = words(category.ninetyDays);
  const mine = data.thoughts.filter((thought) => caught[thought.id] === category.id).reverse();
  // Their vision for it, or the purpose when that's what they wrote
  const key = !category.vision && category.purpose ? "purpose" : "vision";
  const keep = (text: string) => {
    let id = "";
    update((draft) => {
      capture(draft, [text]);
      id = draft.thoughts[0].id;
    });
    onCatch(id, category.id);
  };
  return (
    <li className={`${colorOf(data, category.id)} border-b border-line pt-5 pb-3`}>
      <CategoryLabel id={category.id} className="text-label" />
      <div className="mt-1 text-heading font-medium tracking-tight text-pretty">
        <InlineText
          label={`${category.name}: what do I want here?`}
          placeholder="What do I want here?"
          value={category[key]}
          onChange={(text) => update((draft) => void Object.assign(draft.categories.find((one) => one.id === category.id)!, { [key]: text }), { merge: `${key}-${category.id}` })}
        />
      </div>
      {(roles.length > 0 || outcomes.length > 0) && (
        <p className="mt-1 text-label text-pretty wrap-anywhere text-muted">
          {roles.length > 0 && <>I&apos;m being {and(roles)}. </>}
          {outcomes.length > 0 && <>In 90 days: {and(outcomes)}.</>}
        </p>
      )}
      <div className="mt-2">
        {mine.length > 0 && (
          <ul aria-label={`Captured for ${category.name}`}>
            {mine.map((thought) => (
              <li key={thought.id} className="settle flex min-h-9 items-center gap-2.5">
                <span className="min-w-0 flex-1 pl-6 wrap-anywhere">
                  {thought.text} <span className="text-label whitespace-nowrap text-muted">is waiting in Gather</span>
                </span>
                <IconButton size="sm" label={`Take out: ${thought.text}`} icon={<Icon name="close" size={14} />} onClick={() => update((draft) => void (draft.thoughts = draft.thoughts.filter((one) => one.id !== thought.id)), "Taken out")} />
              </li>
            ))}
          </ul>
        )}
        <Catch label={`${category.name}: what needs to happen now?`} placeholder={mine.length ? "What else?" : "What needs to happen now?"} onKeep={keep} />
      </div>
    </li>
  );
}

/** Nobody has to set up their life before planning a first week. One tap each, and the names can change later. */
function FirstCategories() {
  const data = useData();
  const have = new Set(categoriesOf(data).map((one) => one.name));
  const left = LIFE_AREAS.filter((area) => !have.has(area.name));
  if (!left.length) return null;
  return (
    <div className="pb-4">
      <p className="text-body text-pretty text-muted">Which parts of your life matter to you? Pick a few. You can name them your own way later, in My Life.</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {left.map((area) => (
          <li key={area.name}>
            <button
              type="button"
              onClick={() =>
                update((draft) => {
                  const taken = draft.categories.some((one) => one.color === area.color && !one.archived);
                  draft.categories.push(newCategory({ name: area.name, area: area.area, color: taken ? nextColor(draft) : area.color }));
                })
              }
              className={`life-${area.color} press flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-life-soft px-4 text-body text-life-ink`}
            >
              <Icon name="plus" size={12} />
              {area.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
