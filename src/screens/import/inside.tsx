"use client";

import { useState } from "react";
import { nameOfBlock } from "@/lib/data/select";
import { NO_CATEGORY, type One } from "@/lib/transfer";
import { Choice } from "./menu";
import { More } from "./remarks";
import type { Seen } from "./use-file";
import { count } from "./words";

type Thing = One<"blocks"> | One<"projects">;
const isBlock = (one: Thing): one is One<"blocks"> => one.kind === "blocks";
const ORDER = { open: 0, aside: 1, stays: 2, ahead: 3, history: 4 };

/** The projects and the unfinished Results in a category. What's finished is a number, since it goes to its own day in the Journal. */
export function insideOf({ sorted }: Seen, id: string): Thing[] {
  const mine = (one: Thing) => (one.item.categoryId || (sorted.found.own ? "" : NO_CATEGORY)) === id && one.place !== "history" && one.fate === "new" && !(isBlock(one) && one.place === "stays");
  return [...sorted.lists.projects.filter(mine), ...sorted.lists.blocks.filter(mine).sort((a, b) => ORDER[a.place] - ORDER[b.place] || b.item.createdOn.localeCompare(a.item.createdOn))];
}

const STEP = 12;
export function Inside({ list, seen }: { list: Thing[]; seen: Seen }) {
  const [shown, setShown] = useState(STEP);
  return (
    <div className="pb-2">
      <ul>
        {list.slice(0, shown).map((one) => (
          <Row key={one.key} one={one} seen={seen} />
        ))}
      </ul>
      {list.length > shown && <More onClick={() => setShown(shown + 50)}>{`Show ${list.length - shown > 50 ? "50 more" : `the other ${count(list.length - shown)}`}`}</More>}
    </div>
  );
}

const WHERE = { open: "Ready to choose", aside: "Set aside", out: "Stays in your file" };
function Row({ one, seen: { choices, change } }: { one: Thing; seen: Seen }) {
  const name = isBlock(one) ? nameOfBlock(one.item) : one.item.result;
  const usual = isBlock(one) ? (one.place === "aside" ? (choices.older === "none" ? "out" : "aside") : "open") : one.place === "stays" ? "out" : "in";
  const now = (isBlock(one) ? choices.blocks : choices.projects)[one.item.id] ?? usual;
  const set = (to: "open" | "aside" | "out" | "in") =>
    change((draft) => {
      if (isBlock(one)) draft.blocks[one.item.id] = to as "open" | "aside" | "out";
      else draft.projects[one.item.id] = to as "in" | "out";
    });
  return (
    <li className="flex flex-col gap-x-6 border-t border-line py-3 first:border-0 md:flex-row md:items-start md:justify-between">
      <div className={`min-w-0 flex-1 ${now === "out" ? "text-muted" : ""}`}>
        <p dir="auto" className="text-body font-medium text-pretty wrap-anywhere">{name}</p>
        {one.item.purpose && <p dir="auto" className="mt-0.5 line-clamp-3 text-label text-pretty wrap-anywhere text-muted">{one.item.purpose}</p>}
      </div>
      <div className="shrink-0 md:-mt-1.5">
        {isBlock(one) ? (
          <Choice
            name={`Where “${name}” goes: ${WHERE[now as "open"]}`}
            label={WHERE[now as "open"]}
            items={[
              { label: WHERE.open, description: "It waits for when you plan your week", checked: now === "open", onSelect: () => set("open") },
              { label: WHERE.aside, description: "Kept, but out of every plan", checked: now === "aside", onSelect: () => set("aside") },
              { label: WHERE.out, checked: now === "out", onSelect: () => set("out") },
            ]}
          />
        ) : (
          <Choice
            name={`Where the project “${name}” goes: ${now === "in" ? "Projects" : WHERE.out}`}
            label={now === "in" ? "A project" : one.place === "stays" ? "Archived, stays in your file" : WHERE.out}
            items={[
              { label: "Bring it as a project", checked: now === "in", onSelect: () => set("in") },
              { label: WHERE.out, description: "Its Results still come along", checked: now === "out", onSelect: () => set("out") },
            ]}
          />
        )}
      </div>
    </li>
  );
}
