"use client";

import { useEffect, useState } from "react";
import { isStill } from "@/components/shared/motion";
import { Page } from "@/components/shared/page";
import { EmptyNote } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { useTitle } from "@/components/shared/use-title";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { colorOf } from "@/lib/data/select";
import { say, update, useData } from "@/lib/data/store";
import type { Project } from "@/lib/data/types";
import { arrived, reach } from "./data/changes";
import { ENOUGH, nameOfProject, nextStep, partsOf } from "./data/read";
import { Celebration } from "./project/celebration";
import { Ideas } from "./project/ideas";
import { KeyResults } from "./project/key-results";
import { Light } from "./project/light";
import { After } from "./project/after";

const BACK = { label: "Projects", path: "/projects" };

/** One project: what it's for, what moves it next, and the few Results it needs */
export function ProjectScreen({ id }: { id: string }) {
  const data = useData();
  const ui = useUi();
  const project = data.projects.find((one) => one.id === id);
  if (!project)
    return (
      <Page title="Project" back={BACK}>
        <EmptyNote
          action={
            <Button variant="secondary" onClick={() => ui.go("/projects")}>
              See your projects
            </Button>
          }
        >
          This project isn&apos;t here anymore.
        </EmptyNote>
      </Page>
    );
  return <Open key={project.id} project={project} />;
}

function Open({ project }: { project: Project }) {
  const data = useData();
  const now = useToday();
  useTitle(nameOfProject(project));
  /** The group someone is saying what they want from, right now */
  const [shaping, setShaping] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [starring, setStarring] = useState(false);
  const [party, setParty] = useState(false);
  // A page someone leaves stays around, hidden. What was going on in it is over by then.
  useEffect(() => {
    arrived();
    return () => setShaping(null);
  }, []);

  const { results, ideas, groups } = partsOf(data, project, shaping);
  const step = nextStep(data, project, now, shaping);
  const win = () => {
    update((draft) => reach(draft, project.id));
    setParty(true);
    window.scrollTo({ top: 0 });
  };
  const star = () => {
    setStarring(true);
    const list = document.getElementById(`key-results-${project.id}`);
    list?.scrollIntoView({ behavior: isStill() ? "auto" : "smooth" });
    list?.querySelector<HTMLElement>("[data-star]")?.focus({ preventScroll: true });
  };
  const showResults = results.length > 0 || adding;
  const hasThoughts = ideas.length + groups.length > 0;

  return (
    <Page title="Project" kind back={BACK} className={colorOf(data, project.categoryId)}>
      <div className="flex flex-col gap-12 md:gap-14">
        <Light project={project} step={step} onReach={win} onStar={star} />
        {project.achievedOn ? (
          <After project={project} />
        ) : (
          <>
            {showResults && <KeyResults project={project} shaping={shaping} starring={starring} adding={adding} onAdding={setAdding} />}
            <Ideas project={project} shaping={shaping} onShaping={setShaping} main={!results.length || groups.length > 0}>
              {!showResults && !hasThoughts && (
                <button type="button" onClick={() => setAdding(true)} className="press -mx-2 mt-2 flex min-h-11 cursor-pointer items-center rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
                  I already know its Results
                </button>
              )}
            </Ideas>
            {results.length > 0 && step.kind !== "reach" && (
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5">
                <p className="max-w-md min-w-[55%] flex-1 text-label text-pretty text-muted">{results.length < ENOUGH ? "When you have what you were after, it's yours." : "You don't need every Result on this list. When you have what you were after, it's yours."}</p>
                <Button variant="secondary" onClick={win}>
                  I got the big Result
                </Button>
              </div>
            )}
          </>
        )}
      </div>
      {party && (
        <Celebration
          project={project}
          onClose={() => {
            setParty(false);
            say("Kept in your Journal", true);
          }}
        />
      )}
    </Page>
  );
}
