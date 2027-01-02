"use client";

import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { makeResult } from "@/lib/data/actions";
import { newProject } from "@/lib/data/make";
import { update, useData } from "@/lib/data/store";
import type { Category, Data, Item } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { Lines } from "./lines";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** What an outcome already became. Known by its words, as long as nobody changed them. */
function becameOf(data: Data, categoryId: string, item: Item) {
  if (!item.text.trim()) return null;
  const project = data.projects.find((one) => one.categoryId === categoryId && same(one.result, item.text));
  if (project) return { kind: "project" as const, id: project.id, on: project.achievedOn };
  const block = data.blocks.find((one) => one.categoryId === categoryId && same(one.result, item.text));
  return block ? { kind: "result" as const, id: block.id, on: block.achievedOn } : null;
}

/** Outcomes for a year or for 90 days. Each can become a project or a Result, with its words carried over. */
export function Outcomes({ category, part, question }: { category: Category; part: "oneYear" | "ninetyDays"; question: string }) {
  const data = useData();
  const ui = useUi();
  const open = (became: NonNullable<ReturnType<typeof becameOf>>) => (became.kind === "project" ? ui.go(`/projects/${became.id}`) : ui.openResult(became.id));
  const toProject = (item: Item) => {
    const made = newProject({ categoryId: category.id, result: item.text.trim() });
    update((draft) => void draft.projects.push(made), "Now a project");
    ui.go(`/projects/${made.id}`);
  };
  const toResult = (item: Item) => {
    let id = "";
    update((draft) => void (id = makeResult(draft, [], { categoryId: category.id, result: item.text.trim() })), "Now a Result");
    ui.openResult(id);
  };
  return (
    <Lines
      category={category}
      part={part}
      one="Outcome"
      question={question}
      add="Add an outcome"
      className="text-body font-medium"
      more={(item) => {
        const became = becameOf(data, category.id, item);
        if (became) return [{ label: became.kind === "project" ? "Open the project" : "Open the Result", icon: <Icon name="right" />, onSelect: () => open(became) }];
        return [
          { label: "Turn into a project", description: "Big enough to need several Results", icon: <Icon name="projects" />, onSelect: () => toProject(item) },
          { label: "Turn into a Result", description: "With its why and its plan", icon: <Icon name="today" />, onSelect: () => toResult(item) },
        ];
      }}
      under={(item) => {
        const became = becameOf(data, category.id, item);
        if (!became) return null;
        return (
          <button type="button" onClick={() => open(became)} className="press -my-1 flex min-h-8 cursor-pointer items-center gap-1 text-left text-caption text-life-ink underline-offset-4 hover:underline max-md:-my-2 max-md:min-h-11">
            {became.on ? `Got it ${inSentence(became.on)}` : became.kind === "project" ? "Now a project" : "Now a Result"}
            <Icon name="right" size={10} />
          </button>
        );
      }}
    />
  );
}
