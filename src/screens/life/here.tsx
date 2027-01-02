"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { makeResult } from "@/lib/data/actions";
import { blocksInWeek, findBlock, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Category } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { openIn, quietLately } from "./parts";
import { Row } from "./row";

const SHOWN = 5;

/** What's in play in this part of life: its projects, then its open Results, each with its why */
export function InPlay({ category }: { category: Category }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const [all, setAll] = useState(false);
  const week = new Set(blocksInWeek(data, now).map((block) => block.id));
  const projects = data.projects.filter((project) => project.categoryId === category.id && !project.achievedOn);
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

/** What already happened here, from the journal */
export function Wins({ category }: { category: Category }) {
  const data = useData();
  const ui = useUi();
  const wins = data.wins.filter((win) => win.categoryId === category.id).sort((a, b) => b.day.localeCompare(a.day));
  if (!wins.length) return null;
  return (
    <Row title="Wins and magic moments" tip="moments">
      <ul className="flex flex-col gap-4">
        {wins.slice(0, SHOWN).map((win) => (
          <li key={win.id}>
            <Thing title={win.text} note={`${win.kind === "win" ? "Win" : "Magic moment"}, ${inSentence(win.day)}`} onOpen={() => (findBlock(data, win.blockId) ? ui.openResult(win.blockId!) : ui.go("/journal"))} />
          </li>
        ))}
      </ul>
      {wins.length > SHOWN && <More onClick={() => ui.go("/journal")}>All of them in the Journal</More>}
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
