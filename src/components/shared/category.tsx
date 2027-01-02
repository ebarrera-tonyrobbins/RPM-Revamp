"use client";

import type { ReactNode } from "react";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { categoriesOf, colorOf, findCategory } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { Icon } from "./icon";
import { useUi } from "./ui-context";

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
      <span className="truncate">{category.name || "A category without a name"}</span>
    </span>
  );
}

/** Choose which part of life something belongs to */
export function CategoryPicker({ value, onChange, children, allowNone = false, align }: { value: string; onChange: (id: string) => void; children?: ReactNode; allowNone?: boolean; align?: "start" | "end" }) {
  const data = useData();
  const ui = useUi();
  const category = findCategory(data, value);
  return (
    <DropdownMenu
      className="max-w-full min-w-0"
      align={align}
      title="Which part of life is this for?"
      items={[
        ...categoriesOf(data).map((one) => ({
          label: one.name || "A category without a name",
          icon: (
            <span className={colorOf(data, one.id)}>
              <span className="block size-2.5 rounded-full bg-life-ink" />
            </span>
          ),
          checked: one.id === value,
          onSelect: () => onChange(one.id),
        })),
        ...(categoriesOf(data).length ? [] : [{ label: "Name the parts of your life", description: "In My Life. It takes a minute.", onSelect: () => ui.go("/life") }]),
        ...(allowNone && value ? [{ label: "No category", divider: true, onSelect: () => onChange("") }] : []),
      ]}
      trigger={({ triggerProps }) => (
        <button type="button" {...triggerProps} aria-label={`Category: ${category?.name || "none yet"}`} className="press -mx-2 flex min-h-11 max-w-[calc(100%+1rem)] md:min-h-9 cursor-pointer items-center gap-1.5 rounded-small px-2 text-label">
          {children ?? (
            <>
              <span className="truncate">{category ? category.name || "A category without a name" : "Choose a category"}</span>
              <Icon name="down" size={12} />
            </>
          )}
        </button>
      )}
    />
  );
}
