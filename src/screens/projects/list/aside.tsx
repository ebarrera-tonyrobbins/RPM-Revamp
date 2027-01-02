"use client";

import { CategoryLabel } from "@/components/shared/category";
import { Fold } from "@/components/shared/fold";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { colorOf } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import { bringProjectBack } from "@/screens/life/changes";
import { asideProjects, nameOfProject } from "../data/read";

/** Projects that were set aside together with their part of life. Each can come back on its own. */
export function Aside() {
  const data = useData();
  const ui = useUi();
  const aside = asideProjects(data);
  if (!aside.length) return null;
  return (
    <section aria-label="Set aside">
      <Fold label={`Set aside, ${aside.length}`}>
        <ul className="flex flex-col gap-6 pb-2">
          {aside.map((project) => (
            <li key={project.id} className={`${colorOf(data, project.categoryId)} flex items-start gap-3`}>
              <button type="button" onClick={() => ui.go(`/projects/${project.id}`)} className="press -m-2 min-w-0 flex-1 cursor-pointer rounded-control p-2 text-left hover:bg-subtle">
                <span dir="auto" className="line-clamp-4 text-body font-medium text-pretty wrap-anywhere">{nameOfProject(project)}</span>
                <span className="mt-1.5 block">
                  <CategoryLabel id={project.categoryId} />
                </span>
              </button>
              <Button size="sm" variant="secondary" aria-label={`Bring back ${nameOfProject(project)}`} onClick={() => update((draft) => bringProjectBack(draft, project), "Back in play")}>
                Bring back
              </Button>
            </li>
          ))}
        </ul>
      </Fold>
    </section>
  );
}
