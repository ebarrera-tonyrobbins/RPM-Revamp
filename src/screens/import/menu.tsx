import type { ReactNode } from "react";
import { Icon } from "@/components/shared/icon";
import { DropdownMenu, type DropdownMenuItem } from "@/components/ui/dropdown-menu";

/** A choice said in words, with the other ones behind it */
export function Choice({ label, name, items, title, align = "end" }: { /** What's chosen now */ label: ReactNode; /** What it's about, for screen readers */ name: string; items: DropdownMenuItem[]; title?: string; align?: "start" | "end" }) {
  return (
    <DropdownMenu
      align={align}
      title={title}
      aria-label={name}
      items={items}
      className="max-w-full min-w-0"
      trigger={({ triggerProps }) => (
        <button type="button" {...triggerProps} aria-label={name} className="press -mx-2.5 flex min-h-11 max-w-[calc(100%+1.25rem)] cursor-pointer items-center gap-1.5 rounded-control px-2.5 text-label font-medium hover:bg-subtle md:min-h-9">
          <span className="min-w-0 truncate">{label}</span>
          <Icon name="down" size={12} />
        </button>
      )}
    />
  );
}
