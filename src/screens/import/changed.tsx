"use client";

import { useState } from "react";
import { SectionTitle } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { Data } from "@/lib/data/types";
import type { Kind, One, Sorted } from "@/lib/transfer";
import { More } from "./remarks";
import type { Seen } from "./use-file";
import { clock, duration } from "@/lib/dates";
import { dated, listed } from "./words";

type Row = { key: string; name: string; mine: string; theirs: string; both: boolean };
const SHOWN = 8;

/** What's different from what's already here. Nothing is written over unless they can see it here first. */
export function Changed({ seen }: { seen: Seen }) {
  const { sorted, choices, change } = seen;
  const [shown, setShown] = useState(SHOWN);
  const rows = rowsOf(sorted);
  if (!rows.length) return null;
  const all = (theirs: boolean) => change((draft) => rows.forEach((row) => void (draft.theirs[row.key] = theirs)));
  const both = rows.some((row) => row.both);
  return (
    <section>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <SectionTitle>{both ? "Different here and in the file" : "Changed since last time"}</SectionTitle>
        {rows.length > 2 && (
          <div className="-mx-3 flex">
            <Button size="sm" variant="ghost" onClick={() => all(false)}>
              Keep all of mine
            </Button>
            <Button size="sm" variant="ghost" onClick={() => all(true)}>
              Take all from the file
            </Button>
          </div>
        )}
      </div>
      <ul>
        {rows.slice(0, shown).map((row) => (
          <li key={row.key} className="flex flex-col gap-3 border-b border-line py-4 md:flex-row md:items-start md:justify-between md:gap-8">
            <div className="min-w-0 flex-1">
              <p dir="auto" className="text-body font-medium text-pretty wrap-anywhere">{row.name}</p>
              <p className="mt-0.5 line-clamp-3 text-label text-pretty wrap-anywhere">
                <span className="text-muted">Here: </span>
                {row.mine}
              </p>
              <p className="mt-0.5 line-clamp-3 text-label text-pretty wrap-anywhere">
                <span className="text-muted">In the file: </span>
                {row.theirs}
              </p>
            </div>
            <SegmentedControl
              size="sm"
              className="self-start"
              aria-label={`Which one for ${row.name}`}
              options={[
                { value: "mine", label: "Keep mine" },
                { value: "theirs", label: "Use the file's" },
              ]}
              value={choices.theirs[row.key] ? "theirs" : "mine"}
              onChange={(to) => change((draft) => void (draft.theirs[row.key] = to === "theirs"))}
            />
          </li>
        ))}
      </ul>
      {rows.length > shown && <More onClick={() => setShown(shown + 50)}>Show more</More>}
    </section>
  );
}

function rowsOf({ lists, base, found }: Sorted): Row[] {
  const life = (["vision", "purpose"] as const).flatMap((field) => (base[field].trim() && found[field] && base[field].trim() !== found[field] ? [{ key: `life:${field}`, name: field === "vision" ? "The vision for your life" : "The purpose behind it", mine: base[field], theirs: found[field], both: true }] : []));
  const kinds = ["categories", "projects", "blocks", "thoughts", "slots", "wins", "people", "plans", "groups", "handoffs"] as const;
  return [
    ...life,
    ...kinds.flatMap((kind) => {
      const different = (lists[kind] as One[]).filter((one) => one.fate === "changed" || one.fate === "both");
      if (!different.length) return [];
      const here = new Map((base[kind] as { id: string }[]).map((one) => [one.id, one]));
      return different.flatMap((one): Row[] => {
        const mine = here.get(one.here ?? "");
        if (!mine) return [];
        const [a, b] = [sayings(kind, mine, base), sayings(kind, one.item, base)];
        const other = a.findIndex((text, i) => text !== b[i]);
        // Only what's different is worth reading
        const pick = (said: string[]) => (other < 0 ? "Something small is different" : listedDifferences(said, a, b));
        return [{ key: one.key, name: a[0] || b[0] || "Something without a name", mine: pick(a), theirs: pick(b), both: one.fate === "both" }];
      });
    }),
  ];
}
const listedDifferences = (said: string[], a: string[], b: string[]) => said.filter((_, i) => a[i] !== b[i]).map((text) => text || "nothing").slice(0, 3).join(" · ");

/** What someone would call the parts of it, in the same order for both sides */
function sayings(kind: Kind, one: unknown, data: Data): string[] {
  const row = one as Record<string, unknown> & { actions?: { text: string; must: boolean; minutes: number; status: string }[] };
  const text = (name: string) => String(row[name] ?? "").trim();
  const items = (name: string) => listed(((row[name] as { text: string }[] | undefined) ?? []).map((item) => item.text));
  const day = (name: string, before: string) => (text(name) ? `${before} ${dated(text(name))}` : "");
  switch (kind) {
    case "categories":
      return [text("name"), text("vision"), text("purpose"), items("roles"), items("thrive"), items("resources"), items("oneYear"), items("ninetyDays"), row.archived ? "Put away" : "In use"];
    case "blocks":
    case "projects":
      return [
        text("result"),
        text("achievedOn") ? day("achievedOn", "Reached on") : row.resting ? "Set aside" : "Still open",
        text("purpose"),
        listed((row.actions ?? []).map((action) => `${action.text} (${listed([duration(action.minutes), action.must && "a must", action.status === "done" && "done"])})`)),
        day("by", "By"),
        text("role"),
      ];
    case "slots": {
      const start = row.start as number | null;
      return [text("title") || (data.blocks.find((block) => block.id === row.blockId)?.result ?? "Time"), `${text("day") ? dated(text("day")) : "No day yet"}${start === null || start === undefined ? "" : ` at ${clock(start)}`}`, duration(Number(row.length) || 0)];
    }
    case "thoughts":
      return [text("text"), day("day", "For") || "For the week", row.resting ? "Set aside" : "Waiting"];
    case "wins":
      return [text("text"), day("day", "On")];
    default:
      return [text("name") || text("why"), text("purpose"), text("status")];
  }
}
