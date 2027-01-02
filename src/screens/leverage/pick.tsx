"use client";

import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { nameOfBlock, openBlocks, settled } from "@/lib/data/select";
import { useData } from "@/lib/data/store";

/** Choose what to hand over: a whole Result, or one action from its plan */
export function HandOver({ variant }: { variant: "primary" | "ghost" }) {
  const data = useData();
  const ui = useUi();
  const blocks = openBlocks(data).filter((block) => !data.handoffs.some((one) => one.blockId === block.id && one.actionId === null));
  return (
    <DropdownMenu
      className={variant === "ghost" ? "max-md:-ml-3.5 md:-mr-3.5" : ""}
      align={variant === "ghost" ? "end" : "start"}
      title="What could someone else take on?"
      width="min(24rem, calc(100vw - 2rem))"
      items={
        blocks.length
          ? blocks.map((block) => ({
              label: nameOfBlock(block),
              description: block.purpose.trim() || undefined,
              submenu: [
                { label: "The whole Result", onSelect: () => ui.openHandoff({ blockId: block.id, actionId: null }) },
                ...block.actions
                  .filter((action) => !settled(action) && action.text.trim())
                  .map((action, i) => ({ label: action.text, divider: i === 0, onSelect: () => ui.openHandoff({ blockId: block.id, actionId: action.id }) })),
              ],
            }))
          : [{ label: "Start with a Result", description: "Then you can hand it over, with its why", onSelect: () => ui.go("/week") }]
      }
      trigger={({ triggerProps }) => (
        <Button {...triggerProps} variant={variant} size={variant === "primary" ? "lg" : "md"} icon={<Icon name="plus" size={14} />}>
          Hand something over
        </Button>
      )}
    />
  );
}
