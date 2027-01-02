"use client";

import { LINK } from "@/components/shared/ai";
import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { addWin, makeResult } from "@/lib/data/actions";
import { newProject } from "@/lib/data/make";
import { update, useData } from "@/lib/data/store";
import type { Category, Data, Day, Outcome } from "@/lib/data/types";
import { addDays, format, inSentence, today } from "@/lib/dates";
import { Lines } from "./lines";

type OutcomePart = "oneYear" | "ninetyDays";
/** How long each has, in days */
const SPAN: Record<OutcomePart, number> = { oneYear: 365, ninetyDays: 90 };
/** The day it was written says nothing yet on a day like this */
const FRESH = 7;

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** What an outcome already became. Older ones didn't remember it, so those are known by their words. */
function becameOf(data: Data, categoryId: string, { became, text }: Outcome) {
  const known = <T extends { id: string; categoryId: string; result: string }>(list: T[], kind: "project" | "result") =>
    became ? list.find((one) => became.kind === kind && one.id === became.id) : text.trim() ? list.find((one) => one.categoryId === categoryId && same(one.result, text)) : undefined;
  const project = known(data.projects, "project");
  if (project) return { kind: "project" as const, id: project.id, on: project.achievedOn };
  const block = known(data.blocks, "result");
  return block ? { kind: "result" as const, id: block.id, on: block.achievedOn } : null;
}

const winId = (id: string) => `outcome-${id}`;
/** The year only when the day alone would be unclear */
const when = (day: Day, now: Day) => format(day, { month: "long", day: "numeric", year: addDays(day, 300) > now ? undefined : "numeric" });

/** Outcomes for a year or for 90 days. Each can become a project or a Result, can be reached, and asks once its time has passed if it's still wanted. */
export function Outcomes({ category, part, question }: { category: Category; part: OutcomePart; question: string }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const change = (draft: Data, id: string, next: Partial<Outcome>) => void draft.categories.find((one) => one.id === category.id)?.[part].forEach((one) => one.id === id && Object.assign(one, next));
  const open = (became: NonNullable<ReturnType<typeof becameOf>>) => (became.kind === "project" ? ui.go(`/projects/${became.id}`) : ui.openResult(became.id));
  const toProject = (item: Outcome) => {
    const made = newProject({ categoryId: category.id, result: item.text.trim() });
    update((draft) => {
      draft.projects.push(made);
      change(draft, item.id, { became: { kind: "project", id: made.id } });
    }, "Now a project");
    ui.go(`/projects/${made.id}`);
  };
  const toResult = (item: Outcome) => {
    let id = "";
    update((draft) => {
      id = makeResult(draft, [], { categoryId: category.id, result: item.text.trim() });
      change(draft, item.id, { became: { kind: "result", id } });
    }, "Now a Result");
    ui.openResult(id);
  };
  const got = (item: Outcome) =>
    update((draft) => {
      change(draft, item.id, { gotOn: today() });
      addWin(draft, item.text.trim(), "win", { id: winId(item.id), categoryId: category.id });
    }, "You got it. It's in your Journal.");
  const notYet = (item: Outcome) =>
    update((draft) => {
      change(draft, item.id, { gotOn: undefined });
      draft.wins = draft.wins.filter((win) => win.id !== winId(item.id));
    }, "Open again");
  const drop = (item: Outcome) => update((draft) => void draft.categories.forEach((one) => one.id === category.id && (one[part] = one[part].filter((other) => other.id !== item.id))), "Let go");

  /** Its time has passed. One question at a time, and nothing that's already a project or a Result. */
  const asked = category[part].find((item) => item.text.trim() && item.from && !item.gotOn && addDays(item.from, SPAN[part]) <= now && !becameOf(data, category.id, item));

  return (
    <Lines
      category={category}
      part={part}
      one="Outcome"
      where={part === "oneYear" ? "in a year" : "in 90 days"}
      question={question}
      add="Add an outcome"
      className="text-body font-medium"
      typed={(item) => {
        const isNew = !category[part].some((one) => one.id === item.id);
        const became = item.became ? null : becameOf(data, category.id, item);
        return { ...(isNew && { from: today() }), ...(became && { became: { kind: became.kind, id: became.id } }) };
      }}
      more={(item) => {
        const became = becameOf(data, category.id, item);
        if (became) return [{ label: became.kind === "project" ? "Open the project" : "Open the Result", icon: <Icon name="right" />, onSelect: () => open(became) }];
        if (item.gotOn) return [{ label: "Open it again", icon: <Icon name="undo" />, onSelect: () => notYet(item) }];
        return [
          { label: "I got this", description: "It goes into your Journal", icon: <Icon name="check" />, onSelect: () => got(item) },
          { label: "Turn into a project", description: "Big enough to need several Results", icon: <Icon name="projects" />, divider: true, onSelect: () => toProject(item) },
          { label: "Turn into a Result", description: "With its why and its plan", icon: <Icon name="today" />, onSelect: () => toResult(item) },
        ];
      }}
      under={(item) => {
        const became = becameOf(data, category.id, item);
        if (became)
          return (
            <button type="button" onClick={() => open(became)} className="press -my-1 flex min-h-8 cursor-pointer items-center gap-1 text-left text-caption text-life-ink underline-offset-4 hover:underline max-md:-my-2 max-md:min-h-11">
              {became.on ? `Got it ${inSentence(became.on)}` : became.kind === "project" ? "Now a project" : "Now a Result"}
              <Icon name="right" size={10} />
            </button>
          );
        if (item.gotOn)
          return (
            <p className="flex items-center gap-1.5 text-caption text-life-ink">
              <Icon name="check" size={12} /> Got it {inSentence(item.gotOn)}
            </p>
          );
        if (!item.from || addDays(item.from, FRESH) > now) return null;
        if (item !== asked) return <p className="text-caption text-muted">Since {when(item.from, now)}</p>;
        return (
          <div role="group" aria-label={`Still what you want? ${item.text}`} className="settle mt-0.5 text-label">
            <p className="text-pretty text-muted">From {when(item.from, now)}. Still what you want?</p>
            <p className="flex flex-wrap gap-x-5">
              <button type="button" className={LINK} onClick={() => update((draft) => change(draft, item.id, { from: today() }), part === "oneYear" ? "Yours for another year" : "Yours for another 90 days")}>
                Yes, still
              </button>
              <button type="button" className={LINK} onClick={() => got(item)}>
                I got this
              </button>
              <button type="button" className={`${LINK} font-normal!`} onClick={() => drop(item)}>
                Let it go
              </button>
            </p>
          </div>
        );
      }}
    />
  );
}
