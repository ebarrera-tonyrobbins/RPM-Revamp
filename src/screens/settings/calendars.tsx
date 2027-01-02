"use client";

import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { colorOf, nameOfBlock, openBlocks } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { OwnPage } from "./own-page";
import { Facts } from "./part";

const CALENDARS = [
  { name: "Google Calendar", how: "You’ll sign in with Google and pick which calendars RPM may read." },
  { name: "Apple Calendar", how: "You’ll use a password Apple makes just for RPM. Your own stays with you." },
  { name: "Outlook", how: "You’ll sign in with Microsoft, for work or at home." },
];

/** How calendars will work. None can be connected yet, so there's nothing here to press that would only pretend. */
export function CalendarsScreen() {
  const ui = useUi();
  return (
    <OwnPage title="Calendars">
      <p className="max-w-[34rem] text-heading font-medium tracking-tight text-pretty">RPM can&rsquo;t connect to a calendar yet. When it can, your plan will fit around what&rsquo;s already there.</p>
      <div className="mt-8 grid items-center gap-x-14 gap-y-8 md:grid-cols-2">
        <Morning />
        <Facts
          items={[
            ["It will read three things:", "what an appointment is called, its day and its time. Not who’s coming, and not the notes."],
            ["Appointments stay where they are.", "RPM never moves or changes one."],
            ["Block Time stays in RPM.", "It’s only written to your calendar when you say yes, each time."],
          ]}
        />
      </div>
      <section aria-labelledby="which" className="mt-14">
        <h2 id="which" className="text-title font-medium tracking-tight">
          Which ones
        </h2>
        <ul className="mt-2">
          {CALENDARS.map(({ name, how }) => (
            <li key={name} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
              <div>
                <h3 className="text-title">{name}</h3>
                <p className="text-label text-pretty text-muted">{how}</p>
              </div>
              <span className="shrink-0 text-label text-muted">Not yet</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button variant="secondary" onClick={() => ui.go("/week/calendar")}>
          Open the RPM calendar
        </Button>
        <p className="min-w-0 flex-1 basis-60 text-label text-pretty text-muted">Until then, you can add your appointments there by hand.</p>
      </div>
    </OwnPage>
  );
}

/** The calendar's own faint stripes: this one doesn't move */
const FIXED = "bg-[repeating-linear-gradient(135deg,transparent_0_5px,color-mix(in_oklab,var(--aui-subtle)_75%,transparent)_5px_10px)]";

/** A morning with both kinds of time, drawn the way the calendar draws them */
function Morning() {
  const data = useData();
  const block = openBlocks(data).find((one) => one.result.trim());
  const rows = [
    { at: "9 AM", name: "Dentist", from: "From your calendar", high: "h-14" },
    { at: "10 AM", name: block ? nameOfBlock(block) : "Time for what matters most", from: "Block Time, from RPM", high: "min-h-28", mine: true },
    { at: "12 PM", name: "Lunch with Sam", from: "From your calendar", high: "h-14" },
  ];
  return (
    <div role="group" aria-label="An example" className="flex flex-col gap-1.5 rounded-card bg-surface p-5 shadow-card">
      {rows.map(({ at, name, from, high, mine }) => (
        <div key={at} className="flex gap-4">
          <span className="w-11 shrink-0 pt-1.5 text-right text-caption text-muted tabular-nums">{at}</span>
          <div className={`${colorOf(data, block?.categoryId)} ${high} min-w-0 flex-1 rounded-small px-3 py-2 text-caption ${mine ? "bg-life-soft text-life-ink ring-1 ring-life-ink/15 ring-inset" : `text-muted ring-1 ring-line ring-inset ${FIXED}`}`}>
            <p className="line-clamp-3 font-medium wrap-anywhere">{name}</p>
            <p>{from}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
