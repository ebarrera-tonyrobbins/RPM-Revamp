"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { makeResult } from "@/lib/data/actions";
import { blocksInWeek, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Category, Data } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { dateOf, entriesOf, type Entry } from "@/screens/journal/entries";
import { isAside } from "./changes";
import { openIn, quietLately } from "./parts";
import { Row } from "./row";

const SHOWN = 5;

const projectsIn = (data: Data, categoryId: string) => data.projects.filter((project) => project.categoryId === categoryId && !project.achievedOn && !isAside(data, project));
/** Something moves here right now */
export const hasPlay = (data: Data, categoryId: string) => projectsIn(data, categoryId).length + openIn(data, categoryId).length > 0;

/** What's in play in this part of life: its projects, then its open Results, each with its why */
export function InPlay({ category }: { category: Category }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const [all, setAll] = useState(false);
  const week = new Set(blocksInWeek(data, now).map((block) => block.id));
  const projects = projectsIn(data, category.id);
  const results = openIn(data, category.id).sort((a, b) => Number(week.has(b.id)) - Number(week.has(a.id)));
  const shown = all || results.length === SHOWN + 1 ? results : results.slice(0, SHOWN);
  const add = () => {
    let id = "";
    update((draft) => void (id = makeResult(draft, [], { categoryId: category.id })));
    ui.openResult(id);
  };
  return (
    <div>
      {!projects.length && !results.length && <p className="text-body text-pretty text-muted">{quietLately(data, category.id, now) ? "Nothing planned here lately." : "Nothing planned here yet."} What do I really want here next?</p>}
      <ul className="flex flex-col gap-5 empty:hidden">
        {projects.map((project) => (
          <li key={project.id}>
            <Thing title={project.result || "A project without a name"} why={project.purpose} note={project.by ? `Project, by ${inSentence(project.by)}` : "Project"} onOpen={() => ui.go(`/projects/${project.id}`)} />
          </li>
        ))}
        {shown.map((block) => (
          <li key={block.id}>
            <Thing title={nameOfBlock(block)} why={block.purpose} note={week.has(block.id) ? "This week" : ""} onOpen={() => ui.openResult(block.id)} />
          </li>
        ))}
      </ul>
      {shown.length < results.length && <More onClick={() => setAll(true)}>{results.length - shown.length} more</More>}
      <Button variant="secondary" className="mt-6!" icon={<Icon name="plus" size={14} />} onClick={add}>
        Add a Result
      </Button>
    </div>
  );
}

const SAY: Record<Entry["kind"], string> = { win: "Win", moment: "Magic moment", result: "Result" };

/** What already happened here, as the Journal tells it. Each one leads to its day. */
export function Wins({ category }: { category: Category }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const entries = useMemo(() => entriesOf(data).filter((entry) => entry.categoryId === category.id), [data, category.id]);
  if (!entries.length) return null;
  return (
    <Row title="Wins and magic moments" tip="moments">
      <ul className="flex flex-col gap-4">
        {entries.slice(0, SHOWN).map((entry) => (
          <li key={entry.id}>
            <Thing title={entry.text} note={`${SAY[entry.kind]}, ${dateOf(entry.day, now).replace(/^[TY]/, (letter) => letter.toLowerCase())}`} onOpen={() => ui.go(`/journal?day=${entry.day}`)} />
          </li>
        ))}
      </ul>
      {entries.length > SHOWN && <More onClick={() => ui.go(`/journal?back=all&part=${category.id}`)}>Look back at all of them</More>}
    </Row>
  );
}

/** Like the shared ResultRow, without the category's name, which this page is already about */
function Thing({ title, why, note, onOpen }: { title: string; why?: string; note: string; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="press -m-2 block w-[calc(100%+1rem)] cursor-pointer rounded-control p-2 text-left hover:bg-subtle">
      <span className={`block text-body text-pretty wrap-anywhere ${why === undefined ? "" : "font-medium"}`}>{title}</span>
      {why !== undefined && <span className="mt-0.5 block text-label text-pretty wrap-anywhere text-muted">{why || "Why is it a must? Open it and say so."}</span>}
      {note && <span className={`block text-caption text-muted ${why === undefined ? "mt-0.5" : "mt-1.5"}`}>{note}</span>}
    </button>
  );
}

const More = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} className="press -mx-2 mt-3 flex min-h-11 cursor-pointer items-center rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
    {children}
  </button>
);
