"use client";

import { useEffect, useRef } from "react";
import { useUi } from "@/components/shared/ui-context";
import { Tip } from "@/components/shared/tip";
import { Button } from "@/components/ui/button";
import { update, useData } from "@/lib/data/store";
import type { SavedPlan } from "@/lib/data/types";
import { Ask } from "@/screens/today/bits";
import { arriveAt, startFromPlan, startProject } from "../data/changes";
import { hasDraft } from "@/components/shared/use-draft";

const KEPT = "project";
/** Something was being written before a reload */
export const isWriting = () => hasDraft(KEPT);

/** Starting from a plan that worked. Everything comes along, and the cursor is on the words that are different this time. */
export function usePlan() {
  const ui = useUi();
  return (plan: SavedPlan) => {
    let id = "";
    update((draft) => void (id = startFromPlan(draft, plan)), "Started from a plan that worked");
    arriveAt(id, "result");
    ui.go(`/projects/${id}`);
  };
}

/** A project starts with its big Result, written right here. Its why and the rest grow on its own page. */
export function Start({ first, onLeave }: { /** There are no projects yet */ first: boolean; onLeave: () => void }) {
  const data = useData();
  const ui = useUi();
  const box = useRef<HTMLDivElement>(null);
  const use = usePlan();
  useEffect(() => {
    if (first) return;
    const field = box.current?.querySelector("textarea");
    field?.focus();
    field?.setSelectionRange(field.value.length, field.value.length);
  }, [first]);
  const start = (result: string) => {
    let id = "";
    update((draft) => void (id = startProject(draft, { result })));
    arriveAt(id, "why");
    ui.go(`/projects/${id}`);
  };
  const plans = data.plans.slice(0, 3);

  return (
    <div
      ref={box}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !first && !isWriting()) onLeave();
      }}
    >
      <Ask
        name={KEPT}
        up={0.35}
        small={
          <span className="flex items-center gap-1">
            Something bigger than one Result <Tip id="project" />
          </span>
        }
        question="What do I really want?"
        answers={[{ label: "Start", add: start }]}
        next={
          <>
            {plans.map((plan) => (
              <Button key={plan.id} variant="secondary" className="max-w-full" onClick={() => use(plan)}>
                <span dir="auto" className="max-w-64 truncate">{plan.name || "A plan without a name"}</span>
              </Button>
            ))}
            {!first && (
              <Button variant="ghost" className={plans.length ? "" : "-ml-4! md:-ml-3.5!"} onClick={onLeave}>
                Not now
              </Button>
            )}
          </>
        }
        foot={plans.length ? "Or start from a plan that worked:" : first ? "It can take weeks or months, and a few smaller Results." : undefined}
      />
    </div>
  );
}
