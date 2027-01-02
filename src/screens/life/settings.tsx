"use client";

import { Icon } from "@/components/shared/icon";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { categoriesOf } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import { LIFE_COLORS, type Category, type LifeColor } from "@/lib/data/types";
import { usePartActions } from "./part-actions";
import { AREAS, edit, nameOfPart } from "./parts";

const COLORS: Record<LifeColor, string> = { coral: "Coral", teal: "Teal", rose: "Rose", gold: "Gold", blue: "Blue", violet: "Violet", sky: "Sky" };
const ROUND = "press float flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-subtle md:size-9";

/** What's rarely changed about a part of life, in the corner of its light: the color, its side of life, and putting it away */
export function PartSettings({ category }: { category: Category }) {
  const data = useData();
  const { items, dialog } = usePartActions(category, { page: true });
  const name = nameOfPart(category);
  const change = (next: Partial<Category>) => update((draft) => edit(draft, category.id, next));
  const users = (color: LifeColor) => categoriesOf(data).filter((one) => one.color === color && one.id !== category.id);
  return (
    <div className="flex gap-2">
      <DropdownMenu
        align="end"
        title="Color"
        items={LIFE_COLORS.map((color) => ({
          label: COLORS[color],
          description: users(color).map(nameOfPart).join(", ") || undefined,
          icon: (
            <span className={`life-${color}`}>
              <span className="block size-3 rounded-full bg-life-ink" />
            </span>
          ),
          checked: color === category.color,
          onSelect: () => change({ color }),
        }))}
        trigger={({ triggerProps }) => (
          <button type="button" {...triggerProps} aria-label={`Color: ${COLORS[category.color]}`} title="Color" className={ROUND}>
            <span className="size-3.5 rounded-full bg-life-ink" />
          </button>
        )}
      />
      <DropdownMenu
        align="end"
        aria-label={`More for ${name}`}
        items={[
          ...AREAS.map((area) => ({ label: area, checked: area === category.area, onSelect: () => change({ area }) })),
          ...items,
        ]}
        trigger={({ triggerProps }) => (
          <button type="button" {...triggerProps} aria-label={`More for ${name}`} title="More" className={ROUND}>
            <Icon name="more" size={18} />
          </button>
        )}
      />
      {dialog}
    </div>
  );
}
