"use client";

import { Dot } from "@/components/shared/category";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { update, useData } from "@/lib/data/store";
import { Fold } from "@/components/shared/fold";
import { bringBack } from "./changes";
import { isBare, nameOfPart, remove } from "./parts";

/** Parts of life that aren't in use now. Everything in them is still there. */
export function PutAway() {
  const data = useData();
  const ui = useUi();
  const away = data.categories.filter((category) => category.archived);
  if (!away.length) return null;
  return (
    <section aria-label="Put away">
      <Fold label={`Put away, ${away.length}`}>
        <ul>
          {away.map((category) => {
            const name = nameOfPart(category);
            return (
              <li key={category.id} className={`life-${category.color} flex items-center gap-3 border-b border-line py-2`}>
                <button type="button" onClick={() => ui.go(`/life/${category.id}`)} className="press -mx-2 flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-control px-2 text-left text-body hover:bg-subtle">
                  <Dot />
                  <span dir="auto" className="line-clamp-2 min-w-0 wrap-anywhere">{name}</span>
                </button>
                {isBare(data, category) && (
                  <Button size="sm" variant="ghost" aria-label={`Delete ${name}`} onClick={() => update((draft) => remove(draft, category.id), `${name} is deleted`)}>
                    Delete
                  </Button>
                )}
                <Button size="sm" variant="secondary" aria-label={`Bring back ${name}`} onClick={() => update((draft) => bringBack(draft, category.id), `${name} is back`)}>
                  Bring back
                </Button>
              </li>
            );
          })}
        </ul>
      </Fold>
    </section>
  );
}
