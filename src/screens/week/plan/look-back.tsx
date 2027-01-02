"use client";

import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { InlineText, SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useToday } from "@/components/shared/use-now";
import { addWin, weekIn } from "@/lib/data/actions";
import { colorOf, weekPlan } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Day, Win } from "@/lib/data/types";
import { addDays, format, weekOf } from "@/lib/dates";
import { Catch } from "./catch";
import type { PartProps } from "./parts";
import { Unfinished } from "./unfinished";

/** Stage 3 starts by learning from the week before: what to celebrate, what didn't happen and why, and what's still unfinished. */
export function LookBack({ week, caught }: PartProps) {
  const data = useData();
  const before = addDays(week, -7);
  const { missed } = weekPlan(data, week);
  return (
    <div className="flex flex-col gap-10">
      <section className="grid gap-x-10 gap-y-8 md:grid-cols-2">
        <Wins week={before} kind="win" title="What can you celebrate?" label="A win" first="Something you achieved" />
        <Wins week={before} kind="moment" title="Any magic moments?" label="A magic moment" first="Something to remember" />
      </section>
      <section>
        <SectionTitle as="h3">What didn&apos;t happen, and why?</SectionTitle>
        <div className="mt-1">
          <InlineText label="What didn't happen, and why?" placeholder="Just so you know for next time" value={missed} onChange={(text) => update((draft) => void (weekIn(draft, week).missed = text), { merge: "missed" })} className="text-body" />
        </div>
      </section>
      <Unfinished week={week} caught={caught} />
    </div>
  );
}

function Wins({ week, kind, title, label, first }: { week: Day; kind: Win["kind"]; title: string; label: string; first: string }) {
  const data = useData();
  const now = useToday();
  const days = weekOf(week).filter((day) => day <= now);
  const wins = data.wins.filter((win) => win.kind === kind && days.includes(win.day)).sort((a, b) => b.day.localeCompare(a.day));
  const change = (id: string, next: Partial<Win>, merge?: string) => update((draft) => void Object.assign(draft.wins.find((one) => one.id === id) ?? {}, next), { merge });
  return (
    <div className="min-w-0">
      <SectionTitle as="h3">
        {title} {kind === "moment" && <Tip id="moments" />}
      </SectionTitle>
      <ul>
        {wins.map((win) => (
          <li key={win.id} className={`${colorOf(data, win.categoryId)} flex items-start gap-2 border-b border-line py-1.5`}>
            <div className="min-w-0 flex-1 py-1.5">
              <InlineText label={label} placeholder={first} value={win.text} onChange={(text) => change(win.id, { text }, `win-${win.id}`)} className="text-body" />
            </div>
            <DropdownMenu
              align="end"
              title="Which day was it?"
              items={[
                ...days.map((day) => ({ label: format(day, { weekday: "long" }), checked: day === win.day, onSelect: () => change(win.id, { day }) })),
                { label: "Take it out", divider: true, onSelect: () => update((draft) => void (draft.wins = draft.wins.filter((one) => one.id !== win.id)), "Taken out") },
              ]}
              trigger={({ triggerProps }) => (
                <button type="button" {...triggerProps} aria-label={`${format(win.day, { weekday: "long" })}. Change the day of: ${win.text}`} className="press -my-0.5 flex h-11 -mr-1.5 min-w-11 cursor-pointer items-center justify-end rounded-small px-1.5 text-label text-muted hover:bg-subtle hover:text-ink md:my-0 md:h-10">
                  {format(win.day, { weekday: "short" })}
                </button>
              )}
            />
          </li>
        ))}
      </ul>
      <Catch label={`Add: ${label.toLowerCase()}`} placeholder={wins.length ? "What else?" : first} onKeep={(text) => update((draft) => addWin(draft, text, kind, { day: days.at(-1) }))} />
    </div>
  );
}
