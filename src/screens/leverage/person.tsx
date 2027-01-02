"use client";

import { useId, useState } from "react";
import { InlineText } from "@/components/shared/text";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { update } from "@/lib/data/store";
import type { Person } from "@/lib/data/types";
import { MenuWord } from "../today/bits";

/** Someone's name, and what can be done with it. They can only be removed when nothing is with them. */
export function PersonMenu({ person, holds, small = false }: { person: Person; holds: boolean; small?: boolean }) {
  const field = useId();
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState(person.name);
  const [before, setBefore] = useState(person.name);
  const look = small ? "text-body" : "text-title font-medium tracking-tight";
  const rename = () => {
    setNaming(true);
    setName(person.name);
    setBefore(person.name);
    // After the menu has given the focus back
    window.setTimeout(() => document.getElementById(field)?.focus(), 30);
  };
  const save = (next: string) => update((draft) => void draft.people.forEach((one) => one.id === person.id && (one.name = next)), { merge: `person-${person.id}` });
  const done = () => {
    // Nobody ends up without a name
    if (naming && !name.trim()) save(before);
    setNaming(false);
  };
  if (naming)
    return (
      <div className="self-start" onBlur={done} onKeyDown={(e) => e.key === "Escape" && done()}>
        <InlineText
          id={field}
          label="Name"
          placeholder="Their name"
          value={name}
          className={look}
          onDone={done}
          onChange={(next) => {
            setName(next);
            if (next.trim()) save(next);
          }}
        />
      </div>
    );
  const label = <span dir="auto" className={`block max-w-[16rem] truncate md:max-w-[9rem] ${look}`}>{person.name}</span>;
  const menu = (
    <DropdownMenu
      className="self-start"
      aria-label={person.name}
      items={[
        { label: "Rename", onSelect: rename },
        ...(holds ? [] : [{ label: "Remove", danger: true, divider: true, onSelect: () => update((draft) => void (draft.people = draft.people.filter((one) => one.id !== person.id)), `${person.name} removed`) }]),
      ]}
      trigger={({ triggerProps }) => (
        <MenuWord {...triggerProps} aria-label={`${person.name}. Rename${holds ? "" : " or remove"}`}>
          {label}
        </MenuWord>
      )}
    />
  );
  return small ? menu : <h2 className="self-start">{menu}</h2>;
}
