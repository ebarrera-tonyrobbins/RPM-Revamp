"use client";

import { Tip } from "@/components/shared/tip";
import { InlineText } from "@/components/shared/text";
import { useToday } from "@/components/shared/use-now";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { addWin } from "@/lib/data/actions";
import { findBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Day, Win } from "@/lib/data/types";
import { format, weekOf } from "@/lib/dates";
import { Catch } from "./catch";
import { focusOn } from "../hours/focus";

export const daysSoFar = (week: Day, now: Day) => weekOf(week).filter((day) => day <= now);
const FEW = 4;

/** What went well, in their own words and large, on the light. Results they reached are already there, with the why that carried them. */
export function Wins({ week, kind, title, label, first }: { week: Day; kind: Win["kind"]; title: string; label: string; first: string }) {
  const data = useData();
  const days = daysSoFar(week, useToday());
  // From Monday on, so what they add lands right above the line they're writing on
  const wins = data.wins.filter((win) => win.kind === kind && days.includes(win.day)).reverse().sort((a, b) => a.day.localeCompare(b.day));
  const size = wins.length > FEW ? "text-title" : "text-heading";
  const line = `catch-${kind}`;
  const change = (id: string, next: Partial<Win>, merge?: string) => update((draft) => void Object.assign(draft.wins.find((one) => one.id === id) ?? {}, next), { merge });
  const remove = (id: string) => {
    update((draft) => void (draft.wins = draft.wins.filter((one) => one.id !== id)), "Taken out");
    focusOn(line);
  };
  return (
    <div className="min-w-0">
      <h3 className="flex items-center gap-1 text-label">
        {title} {kind === "moment" && <Tip id="moments" />}
      </h3>
      <ul className={wins.length ? "mt-1" : ""}>
        {wins.map((win) => {
          const why = win.kind === "win" && findBlock(data, win.blockId)?.purpose;
          return (
            <li key={win.id} className="settle flex items-start gap-2 py-1">
              <div className="min-w-0 flex-1 py-1">
                <InlineText label={label} placeholder={first} value={win.text} onChange={(text) => change(win.id, { text }, `win-${win.id}`)} className={`${size} font-medium tracking-tight text-pretty`} />
                {why && <p className="text-label text-pretty wrap-anywhere">{why}</p>}
              </div>
              <DropdownMenu
                align="end"
                title="Which day was it?"
                items={[
                  ...days.map((day) => ({ label: format(day, { weekday: "long" }), checked: day === win.day, onSelect: () => change(win.id, { day }) })),
                  { label: "Take it out", divider: true, onSelect: () => remove(win.id) },
                ]}
                trigger={({ triggerProps }) => (
                  <button
                    type="button"
                    {...triggerProps}
                    aria-label={`${format(win.day, { weekday: "long" })}. Change the day of: ${win.text}`}
                    className="press -mr-1.5 flex h-11 min-w-11 cursor-pointer items-center justify-end rounded-small px-1.5 text-label hover:bg-white/15"
                  >
                    {format(win.day, { weekday: "short" })}
                  </button>
                )}
              />
            </li>
          );
        })}
      </ul>
      <Catch id={line} draft={`${kind}-${week}`} label={`Add: ${label.toLowerCase()}`} placeholder={wins.length ? "What else?" : first} size={wins.length ? "text-body" : "text-heading"} onKeep={(text) => update((draft) => addWin(draft, text, kind, { day: days.at(-1) }))} />
    </div>
  );
}
