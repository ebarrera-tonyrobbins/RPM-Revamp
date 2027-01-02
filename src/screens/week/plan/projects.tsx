"use client";

import { CategoryLabel } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { makeResult } from "@/lib/data/actions";
import { colorOf, isAside, nameOfBlock, projectBlocks } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Data, Project } from "@/lib/data/types";
import { format } from "@/lib/dates";
import { JoinButton } from "./join-button";
import type { PartProps } from "./parts";
import { join } from "./week-results";

export const openProjects = (data: Data) => data.projects.filter((project) => !project.achievedOn && !isAside(data, project) && project.result.trim());

/** Each project with its why, and the smaller Results that could move it this week */
export function Projects({ week }: PartProps) {
  const data = useData();
  return (
    <ul className="flex flex-col gap-10">
      {openProjects(data).map((project) => (
        <OneProject key={project.id} project={project} week={week} />
      ))}
    </ul>
  );
}

function OneProject({ project, week }: { project: Project; week: string }) {
  const data = useData();
  const ui = useUi();
  const smaller = projectBlocks(data, project).filter((block) => !block.achievedOn && !block.resting);
  const add = () => {
    let id = "";
    update((draft) => {
      id = makeResult(draft, [], { projectId: project.id, categoryId: project.categoryId });
      join(draft, week, id);
    });
    ui.openResult(id);
  };
  return (
    <li className={colorOf(data, project.categoryId)}>
      <p className="flex flex-wrap items-center gap-x-3 text-label text-muted">
        <CategoryLabel id={project.categoryId} className="text-label" />
        {project.by && <span>By {format(project.by, { month: "long", day: "numeric" })}</span>}
      </p>
      <h3 dir="auto" className="mt-1 text-heading font-medium tracking-tight text-pretty wrap-anywhere">{project.result}</h3>
      {project.purpose && <p dir="auto" className="mt-0.5 text-body text-pretty wrap-anywhere text-muted">{project.purpose}</p>}
      <ul className="mt-3">
        {smaller.map((block) => (
          <li key={block.id} className="flex flex-col gap-x-4 gap-y-2 border-t border-line py-3 md:flex-row md:items-start">
            <button type="button" onClick={() => ui.openResult(block.id)} className="press -m-1.5 min-w-0 flex-1 cursor-pointer rounded-control p-1.5 text-left hover:bg-subtle">
              <span dir="auto" className="block text-body font-medium text-pretty wrap-anywhere">{nameOfBlock(block)}</span>
              <span dir="auto" className="block text-label text-pretty wrap-anywhere text-muted">{block.purpose || "Why is it a must? Open it and say so."}</span>
            </button>
            <div className="md:-mr-2.5">
              <JoinButton block={block} week={week} add="Add it" />
            </div>
          </li>
        ))}
      </ul>
      <div className="-ml-3">
        <Button variant="ghost" icon={<Icon name="plus" size={14} />} onClick={add}>
          {smaller.length ? "A new Result for it" : "What does it need first?"}
        </Button>
      </div>
    </li>
  );
}
