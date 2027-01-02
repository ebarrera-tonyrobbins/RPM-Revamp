"use client";

import { useState, type ReactNode } from "react";
import { CategoryLabel } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { IconButton } from "@/components/ui/icon-button";
import { capture } from "@/lib/data/actions";
import { newCategory } from "@/lib/data/make";
import { categoriesOf, colorOf, nextColor, weekThoughts } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Category, Item, Outcome } from "@/lib/data/types";
import { today } from "@/lib/dates";
import { LIFE_AREAS } from "@/lib/grouping";
import { Catch } from "./catch";
import { focusOn } from "../hours/focus";

const and = (some: string[]) => new Intl.ListFormat("en-US").format(some);
const words = (items: Item[]) => items.map((item) => item.text.trim()).filter(Boolean);
/** What they already got isn't ahead of them anymore */
const ahead = (outcomes: Outcome[]) => outcomes.filter((one) => !one.gotOn);

/** Stage 2. Every part of life in the person's own words, with one open line for whatever comes to mind. */
export function Categories() {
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
              <OneCategory key={category.id} category={category} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function OneCategory({ category }: { category: Category }) {
  const data = useData();
  const roles = words(category.roles);
  const year = words(ahead(category.oneYear));
  const quarter = words(ahead(category.ninetyDays));
  const line = `catch-${category.id}`;
  const mine = weekThoughts(data, today()).filter((thought) => thought.categoryId === category.id).reverse();
  const keep = (text: string) => update((draft) => capture(draft, [text], null, category.id));
  const remove = (id: string) => {
    update((draft) => void (draft.thoughts = draft.thoughts.filter((one) => one.id !== id)), "Taken out");
    focusOn(line);
  };
  const write = (key: "vision" | "purpose") => (text: string) => update((draft) => void Object.assign(draft.categories.find((one) => one.id === category.id)!, { [key]: text }), { merge: `${key}-${category.id}` });
  return (
    <li className={`${colorOf(data, category.id)} border-b border-line pt-5 pb-3`}>
      <CategoryLabel id={category.id} className="text-label" />
      <div className="mt-1 text-heading font-medium tracking-tight text-pretty">
        <InlineText lines label={`${category.name}: what do I want here?`} placeholder="What do I want here?" value={category.vision} onChange={write("vision")} />
      </div>
      {/* Its why comes up once there's something to have a why for */}
      {(category.vision || category.purpose) && (
        <div className="text-body text-pretty text-muted">
          <InlineText lines label={`${category.name}: why do I want it?`} placeholder="Why do I want it?" value={category.purpose} onChange={write("purpose")} />
        </div>
      )}
      {(roles.length > 0 || year.length > 0 || quarter.length > 0) && (
        <div className="mt-3 flex flex-col gap-x-10 gap-y-2 text-label text-pretty wrap-anywhere md:flex-row">
          {roles.length > 0 && <Beside name="I'm being">{and(roles)}</Beside>}
          {year.length > 0 && <Beside name="In a year">{year.join(". ")}</Beside>}
          {quarter.length > 0 && <Beside name="In 90 days">{quarter.join(". ")}</Beside>}
        </div>
      )}
      <div className="mt-2">
        {mine.length > 0 && (
          <ul aria-label={`Captured for ${category.name}`}>
            {mine.map((thought) => (
              <li key={thought.id} className="settle flex min-h-9 items-center gap-2.5">
                <span className="min-w-0 flex-1 pl-6 wrap-anywhere">
                  {thought.text} <span className="text-label whitespace-nowrap text-muted">is waiting in Gather</span>
                </span>
                <IconButton size="sm" label={`Take out: ${thought.text}`} icon={<Icon name="close" size={14} />} onClick={() => remove(thought.id)} />
              </li>
            ))}
          </ul>
        )}
        <Catch id={line} draft={`category-${category.id}`} label={`${category.name}: what needs to happen now?`} placeholder={mine.length ? "What else?" : "What needs to happen now?"} onKeep={keep} />
      </div>
    </li>
  );
}

const Beside = ({ name, children }: { name: string; children: ReactNode }) => (
  <p className="min-w-0 md:flex-1">
    <span className="text-muted">{name}</span> <span className="md:block">{children}</span>
  </p>
);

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
        {left.map((area, i) => (
          <li key={area.name}>
            <button
              type="button"
              id={`area-${i}`}
              onClick={() => {
                update((draft) => {
                  const taken = draft.categories.some((one) => one.color === area.color && !one.archived);
                  draft.categories.push(newCategory({ name: area.name, area: area.area, color: taken ? nextColor(draft) : area.color }));
                });
                // The next one takes its place. After the last one, the list of categories is what's there.
                focusOn(`area-${i}`, `area-${i - 1}`, () => document.querySelector<HTMLElement>("#main h2"));
              }}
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
