"use client";

import { Dot } from "@/components/shared/category";
import { Button } from "@/components/ui/button";
import { addCommon } from "@/lib/data/actions";
import { categoriesOf, colorOf, findCategory } from "@/lib/data/select";
import { quietly, update, useData } from "@/lib/data/store";
import type { Data, Project } from "@/lib/data/types";
import { LIFE_AREAS } from "@/lib/grouping";
import { changeCategory } from "../data/changes";
import { skipKey } from "../data/read";
import { Shell } from "../next";

/** Once it has a why, and only until they answer or say not now */
export const asksForPart = (data: Data, project: Project) => Boolean(project.purpose.trim()) && !project.achievedOn && !findCategory(data, project.categoryId) && !data.seen.includes(skipKey("part", project.id));

/** Which part of life it's for, one press away. Asked once: without one, its Results would count nowhere. */
export function PartOfLife({ project, onDone }: { project: Project; /** The question is gone, so the cursor needs another place */ onDone: () => void }) {
  const data = useData();
  const mine = categoriesOf(data);
  const words = mine.length
    ? mine.map((one) => ({ key: one.id, text: one.name || "A category without a name", color: colorOf(data, one.id), id: () => one.id }))
    : LIFE_AREAS.map((area) => ({ key: area.name, text: area.name, color: `life-${area.color}`, id: (draft: Data) => addCommon(draft, area.name) }));
  return (
    <Shell title="Which part of life is this for?">
      {words.map((word) => (
        <button
          key={word.key}
          type="button"
          onClick={() => {
            update((draft) => changeCategory(draft, project.id, word.id(draft)), `Part of ${word.text}`);
            onDone();
          }}
          className={`${word.color} press flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full bg-surface px-4 text-left text-label text-ink hover:bg-subtle md:min-h-9 md:px-3.5`}
        >
          <Dot />
          <span dir="auto" className="truncate">{word.text}</span>
        </button>
      ))}
      <Button
        variant="ghost"
        onClick={() => {
          quietly((draft) => void draft.seen.push(skipKey("part", project.id)));
          onDone();
        }}
      >
        Not now
      </Button>
    </Shell>
  );
}
