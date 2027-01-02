"use client";

import { CategoryLabel } from "@/components/shared/category";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { categoriesOf, colorOf, findCategory } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Data, Day, Project } from "@/lib/data/types";
import { byWords, nameOfProject, nextStep } from "../data/read";
import { nextLine } from "../words";

/** From how many projects on they sit under their part of life */
const MANY = 6;

/** The one whose next Result comes first. Before anything has time, the newest. */
export function featuredOf(data: Data, projects: Project[], now: Day): Project {
  const soon = projects.flatMap((project) => {
    const step = nextStep(data, project, now);
    return step.kind === "result" && step.slot?.day ? [{ project, at: `${step.slot.day} ${String(step.slot.start ?? 1440).padStart(4, "0")}` }] : [];
  });
  return soon.sort((a, b) => a.at.localeCompare(b.at))[0]?.project ?? projects[0];
}

/** The other open projects, in the person's words. With many, each part of life has its own. */
export function Others({ projects }: { projects: Project[] }) {
  const data = useData();
  if (!projects.length) return null;
  if (projects.length < MANY) return <List projects={projects} label="Other projects" />;
  const known = categoriesOf(data).filter((category) => projects.some((project) => project.categoryId === category.id));
  const loose = projects.filter((project) => !known.some((category) => category.id === project.categoryId));
  return (
    <div className="flex flex-col gap-11">
      {known.map((category) => (
        <section key={category.id}>
          <h2>
            <CategoryLabel id={category.id} className="text-label font-medium" />
          </h2>
          <List bare projects={projects.filter((project) => project.categoryId === category.id)} label={category.name} />
        </section>
      ))}
      {loose.length > 0 && (
        <section>
          <h2 className="text-label font-medium text-muted">No part of life yet</h2>
          <List projects={loose} label="No part of life yet" />
        </section>
      )}
    </div>
  );
}

function List({ projects, label, bare = false }: { projects: Project[]; label: string; /** Their category is already said above */ bare?: boolean }) {
  return (
    <ul aria-label={label} className="flex flex-col">
      {projects.map((project) => (
        <Row key={project.id} project={project} bare={bare} />
      ))}
    </ul>
  );
}

function Row({ project, bare }: { project: Project; bare: boolean }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const next = nextLine(data, project, now);
  const category = !bare && findCategory(data, project.categoryId);
  return (
    <li className={`${colorOf(data, project.categoryId)} border-b border-line last:border-0`}>
      <button type="button" onClick={() => ui.go(`/projects/${project.id}`)} className="press -mx-3 my-1.5 block w-[calc(100%+1.5rem)] cursor-pointer rounded-control px-3 py-4 text-left hover:bg-subtle">
        <span dir="auto" className="line-clamp-4 text-heading font-medium tracking-tight text-pretty wrap-anywhere">{nameOfProject(project)}</span>
        {project.purpose && <span dir="auto" className="mt-1 line-clamp-3 max-w-[42rem] text-body text-pretty wrap-anywhere text-muted">{project.purpose}</span>}
        <span className="mt-3 flex gap-1.5 text-label">
          <span className="shrink-0 text-muted">Next:</span>
          <span className="min-w-0 wrap-anywhere">
            <span className="line-clamp-2">
              {next.lead}
              {next.rest && <span className="text-muted">, {next.rest}</span>}
            </span>
          </span>
        </span>
        {(category || project.by) && (
          <span className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-muted">
            {category && <CategoryLabel id={category.id} />}
            {project.by && <span>{byWords(project.by, now)}</span>}
          </span>
        )}
      </button>
    </li>
  );
}
