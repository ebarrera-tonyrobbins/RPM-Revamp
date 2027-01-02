"use client";

import { useRef, useState } from "react";
import { InlineText } from "@/components/shared/text";
import { quietly, update } from "@/lib/data/store";
import type { Category } from "@/lib/data/types";
import { edit } from "./parts";

/** The name of a part of life, changed right there. An emptied one is never saved, and gets its old name back. */
export function NameField({ category }: { category: Category }) {
  const before = useRef(category.name);
  const [blank, setBlank] = useState(false);
  return (
    <div
      onFocus={() => (before.current = category.name)}
      onBlur={() => {
        if (!blank) return;
        setBlank(false);
        // Letter by letter, the last thing saved was only the beginning of it
        quietly((draft) => edit(draft, category.id, { name: before.current }));
      }}
    >
      <InlineText
        label="Name of this part of life"
        placeholder="Name this part of life"
        value={blank ? "" : category.name}
        onChange={(name) => {
          setBlank(!name.trim());
          if (name.trim()) update((draft) => edit(draft, category.id, { name }), { merge: `name-${category.id}` });
        }}
      />
    </div>
  );
}
