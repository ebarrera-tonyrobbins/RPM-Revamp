"use client";

import { useId } from "react";
import { CategoryLabel } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { colorOf } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { addDays, format, nameOf } from "@/lib/dates";
import { EditDay, EditEntry } from "./edit";
import { dateOf, type Entry, type JournalDay } from "./entries";
import { Press, Words } from "./words";

export type Editing = { id: string | null; set: (id: string | null) => void };

/** Magic moments are large and in the color of their part of life. Wins and Results stay quiet beside them. */
const LOOK: Record<Entry["kind"], string> = {
  moment: "text-heading font-medium tracking-tight text-life-ink",
  result: "text-body font-medium",
  win: "text-body",
};
const SAY = { moment: "Magic moment", result: "Result", win: "Win" };

/** One day, in the person's own words */
export function Day({ day, now, except, editing }: { day: JournalDay; now: string; /** Already told, on the light */ except?: string; editing: Editing }) {
  const title = useId();
  const near = day.day >= addDays(now, -1);
  const entries = day.entries.filter((entry) => entry.id !== except);
  const learned = day.learned && except !== "learned";
  const who = day.who && except !== "who";
  if (!entries.length && !learned && !who) return null;
  return (
    <section aria-labelledby={title} id={`day-${day.day}`} className="grid scroll-mt-24 gap-x-8 gap-y-3 md:grid-cols-[9rem_minmax(0,1fr)]">
      <h2 id={title} tabIndex={-1} className="flex items-baseline gap-2 self-start text-label outline-none md:flex-col md:gap-0 md:pt-1">
        <span className="font-medium">{except ? `Also ${near ? nameOf(day.day).toLowerCase() : "that day"}` : near ? nameOf(day.day) : format(day.day, { weekday: "long" })}</span>
        <span className="text-muted">{near ? format(day.day, { month: "long", day: "numeric" }) : dateOf(day.day, now)}</span>
      </h2>
      <div className="flex min-w-0 flex-col gap-5">
        {entries.length > 0 && (
          <ul className="flex flex-col gap-5">
            {entries.map((entry) => (
              <li key={entry.id}>
                <Told entry={entry} editing={editing} />
              </li>
            ))}
          </ul>
        )}
        {learned && <Line day={day} about="learned" label="What you learned" editing={editing} />}
        {who && <Line day={day} about="who" label="Who you were" editing={editing} />}
      </div>
    </section>
  );
}

function Told({ entry, editing }: { entry: Entry; editing: Editing }) {
  const data = useData();
  const ui = useUi();
  const look = LOOK[entry.kind];
  const color = colorOf(data, entry.categoryId);
  if (editing.id === entry.id && !entry.from)
    return (
      <div className={`${color} settle`}>
        <EditEntry entry={entry} className={look} onDone={() => editing.set(null)} />
      </div>
    );
  const open = () => (entry.from ? ("block" in entry.from ? ui.openResult(entry.from.block) : ui.go(`/projects/${entry.from.project}`)) : editing.set(entry.id));
  return (
    <div className={`${color} flex gap-2.5`}>
      {entry.kind !== "moment" && <Icon name="check" className="mt-1 text-life-ink" />}
      <div className={`min-w-0 flex-1 ${entry.kind === "win" ? "md:flex md:items-start md:justify-between md:gap-6" : ""}`}>
        <Press id={`entry-${entry.id}`} onPress={open} label={`${entry.from ? "Open" : "Change"}: ${SAY[entry.kind]}, ${entry.text}`}>
          <Words text={entry.text} className={look} />
        </Press>
        {entry.why && <p dir="auto" className="text-label text-pretty wrap-anywhere text-muted">{entry.why}</p>}
        <CategoryLabel id={entry.categoryId} className={`mt-1 text-caption ${entry.kind === "win" ? "md:mt-1.5 md:max-w-[40%] md:shrink-0" : ""}`} />
      </div>
    </div>
  );
}

function Line({ day, about, label, editing }: { day: JournalDay; about: "learned" | "who"; label: string; editing: Editing }) {
  const id = `${about}-${day.day}`;
  return (
    <div>
      <h3 className="text-caption text-muted">{label}</h3>
      {editing.id === id ? (
        <EditDay day={day.day} about={about} value={day[about]} label={label} className="text-body" onDone={() => editing.set(null)} />
      ) : (
        <Press id={`entry-${id}`} onPress={() => editing.set(id)} label={`Change: ${label}, ${day[about]}`}>
          <Words text={day[about]} className="text-body" />
        </Press>
      )}
    </div>
  );
}
