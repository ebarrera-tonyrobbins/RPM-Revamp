"use client";

import { Fragment, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { addDays, duration, format, nameOf, today, weekOf } from "@/lib/dates";
import { groupThoughts, minutesOf, newAction, newId, type Block } from "@/lib/rpm";
import { closeness, colorOf, freeTime, update, useData } from "@/lib/store";
import { Atmosphere } from "./atmosphere";
import { Icon, Label, PhoneBar } from "./bits";
import { Calendar } from "./calendar";
import { makeResult } from "./today";
import { useUi } from "./ui-context";

function Captured() {
  const data = useData();
  const ui = useUi();
  const [chosen, setChosen] = useState<string[]>([]);
  const [grouped, setGrouped] = useState(false);
  const items = data.thoughts.filter((thought) => !thought.day);
  const picked = items.filter((item) => chosen.includes(item.id));
  const groups = grouped
    ? groupThoughts(items.map((item) => newAction(item.text, { id: item.id }))).map((chunk) => ({
        title: chunk.title,
        items: items.filter((item) => chunk.items.some((other) => other.id === item.id)),
      }))
    : [{ title: "", items }];
  const take = (draft: typeof data) => void (draft.thoughts = draft.thoughts.filter((item) => !chosen.includes(item.id)));
  const days = weekOf(today()).filter((day) => day >= today());

  return (
    <section className="flex min-h-0 flex-col">
      <div className="px-4 pt-4 sm:px-6">
        <Label
          action={
            items.length > 1 && (
              <Button size="sm" variant="ghost" aria-pressed={grouped} onClick={() => setGrouped(!grouped)}>
                {grouped ? "Ungroup" : "Group for me"}
              </Button>
            )
          }
        >
          {items.length ? `${items.length} things captured` : "Nothing waiting"}
        </Label>
        <p className="mt-1 text-caption text-muted">{items.length ? "Which of these belong together? Pick them and make a Result." : "Whatever comes to mind, capture it. It waits for you here."}</p>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-4 py-3 sm:px-6">
        {groups.map((group) => (
          <Fragment key={group.title}>
            {group.title && (
              <div className="mt-3 flex items-center justify-between gap-2 first:mt-0">
                <h3 className="text-label font-semibold">{group.title}</h3>
                <Button size="sm" variant="ghost" aria-label={`Make a Result from ${group.title}`} onClick={() => ui.openBlock(makeResult(group.items))}>
                  Make a Result
                </Button>
              </div>
            )}
            <ul>
              {group.items.map((item) => (
                <li key={item.id} className="border-b border-line py-2.5">
                  <Checkbox
                    label={item.text}
                    checked={chosen.includes(item.id)}
                    onChange={(e) => setChosen(e.target.checked ? [...chosen, item.id] : chosen.filter((id) => id !== item.id))}
                  />
                </li>
              ))}
            </ul>
          </Fragment>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3 sm:px-6">
        {picked.length ? (
          <>
            <Button
              size="sm"
              onClick={() => {
                ui.openBlock(makeResult(picked));
                setChosen([]);
              }}
            >
              {`Make a Result from ${picked.length}`}
            </Button>
            <DropdownMenu
              side="top"
              align="end"
              aria-label="More for these"
              items={[
                {
                  label: "Add to a Result",
                  submenu: data.blocks
                    .filter((block) => !block.achieved)
                    .map((block) => ({
                      label: block.result || "Untitled Result",
                      onSelect: () => {
                        update((draft) => {
                          draft.blocks.find((other) => other.id === block.id)?.actions.push(...picked.map((item) => newAction(item.text)));
                          take(draft);
                        }, "Added to the Result");
                        setChosen([]);
                      },
                    })),
                },
                {
                  label: "Put on a day",
                  submenu: days.map((day) => ({
                    label: nameOf(day),
                    onSelect: () => {
                      update((draft) => draft.thoughts.forEach((item) => chosen.includes(item.id) && (item.day = day)), `Moved to ${nameOf(day).toLowerCase()}`);
                      setChosen([]);
                    },
                  })),
                },
                {
                  label: "Let it go",
                  description: "It doesn't need doing",
                  divider: true,
                  onSelect: () => {
                    update(take, "Let go");
                    setChosen([]);
                  },
                },
              ]}
              trigger={({ triggerProps }) => (
                <Button size="sm" variant="secondary" {...triggerProps}>
                  Something else
                </Button>
              )}
            />
          </>
        ) : (
          <Button size="sm" variant="secondary" icon={<Icon name="plus" />} onClick={ui.openCapture}>
            Capture
          </Button>
        )}
      </div>
    </section>
  );
}

/** "1.5h", short enough for a small cell */
const short = (minutes: number) => (minutes < 60 ? `${minutes}m` : `${Math.round((minutes / 60) * 10) / 10}h`);

const GRID = "grid grid-cols-7 sm:grid-cols-[minmax(0,1fr)_repeat(7,3.5rem)]";

/** Time already given to a Result on one day. An empty day takes an hour with one tap. */
function DayCell({ block, day }: { block: Block; day: string }) {
  const data = useData();
  const slots = data.slots.filter((slot) => slot.blockId === block.id && slot.day === day);
  const total = slots.reduce((sum, slot) => sum + slot.length, 0);
  const when = format(day, { weekday: "long" });
  const name = block.result || "Untitled Result";
  const set = (length: number) =>
    update((draft) => {
      draft.slots = draft.slots.filter((slot) => !(slot.blockId === block.id && slot.day === day));
      if (!length) return;
      const from = day === today() ? Math.ceil((new Date().getHours() * 60 + new Date().getMinutes()) / 30) * 30 : 9 * 60;
      const old = slots[0]?.start;
      draft.slots.push({ id: newId(), blockId: block.id, title: "", day, start: old !== undefined ? Math.min(old, 22 * 60 - length) : freeTime(draft, day, length, from), length });
    });
  const look = "mx-auto flex h-10 w-full items-center justify-center rounded-small text-caption max-sm:aspect-square max-sm:h-auto max-sm:max-w-10 max-sm:rounded-full outline-offset-1 outline-ink focus-visible:outline-2";
  if (day < today()) return <span className={`${look} ${total ? "bg-life-soft text-life" : "text-muted"}`}>{total ? short(total) : ""}</span>;
  if (!total)
    return (
      <button type="button" aria-label={`Give ${name} an hour on ${when}`} onClick={() => set(60)} className={`${look} cursor-pointer border border-dashed border-line text-muted hover:border-line-strong hover:text-ink`}>
        <Icon name="plus" size={12} />
      </button>
    );
  return (
    <DropdownMenu
      className="w-full"
      align="end"
      title={`Block Time on ${when}`}
      items={[
        ...[30, 60, 90, 120, 180].map((length) => ({ label: duration(length), checked: length === total, onSelect: () => set(length) })),
        { label: "Remove", danger: true, divider: true, onSelect: () => set(0) },
      ]}
      trigger={({ triggerProps }) => (
        <button type="button" {...triggerProps} aria-label={`${name}, ${duration(total)} on ${when}`} className={`${look} cursor-pointer bg-life font-semibold text-white`}>
          {short(total)}
        </button>
      )}
    />
  );
}

/** Phone: how the week's time is shared between the parts of life */
function WeekBars({ days }: { days: string[] }) {
  const data = useData();
  const shares = days.map((day) => {
    const parts = new Map<string, number>();
    for (const slot of data.slots.filter((one) => one.blockId && one.day === day)) {
      const color = colorOf(data, data.blocks.find((block) => block.id === slot.blockId)?.categoryId);
      parts.set(color, (parts.get(color) ?? 0) + slot.length);
    }
    return { day, parts: [...parts], total: [...parts.values()].reduce((sum, one) => sum + one, 0) };
  });
  const most = Math.max(60, ...shares.map((one) => one.total));
  const all = shares.reduce((sum, one) => sum + one.total, 0);
  return (
    <section className="mt-2 mb-3 rounded-[22px] bg-surface p-4 sm:hidden">
      <p className="text-[30px] leading-9 font-semibold tracking-tight">{duration(all)}</p>
      <p className="text-label text-muted">given to your Results</p>
      <div className="mt-4 grid grid-cols-7 gap-2">
        {shares.map(({ day, parts, total }) => (
          <div key={day} role="img" aria-label={`${format(day, { weekday: "long" })}, ${duration(total)}`} className="flex flex-col items-center">
            <div className="flex h-24 w-full max-w-7 flex-col justify-end gap-0.5">
              {parts.map(([color, minutes]) => (
                <span key={color} className={`${color} rounded-[5px] bg-life`} style={{ height: `${(minutes / most) * 100}%` }} />
              ))}
              {!total && <span className="h-1 rounded-full bg-line" />}
            </div>
            <span className={`mt-2 text-[11px] leading-4 ${day === today() ? "font-semibold" : "text-muted"}`}>{format(day, { weekday: "narrow" })}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Plan({ days }: { days: string[] }) {
  const data = useData();
  const ui = useUi();
  const inWeek = (block: Block) => data.slots.some((slot) => slot.blockId === block.id && days.includes(slot.day));
  const shown = data.blocks.filter((block) => !block.achieved || inWeek(block));
  const top = data.thrive.flatMap((id) => shown.find((block) => block.id === id) ?? []);
  const rest = shown.filter((block) => !top.includes(block));
  const row = (block: Block) => {
    const category = data.categories.find((other) => other.id === block.categoryId);
    return (
      <li key={block.id} className={`${colorOf(data, block.categoryId)} ${GRID} items-center gap-1 border-b border-line py-3 max-sm:rounded-[22px] max-sm:border-0 max-sm:bg-surface max-sm:p-4`}>
        <button type="button" onClick={() => ui.openBlock(block.id)} className="col-span-7 mb-1 min-w-0 cursor-pointer rounded-small pr-4 text-left outline-offset-2 outline-ink hover:underline focus-visible:outline-2 sm:col-span-1 sm:mb-0">
          <span className={`block text-label font-semibold wrap-anywhere ${block.achieved ? "line-through" : ""}`}>{block.result || "Untitled Result"}</span>
          <span className="block text-caption text-muted">
            {[category?.name, `${duration(minutesOf(block.actions.filter((action) => action.must)))} of musts`].filter(Boolean).join(", ")}
          </span>
        </button>
        {days.map((day) => (
          <span key={day} aria-hidden="true" className={`text-center text-[11px] leading-4 sm:hidden ${day === today() ? "font-semibold" : "text-muted"}`}>
            {format(day, { weekday: "narrow" })}
          </span>
        ))}
        {days.map((day) => (
          <DayCell key={day} block={block} day={day} />
        ))}
      </li>
    );
  };
  const perDay = days.map((day) => data.slots.filter((slot) => slot.blockId && slot.day === day).reduce((sum, slot) => sum + slot.length, 0));

  return (
    <div className="mx-auto max-w-5xl">
      <h2 className="pt-6 text-heading max-md:pt-3 font-semibold tracking-tight">3 to Thrive</h2>
      <p className="mt-1 mb-4 text-body text-muted">If you only get these three, it&apos;s still a great week.</p>
      {top.length ? (
        <ul className="grid gap-3 max-md:-mx-4 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:[scrollbar-width:none] max-md:overflow-x-auto max-md:scroll-px-4 max-md:px-4 xl:grid-cols-3">
          {top.map((block) => (
            <li key={block.id} className={`${colorOf(data, block.categoryId)} max-md:w-[82%] max-md:shrink-0 max-md:snap-start`}>
              <button
                type="button"
                onClick={() => ui.openBlock(block.id)}
                className="field flex h-full w-full cursor-pointer flex-col items-start rounded-card p-5 pb-32 max-md:min-h-72 max-md:rounded-[28px] text-left outline-offset-2 outline-ink focus-visible:outline-2"
              >
                <Atmosphere up={closeness(block)} />
                <span className="text-title font-semibold tracking-tight">{block.result || "Untitled Result"}</span>
                <span className="mt-2 text-label">{block.purpose || "Why is it a must?"}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-label">Open a Result and star it to put it here.</p>
      )}
      <div className="mt-10">
        <Label
          action={
            <Button size="sm" variant="ghost" icon={<Icon name="plus" />} onClick={() => ui.openBlock(makeResult([]))}>
              New Result
            </Button>
          }
        >
          Give every Result its time
        </Label>
      </div>
      <WeekBars days={days} />
      <div className={`${GRID} max-sm:hidden items-end gap-1 border-b border-line-strong py-2 text-center text-caption`}>
        <span className="hidden text-left text-muted sm:block">Time given to Results</span>
        {days.map((day, i) => (
          <span key={day} className={day === today() ? "font-semibold" : "text-muted"}>
            <span className="block">{format(day, { weekday: "short" })}</span>
            <span className="block">{perDay[i] ? duration(perDay[i]) : "0h"}</span>
          </span>
        ))}
      </div>
      <ul className="max-sm:flex max-sm:flex-col max-sm:gap-3">{[...top, ...rest].map(row)}</ul>
    </div>
  );
}

/** start: what a phone shows first */
export function Week({ start = "plan" }: { start?: "captured" | "plan" }) {
  const ui = useUi();
  const [day, setDay] = useState(today);
  const [view, setView] = useState<"captured" | "plan" | "calendar">(start);
  const days = weekOf(day);
  const thisWeek = days.includes(today());
  const planning = view !== "calendar";
  const calendar = { value: "calendar" as const, label: "Calendar" };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 pb-3 md:hidden">
        <PhoneBar title={thisWeek ? "This Week" : "Week"} sub={`${format(days[0], { month: "short", day: "numeric" })} to ${format(days[6], { month: "short", day: "numeric" })}`}>
          <IconButton size="sm" label="Week before" icon={<Icon name="left" />} onClick={() => setDay(addDays(day, -7))} />
          <IconButton size="sm" label="Week after" icon={<Icon name="right" />} onClick={() => setDay(addDays(day, 7))} />
        </PhoneBar>
        <div className="mt-3">
          <SegmentedControl fullWidth aria-label="View" value={view} onChange={setView} options={[{ value: "captured", label: "Captured" }, { value: "plan", label: "Results" }, calendar]} />
        </div>
      </div>
      <header className="hidden flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-surface px-4 py-3 sm:px-6 md:flex">
        <div>
          <h1 className="text-title font-semibold">{thisWeek ? "This Week" : "Week"}</h1>
          <p className="text-caption text-muted">
            {format(days[0], { month: "long", day: "numeric" })} to {format(days[6], { month: "long", day: "numeric" })}
          </p>
        </div>
        <div className="flex items-center">
          <IconButton size="sm" label="Week before" icon={<Icon name="left" />} onClick={() => setDay(addDays(day, -7))} />
          <IconButton size="sm" label="Week after" icon={<Icon name="right" />} onClick={() => setDay(addDays(day, 7))} />
        </div>
        {!thisWeek && (
          <Button size="sm" variant="ghost" onClick={() => setDay(today())}>
            Back to this week
          </Button>
        )}
        <span className="flex-1" />
        <div className="hidden lg:block">
          <SegmentedControl aria-label="View" value={planning ? "plan" : view} onChange={setView} options={[{ value: "plan", label: "Plan" }, calendar]} />
        </div>
        <div className="w-full lg:hidden">
          <SegmentedControl fullWidth aria-label="View" value={view} onChange={setView} options={[{ value: "captured", label: "Captured" }, { value: "plan", label: "Results" }, calendar]} />
        </div>
      </header>
      {planning ? (
        <div className="flex min-h-0 flex-1">
          <aside aria-label="Captured" className={`min-h-0 w-full border-r border-line bg-surface max-md:mx-3 max-md:mb-24 max-md:overflow-hidden max-md:rounded-[22px] max-md:border-0 lg:grid lg:w-88 lg:shrink-0 ${view === "captured" ? "grid" : "hidden"}`}>
            <Captured />
          </aside>
          <main className={`min-w-0 flex-1 phone-end overflow-auto px-4 pb-10 sm:px-6 lg:block ${view === "plan" ? "" : "hidden"}`}>
            <Plan days={days} />
          </main>
        </div>
      ) : (
        <main className="flex min-h-0 flex-1 flex-col bg-surface max-md:rounded-t-[28px] max-md:pb-24">
          <Calendar days={days} onPick={ui.openBlock} />
        </main>
      )}
    </div>
  );
}
