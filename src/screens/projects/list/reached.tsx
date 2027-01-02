"use client";

import { CategoryLabel } from "@/components/shared/category";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { colorOf } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { inSentence } from "@/lib/dates";
import { Fold } from "@/components/shared/fold";
import { planOf } from "../data/changes";
import { nameOfProject, planId } from "../data/read";
import { usePlan } from "./start";

/** What was reached, newest first. Quiet, for looking back, and each can be the start of the next one. */
export function Reached() {
  const data = useData();
  const ui = useUi();
  const use = usePlan();
  const reached = data.projects.filter((project) => project.achievedOn).sort((a, b) => b.achievedOn!.localeCompare(a.achievedOn!));
  if (!reached.length) return null;
  return (
    <section aria-label="Reached">
      <Fold label={`Reached, ${reached.length}`}>
        <ul className="flex flex-col gap-6 pb-2">
          {reached.map((project) => (
            <li key={project.id} className={`${colorOf(data, project.categoryId)} flex items-start gap-3`}>
              <button type="button" onClick={() => ui.go(`/projects/${project.id}`)} className="press -m-2 min-w-0 flex-1 cursor-pointer rounded-control p-2 text-left hover:bg-subtle">
                <span dir="auto" className="line-clamp-4 text-body font-medium text-pretty wrap-anywhere">{nameOfProject(project)}</span>
                {project.purpose && <span dir="auto" className="mt-0.5 line-clamp-3 text-label text-pretty wrap-anywhere text-muted">{project.purpose}</span>}
                <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted">
                  <CategoryLabel id={project.categoryId} />
                  <span>Got it {inSentence(project.achievedOn!)}</span>
                </span>
              </button>
              {/* Once its plan is kept, it's in the list of plans */}
              {!data.plans.some((plan) => plan.id === planId(project.id)) && (
                <Button size="sm" variant="secondary" aria-label={`Use the plan of ${nameOfProject(project)} again`} onClick={() => use(planOf(data, project))}>
                  Use again
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Fold>
    </section>
  );
}
