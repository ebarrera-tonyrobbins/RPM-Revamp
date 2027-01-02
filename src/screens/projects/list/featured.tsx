"use client";

import { Lit } from "@/components/shared/lit";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { colorOf, findCategory } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Project } from "@/lib/data/types";
import { byWords, lightOf, nameOfProject } from "../data/read";
import { Next } from "../next";

/** The project that moves next, on the light: what it's for first, then what it asks */
export function Featured({ project }: { project: Project }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const category = findCategory(data, project.categoryId);
  const open = () => ui.go(`/projects/${project.id}`);
  const name = nameOfProject(project);
  return (
    <Lit up={lightOf(data, project)} aria-label={name} className={`${colorOf(data, project.categoryId)} px-5 pt-5 pb-6 md:px-10 md:pt-8 md:pb-9`}>
      <div className="pt-24 md:max-w-[62%] md:pt-0">
        {(category || project.by) && (
          <p className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-label">
            {category && <span dir="auto" className="min-w-0 truncate">{category.name || "A category without a name"}</span>}
            {project.by && <span>{byWords(project.by, now)}</span>}
          </p>
        )}
        <button type="button" onClick={open} className="press -m-2 block w-[calc(100%+1rem)] cursor-pointer rounded-control p-2 text-left hover:bg-white/10">
          <h2 dir="auto" className={`${name.length > 90 ? "text-heading" : "text-result"} line-clamp-6 font-medium tracking-tight text-pretty wrap-anywhere`}>{name}</h2>
          {project.purpose && <span dir="auto" className="mt-2 line-clamp-4 text-title text-pretty wrap-anywhere">{project.purpose}</span>}
        </button>
        <Next project={project} onOpen={open} />
      </div>
    </Lit>
  );
}
