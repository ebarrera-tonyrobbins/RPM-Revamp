"use client";

import type { ReactNode } from "react";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { categoriesOf, colorOf, findCategory } from "@/lib/data/select";
import { addCommon } from "@/lib/data/actions";
import { quietly, useData } from "@/lib/data/store";
import { LIFE_AREAS } from "@/lib/grouping";
import { Icon } from "./icon";
import { Button } from "@/components/ui/button";

/** A dot in the category's color. Its name always sits nearby, so nobody has to tell colors apart. */
export const Dot = ({ className = "" }: { className?: string }) => <span aria-hidden="true" className={`size-2 shrink-0 rounded-full bg-life-ink ${className}`} />;

/** The category's name with its color. Nothing when there isn't one. */
export function CategoryLabel({ id, className = "text-caption" }: { id: string; className?: string }) {
  const data = useData();
  const category = findCategory(data, id);
  if (!category) return null;
  return (
    <span className={`${colorOf(data, id)} inline-flex max-w-full min-w-0 items-center gap-1.5 text-life-ink ${className}`}>
      <Dot />
      <span dir="auto" className="truncate">{category.name || "A category without a name"}</span>
    </span>
  );
}

/** Choose which part of life something belongs to */
export function CategoryPicker({ value, onChange, children, button, allowNone = false, align }: { value: string; onChange: (id: string) => void; children?: ReactNode; /** Words for a big button that opens it, when this is the next thing to do */ button?: string; allowNone?: boolean; align?: "start" | "end" }) {
  const data = useData();
  const category = findCategory(data, value);
  const mine = categoriesOf(data);
  const common = LIFE_AREAS.filter((area) => !mine.some((one) => one.name === area.name)).map((area) => ({
    label: area.name,
    icon: (
      <span className={`life-${area.color}`}>
        <span className="block size-2.5 rounded-full bg-life-ink" />
      </span>
    ),
    onSelect: () => {
      let id = "";
      // Part of the same step: undoing the choice also takes the new category away
      quietly((draft) => void (id = addCommon(draft, area.name)));
      onChange(id);
    },
  }));
  return (
    <DropdownMenu
      className={`max-w-full min-w-0 ${button ? "w-full" : ""}`}
      align={align}
      title="Which part of life is this for?"
      items={[
        ...mine.map((one) => ({
          label: one.name || "A category without a name",
          icon: (
            <span className={colorOf(data, one.id)}>
              <span className="block size-2.5 rounded-full bg-life-ink" />
            </span>
          ),
          checked: one.id === value,
          onSelect: () => onChange(one.id),
        })),
        ...(mine.length ? [{ label: "Another part of life", divider: true, submenu: common }] : common),
        ...(allowNone && value ? [{ label: "No category", divider: true, onSelect: () => onChange("") }] : []),
      ]}
      trigger={({ triggerProps }) => button ? <Button size="lg" className="w-full" {...triggerProps}>{button}</Button> : (
        <button type="button" {...triggerProps} aria-label={`Category: ${category?.name || "none yet"}`} className="press -mx-2 flex min-h-11 max-w-[calc(100%+1rem)] md:min-h-9 cursor-pointer items-center gap-1.5 rounded-small px-2 text-label">
          {children ?? (
            <>
              <span dir="auto" className="truncate">{category ? category.name || "A category without a name" : "Choose a category"}</span>
              <Icon name="down" size={12} />
            </>
          )}
        </button>
      )}
    />
  );
}
