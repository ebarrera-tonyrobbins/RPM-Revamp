"use client";

import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { removeBlock, rest } from "@/lib/data/actions";
import { update, useData } from "@/lib/data/store";
import type { Block } from "@/lib/data/types";

/** What someone rarely does with a Result, kept out of the way */
export function More({ block, onClose, className }: { block: Block; onClose: () => void; className: string }) {
  const data = useData();
  const ui = useUi();
  const handoff = data.handoffs.find((one) => one.blockId === block.id && one.actionId === null);
  const put = (projectId: string | null) =>
    update(
      (draft) => {
        const found = draft.blocks.find((one) => one.id === block.id);
        if (found) Object.assign(found, projectId ? { projectId } : { projectId, must: false });
      },
      projectId ? "Now part of the project" : "No longer part of the project",
    );
  const projects = data.projects.filter((project) => !project.achievedOn || project.id === block.projectId);
  return (
    <DropdownMenu
      align="end"
      aria-label="More for this Result"
      items={[
        ...(projects.length
          ? [
              {
                label: "Part of a project",
                icon: <Icon name="projects" />,
                submenu: [
                  ...projects.map((project) => ({ label: project.result || "A project without a name", checked: project.id === block.projectId, onSelect: () => put(project.id) })),
                  { label: "No project", checked: !block.projectId, divider: true, onSelect: () => put(null) },
                ],
              },
            ]
          : []),
        {
          label: handoff ? "See the hand-off" : "Hand it to someone",
          description: "With its why, and a check-in",
          icon: <Icon name="person" />,
          onSelect: () => ui.openHandoff({ blockId: block.id, actionId: null, handoffId: handoff?.id }),
        },
        ...(block.achievedOn
          ? []
          : [
              block.resting
                ? { label: "Bring it back", icon: <Icon name="rest" />, onSelect: () => update((draft) => rest(draft, block.id, false), "Back in play") }
                : {
                    label: "Set it aside",
                    description: "Kept, but out of every plan",
                    icon: <Icon name="rest" />,
                    onSelect: () => update((draft) => rest(draft, block.id), "Set aside. Its Block Time is free again."),
                  },
            ]),
        {
          label: "Delete",
          icon: <Icon name="trash" />,
          danger: true,
          divider: true,
          onSelect: () => {
            onClose();
            update((draft) => removeBlock(draft, block.id), "Result deleted");
          },
        },
      ]}
      trigger={({ triggerProps }) => (
        <button type="button" {...triggerProps} aria-label="More for this Result" title="More" className={className}>
          <Icon name="more" size={18} />
        </button>
      )}
    />
  );
}
