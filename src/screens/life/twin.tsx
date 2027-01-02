"use client";

import { LINK } from "@/components/shared/ai";
import { useUi } from "@/components/shared/ui-context";
import { quietly, update, useData } from "@/lib/data/store";
import type { Category } from "@/lib/data/types";
import { putTogether, twinKey, twinOf } from "./changes";
import { nameOfPart } from "./parts";

/** Two parts of life with the same name are fine. Maybe they're one, so it's offered once. */
export function Twin({ category, page = false, className = "" }: { category: Category; page?: boolean; className?: string }) {
  const data = useData();
  const ui = useUi();
  const first = twinOf(data, category);
  if (!first || data.seen.includes(twinKey(category))) return null;
  return (
    <div role="group" aria-label={`Two called ${nameOfPart(first)}`} className={`text-label ${className}`}>
      <p className="text-pretty wrap-anywhere text-ink/75">You have two called {nameOfPart(first)}.</p>
      <p className="flex flex-wrap gap-x-5">
        <button
          type="button"
          className={LINK}
          onClick={() => {
            if (page) ui.go(`/life/${first.id}`);
            update((draft) => putTogether(draft, category.id, first.id), "Now together, with everything in both");
          }}
        >
          Put them together
        </button>
        <button type="button" className={`${LINK} font-normal!`} onClick={() => quietly((draft) => void draft.seen.push(twinKey(category)))}>
          Keep both
        </button>
      </p>
    </div>
  );
}
