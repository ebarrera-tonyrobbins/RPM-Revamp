"use client";

import { useState } from "react";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import type { One } from "@/lib/transfer";
import { More } from "./remarks";
import type { Seen } from "./use-file";
import { count } from "./words";

const SHOWN = 12;
/** Who came along. Each name can be someone who's already here. */
export function People({ people, seen }: { people: One<"people">[]; seen: Seen }) {
  const [all, setAll] = useState(false);
  const { sorted, choices, change } = seen;
  const here = sorted.base.people.filter((one) => one.name.trim());
  const shown = all ? people : people.slice(0, SHOWN);
  const joins = people.some((one) => here.some((other) => other.id === choices.people[one.item.id]));
  return (
    <>
      <p>
        {people.length === 1 ? "This person comes" : `These ${count(people.length)} people come`} along.{joins && " Someone you have here already stays one person."}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {shown.map(({ key, item }) => {
          const choice = choices.people[item.id] ?? "new";
          const same = here.find((one) => one.id === choice);
          const set = (to: string) => change((draft) => void (draft.people[item.id] = to));
          const said = choice === "out" ? `${item.name}, left out` : same && same.name.trim() !== item.name.trim() ? `${item.name} is ${same.name}` : item.name;
          return (
            <li key={key} className="max-w-full">
              <DropdownMenu
                title={item.name}
                aria-label={item.name}
                className="max-w-full"
                items={[
                  { label: here.length ? "Someone new" : "Bring them along", checked: choice === "new", onSelect: () => set("new") },
                  ...here.map((one) => ({ label: `The same as ${one.name}`, checked: one.id === choice, onSelect: () => set(one.id) })),
                  { label: "Leave them out", divider: true, checked: choice === "out", onSelect: () => set("out") },
                ]}
                trigger={({ triggerProps }) => (
                  <button
                    type="button"
                    {...triggerProps}
                    aria-label={`${said}. Change`}
                    className={`press min-h-11 max-w-full cursor-pointer truncate rounded-full px-4 text-label shadow-[inset_0_0_0_1px_var(--aui-border)] hover:bg-subtle md:min-h-9 ${choice === "out" ? "" : "text-ink"}`}
                  >
                    {said}
                  </button>
                )}
              />
            </li>
          );
        })}
      </ul>
      {shown.length < people.length && <More onClick={() => setAll(true)}>{`Show the other ${count(people.length - shown.length)}`}</More>}
    </>
  );
}
