"use client";

import { useEffect, useRef, useState } from "react";
import { ResultHelp, WhyHelp } from "@/components/shared/ai-help";
import { CategoryPicker } from "@/components/shared/category";
import { Lit } from "@/components/shared/lit";
import { InlineText } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { Button } from "@/components/ui/button";
import { update, useData } from "@/lib/data/store";
import type { Project } from "@/lib/data/types";
import { onDay } from "@/screens/result/block-time";
import { arrivalOf, changeCategory, keepPlan, reopenProject } from "../data/changes";
import { lightOf, nameOfProject, planId, type Step } from "../data/read";
import { usePlan } from "../list/start";
import { Next } from "../next";
import { ByWhen } from "./by-when";
import { More } from "./more";
import { asksForPart, PartOfLife } from "./part-of-life";

/** What the project is for, in the person's own words, and under it the one thing that would move it */
export function Light({ project, step, onReach, onStar }: { project: Project; step: Step; onReach: () => void; onStar: () => void }) {
  const data = useData();
  const use = usePlan();
  const arriving = useRef(arrivalOf(project.id));
  const [writing, setWriting] = useState(false);
  const [whying, setWhying] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const edit = (next: Partial<Project>, merge?: string) =>
    update((draft) => void draft.projects.forEach((one) => one.id === project.id && Object.assign(one, next)), { merge: merge && `project-${merge}-${project.id}` });
  useEffect(() => {
    if (!arriving.current) return;
    const field = document.getElementById(`project-${arriving.current}-${project.id}`) as HTMLTextAreaElement | null;
    field?.focus();
    // From a plan the words are already there, ready to be written over
    if (arriving.current === "result") field?.select();
    // Only the first time. Coming back to this page later leaves the cursor alone.
    arriving.current = null;
  }, [project.id]);
  const reached = project.achievedOn;
  const plan = data.plans.find((one) => one.id === planId(project.id));

  return (
    <Lit up={lightOf(data, project)} className="px-5 pt-4 pb-6 md:px-10 md:pt-6 md:pb-9" aria-label="What it's for">
      <div className="absolute top-4 right-4 md:top-5 md:right-5">
        <More project={project} onReach={onReach} />
      </div>
      <div className="pt-20 md:max-w-[62%] md:pt-0">
        <div className="mb-1 flex flex-wrap items-center gap-x-5">
          <div ref={picker} className="flex max-w-full min-w-0">
            <CategoryPicker value={project.categoryId} onChange={(categoryId) => update((draft) => changeCategory(draft, project.id, categoryId))} allowNone />
          </div>
          {!reached && <ByWhen value={project.by} onChange={(by) => edit({ by })} />}
        </div>
        <h1 aria-label={nameOfProject(project)} onFocus={() => setWriting(true)} onBlur={() => setWriting(false)} className={`${project.result.length > 90 ? "text-heading" : "text-result"} font-medium tracking-tight text-pretty`}>
          <InlineText
            id={`project-result-${project.id}`}
            label="Result: what do I really want?"
            placeholder="What do I really want?"
            value={project.result}
            onChange={(result) => edit({ result }, "result")}
            onDone={() => !project.purpose.trim() && document.getElementById(`project-why-${project.id}`)?.focus()}
          />
        </h1>
        {!reached && <ResultHelp about={{ ...project, actions: project.ideas }} writing={writing} onUse={(result) => edit({ result })} />}
        <div className={`mt-3 flex items-start gap-1 ${project.purpose ? "" : "border-b border-white/30 pb-1.5"}`}>
          <div className="min-w-0 flex-1" onFocus={() => setWhying(true)} onBlur={() => setWhying(false)}>
            <InlineText
              id={`project-why-${project.id}`}
              label="Purpose: why is it a must?"
              placeholder="Why is it a must?"
              value={project.purpose}
              onChange={(purpose) => edit({ purpose }, "why")}
              onDone={() => document.getElementById(`project-idea-${project.id}`)?.focus()}
              className="text-title"
            />
          </div>
          {!project.purpose && <Tip id="purpose" />}
        </div>
        {!reached && <WhyHelp about={{ ...project, actions: project.ideas }} onUse={(purpose) => edit({ purpose })} />}
        {reached ? (
          <section aria-label="Next" className="mt-6 border-t border-white/25 pt-4 md:mt-7">
            <p className="text-title font-medium">You got this {onDay(reached)}.</p>
            <p className="mt-0.5 text-label text-pretty">{plan ? "Its plan is kept, ready for the next time." : "The plan worked once. Keep it, and the next time you won't start from nothing."}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {plan ? (
                <Button size="lg" onClick={() => use(plan)}>
                  Use it again
                </Button>
              ) : (
                <Button size="lg" onClick={() => update((draft) => keepPlan(draft, project.id), "Kept with your plans that worked")}>
                  Keep this plan
                </Button>
              )}
              <Button variant="ghost" onClick={() => update((draft) => reopenProject(draft, project.id), "Open again")}>
                Open it again
              </Button>
            </div>
          </section>
        ) : asksForPart(data, project) ? (
          !whying && <PartOfLife project={project} onDone={() => picker.current?.querySelector("button")?.focus({ preventScroll: true })} />
        ) : (
          <Next project={project} step={step} onReach={onReach} onStar={onStar} />
        )}
      </div>
    </Lit>
  );
}
