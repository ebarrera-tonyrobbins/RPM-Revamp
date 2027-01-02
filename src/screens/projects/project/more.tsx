"use client";

import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { update, useData } from "@/lib/data/store";
import type { Project } from "@/lib/data/types";
import { keepPlan, removeProject } from "../data/changes";
import { partsOf, planId } from "../data/read";

/** What someone rarely does with a project, kept out of the way */
export function More({ project, onReach }: { project: Project; onReach: () => void }) {
  const data = useData();
  const ui = useUi();
  const { results } = partsOf(data, project);
  const kept = data.plans.some((plan) => plan.id === planId(project.id));
  const remove = (everything: boolean) => {
    ui.go("/projects");
    update((draft) => removeProject(draft, project.id, everything), everything ? "Project and its Results deleted" : results.length ? "Project deleted. Its Results stayed." : "Project deleted");
  };
  return (
    <DropdownMenu
      align="end"
      aria-label="More for this project"
      items={[
        ...(project.achievedOn ? [] : [{ label: "I got the big Result", description: "Even with Results left over", icon: <Icon name="check" />, onSelect: onReach }]),
        {
          label: kept ? "Update its saved plan" : "Keep it as a plan",
          description: kept ? "With how the project looks now" : "To use again another time",
          icon: <Icon name="download" />,
          onSelect: () => update((draft) => keepPlan(draft, project.id), kept ? "The saved plan is up to date" : "Kept with your plans that worked"),
        },
        { label: "Delete the project", description: results.length ? "Its Results stay, on their own" : undefined, icon: <Icon name="trash" />, danger: true, divider: true, onSelect: () => remove(false) },
        ...(results.length ? [{ label: "Delete it with its Results", icon: <Icon name="trash" />, danger: true, onSelect: () => remove(true) }] : []),
      ]}
      trigger={({ triggerProps }) => (
        <button type="button" {...triggerProps} aria-label="More for this project" title="More" className="press float flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-subtle md:size-9">
          <Icon name="more" size={18} />
        </button>
      )}
    />
  );
}
