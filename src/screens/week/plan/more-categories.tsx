"use client";

import { useLayoutEffect, useRef } from "react";
import { Fold } from "@/components/shared/fold";
import { Icon } from "@/components/shared/icon";
import { newId } from "@/lib/data/make";
import { weekThoughts } from "@/lib/data/select";
import { say, update, useData } from "@/lib/data/store";
import type { Category, Data, LifeColor } from "@/lib/data/types";
import { today } from "@/lib/dates";
import { areaOf } from "@/lib/grouping";
import { bringBack } from "@/screens/life/changes";
import { startsFor } from "@/screens/life/names";
import { nameIt } from "@/screens/life/parts";
import { focusOn } from "../hours/focus";
import { Catch } from "./catch";

/** With this many, someone has thought about their life already, and the rest is one line */
const SETTLED = 4;

/** Common parts of life they don't have, the ones their waiting thoughts sound like first. One they put away stays away. */
function offered(data: Data) {
  const sounds = weekThoughts(data, today()).flatMap((thought) => (thought.categoryId ? [] : (areaOf(thought.text)?.name ?? [])));
  const count = (name: string) => sounds.filter((one) => one === name).length;
  // Work starts as one part. Once it's there, the others that belong to work come up.
  const work = startsFor("Professional", data.categories);
  const career = work.filter((one) => one.name === "Career");
  const all = [...startsFor("Personal", data.categories), ...(career.length ? career : work)].sort((a, b) => count(b.name) - count(a.name));
  // "Me" catches whatever fits nowhere else, so it isn't worth pointing out
  return { all, heard: all.filter((one) => count(one.name) && one.name !== "Me").map((one) => one.name) };
}

/** Parts of life to add while planning: a few common ones, or a name of their own. Nobody has to set up their life first. */
export function MoreCategories({ first }: { /** There was nothing here yet when they came */ first?: boolean }) {
  const data = useData();
  const box = useRef<HTMLDivElement>(null);
  const stay = useStay(box);
  const { all, heard } = offered(data);
  const mine = data.categories.filter((one) => !one.archived).length;

  const add = (name: string, area: Category["area"], color?: LifeColor) => {
    const there = data.categories.find((one) => one.name.trim().toLowerCase() === name.toLowerCase());
    if (there && !there.archived) return say(`${there.name} is already here`);
    if (!first) stay();
    update((draft) => (there ? bringBack(draft, there.id) : nameIt(draft, newId(), name, area, color)), there ? `${there.name} is back` : `${name} added`);
  };
  const ways = (
    <div>
      {all.length > 0 && (
        <ul aria-label="Common parts of life" className="flex flex-wrap gap-2">
          {all.map((one, i) => (
            <li key={one.name}>
              <button
                type="button"
                id={`area-${i}`}
                onClick={() => {
                  add(one.name, one.area, one.color);
                  // The next one takes its place, and after the last one there's still the open line
                  focusOn(`area-${i}`, `area-${i - 1}`, "own-category");
                }}
                className={`life-${one.color} press flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 ${first ? "bg-life-soft text-body text-life-ink" : "border border-line text-label text-muted hover:bg-subtle hover:text-ink md:min-h-9 md:px-3.5"}`}
              >
                <Icon name="plus" size={12} className="text-life-ink" />
                {one.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 text-muted">
        <Catch
          id="own-category"
          draft="own-category"
          label="A part of life with a name of your own"
          placeholder="A name of your own"
          onKeep={(name) => {
            const like = areaOf(name);
            add(name, like?.area ?? "Personal", like?.color);
          }}
        />
      </div>
    </div>
  );

  if (first)
    return (
      <div className="pb-4">
        <p className="mb-4 text-body text-pretty text-muted">Which parts of your life matter to you? Pick a few. You can name them your own way later, in My Life.</p>
        {ways}
      </div>
    );
  return (
    <div ref={box} className="mt-4">
      {mine < SETTLED ? <Few heard={heard}>{ways}</Few> : <Fold label="Another part of life">{ways}</Fold>}
    </div>
  );
}

const Few = ({ heard, children }: { heard: string[]; children: React.ReactNode }) => (
  <section aria-labelledby="more-categories">
    <h3 id="more-categories" className="mb-3 text-label text-pretty text-muted">
      {heard.length ? `Some of your thoughts sound like ${new Intl.ListFormat("en-US").format(heard.slice(0, 3))}.` : "What else matters to you?"}
    </h3>
    {children}
  </section>
);

/** A new one joins the list above. What they're choosing from stays where their finger is, so they can pick the next one. */
function useStay(box: React.RefObject<HTMLElement | null>) {
  const from = useRef<number | null>(null);
  useLayoutEffect(() => {
    const top = from.current;
    from.current = null;
    if (top !== null && box.current) window.scrollBy({ top: box.current.getBoundingClientRect().top - top, behavior: "instant" });
  });
  return () => void (from.current = box.current?.getBoundingClientRect().top ?? null);
}
