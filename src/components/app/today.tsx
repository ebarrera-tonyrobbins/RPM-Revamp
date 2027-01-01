"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { addDays, clock, duration, format, nameOf, today, weekOf } from "@/lib/dates";
import { minutesOf, newAction, newId, settled, type Block, type Thought } from "@/lib/rpm";
import { blocksOn, colorOf, freeTime, update, useData } from "@/lib/store";
import { Atmosphere } from "./atmosphere";
import { Choice, Icon, Label, Meter, PhoneBar, Star } from "./bits";
import { Calendar, useMinute } from "./calendar";
import { ResultEditor } from "./result-editor";
import { useUi } from "./ui-context";

export function makeResult(items: Thought[], rest: Partial<Block> = {}) {
  const id = newId();
  update((draft) => {
    draft.blocks.push({
      id,
      categoryId: "",
      projectId: null,
      result: "",
      purpose: "",
      role: "",
      achieved: false,
      ...rest,
      actions: items.map((item) => newAction(item.text)),
    });
    draft.thoughts = draft.thoughts.filter((thought) => !items.some((item) => item.id === thought.id));
  });
  return id;
}

/** Captured for this day, not part of a Result yet */
function DayThoughts({ day }: { day: string }) {
  const data = useData();
  const ui = useUi();
  const items = data.thoughts.filter((thought) => thought.day === day);
  if (!items.length) return null;
  const move = (item: Thought, to: string | null) =>
    update((draft) => {
      const found = draft.thoughts.find((other) => other.id === item.id);
      if (found) found.day = to;
    }, `Moved to ${to ? nameOf(to).toLowerCase() : "this week"}`);
  return (
    <section className="max-h-52 shrink-0 overflow-auto border-t border-line px-4 py-3 sm:px-6">
      <Label>Also on your mind</Label>
      <ul>
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-2 text-label">
            <span className="min-w-0 flex-1 py-2 wrap-anywhere">{item.text}</span>
            <Choice
              label={`Place ${item.text}`}
              align="end"
              items={[
                {
                  label: "Add to a Result",
                  submenu: data.blocks
                    .filter((block) => !block.achieved)
                    .map((block) => ({
                      label: block.result || "Untitled Result",
                      onSelect: () =>
                        update((draft) => {
                          draft.blocks.find((other) => other.id === block.id)?.actions.push(newAction(item.text));
                          draft.thoughts = draft.thoughts.filter((other) => other.id !== item.id);
                        }, "Added to the Result"),
                    })),
                },
                { label: "Make a Result from it", onSelect: () => ui.openBlock(makeResult([item])) },
                { label: `Move to ${nameOf(addDays(day, 1)).toLowerCase()}`, divider: true, onSelect: () => move(item, addDays(day, 1)) },
                { label: "Move to this week", onSelect: () => move(item, null) },
                {
                  label: "Done",
                  divider: true,
                  onSelect: () => update((draft) => void (draft.thoughts = draft.thoughts.filter((other) => other.id !== item.id)), "Done"),
                },
              ]}
            >
              Place
            </Choice>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The week as seven round days. A dot shows a day that has Results. */
function DayStrip({ day, onPick }: { day: string; onPick: (day: string) => void }) {
  const data = useData();
  return (
    <div className="flex items-center md:hidden">
      <IconButton size="sm" label="Week before" icon={<Icon name="left" />} onClick={() => onPick(addDays(day, -7))} />
      <div role="group" aria-label="Day" className="grid flex-1 grid-cols-7">
        {weekOf(day).map((one) => {
          const on = one === day;
          return (
            <button
              key={one}
              type="button"
              aria-pressed={on}
              aria-label={format(one, { weekday: "long", month: "long", day: "numeric" })}
              onClick={() => onPick(one)}
              className="flex cursor-pointer flex-col items-center gap-1 rounded-control py-1 outline-ink focus-visible:outline-2"
            >
              <span className="text-[11px] leading-4 text-muted">{format(one, { weekday: "narrow" })}</span>
              <span className={`flex size-9 items-center justify-center rounded-full text-body ${on ? "bg-life font-semibold text-white" : one === today() ? "font-semibold text-life" : ""}`}>
                {format(one, { day: "numeric" })}
              </span>
              <span className={`size-1 rounded-full ${blocksOn(data, one).length ? "bg-life" : ""}`} />
            </button>
          );
        })}
      </div>
      <IconButton size="sm" label="Week after" icon={<Icon name="right" />} onClick={() => onPick(addDays(day, 7))} />
    </div>
  );
}

/** Nothing has time on this day yet, so the next step is choosing a Result */
function EmptyDay({ day }: { day: string }) {
  const data = useData();
  const ui = useUi();
  const waiting = data.blocks.filter((block) => !block.achieved);
  return (
    <div className="min-h-full">
      <div className="field px-5 pt-10 pb-40 max-md:mx-3 max-md:rounded-[28px] sm:px-8 sm:pb-44">
      <Atmosphere up={0.1} />
      <h2 className="max-w-lg text-result font-semibold tracking-tight text-balance">What do you want {nameOf(day).toLowerCase()} to be about?</h2>
      <p className="mt-3 text-body">{waiting.length ? "Give a Result some time and it shows up here." : "Start with one Result that matters to you."}</p>
      </div>
      <div className="ticket relative mx-auto -mt-16 max-w-4xl px-5 pb-6 sm:px-8"><div className="px-4 py-4 sm:px-6">
      <ul className="mb-4">
        {waiting.map((block) => (
          <li key={block.id} className="flex items-center gap-4 border-b border-line py-3">
            <span className="min-w-0 flex-1 text-label font-semibold wrap-anywhere">{block.result || "Untitled Result"}</span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                update((draft) => {
                  const from = day === today() ? Math.ceil((new Date().getHours() * 60 + new Date().getMinutes()) / 30) * 30 : 9 * 60;
                  draft.slots.push({ id: newId(), blockId: block.id, title: "", day, start: freeTime(draft, day, 60, from), length: 60 });
                })
              }
            >
              Give it an hour
            </Button>
          </li>
        ))}
      </ul>
      <Button variant={waiting.length ? "ghost" : "primary"} onClick={() => ui.openBlock(makeResult([]))}>
        New Result
      </Button>
      </div>
      </div>
    </div>
  );
}

export function Today() {
  const data = useData();
  const ui = useUi();
  const minute = useMinute();
  const [day, setDay] = useState(today);
  const [picked, setPicked] = useState<string | null>(null);
  const [mustsOnly, setMustsOnly] = useState(false);
  const [view, setView] = useState<"now" | "day">("now");

  const blocks = blocksOn(data, day);
  // Without a pick, show what's on now, or what comes next
  const coming = data.slots
    .filter((slot) => slot.day === day && blocks.some((block) => block.id === slot.blockId))
    .sort((a, b) => a.start - b.start)
    .find((slot) => day !== today() || slot.start + slot.length > minute);
  const current = blocks.find((block) => block.id === picked) ?? blocks.find((block) => block.id === coming?.blockId) ?? blocks.at(-1);
  const slot = current && data.slots.filter((other) => other.blockId === current.id && other.day === day).sort((a, b) => a.start - b.start).find((other) => day !== today() || other.start + other.length > minute);
  const onNow = slot && day === today() && slot.start <= minute;

  const actions = blocks.flatMap((block) => block.actions);
  const musts = actions.filter((action) => action.must);
  const counted = mustsOnly ? musts : actions;
  const done = counted.filter(settled).length;
  const touch = useRef([0, 0]);
  const [turn, setTurn] = useState("");
  /** Swipes to the next or previous Result of the day */
  const flip = (by: number) => {
    const next = current && blocks[blocks.indexOf(current) + by];
    if (!next || !by) return;
    setTurn(by > 0 ? "turn-next" : "turn-back");
    setPicked(next.id);
  };
  const go = (to: string) => {
    setTurn("");
    setDay(to);
    setPicked(null);
  };

  return (
    <div className={`flex min-h-0 flex-1 flex-col ${colorOf(data, current?.categoryId)}`}>
      <div className="bg-life-soft px-4 pb-3 md:hidden">
        <PhoneBar title={nameOf(day)} sub={format(day, { month: "long", day: "numeric" })}>
          <IconButton size="sm" label={mustsOnly ? "Show everything" : "Only the musts"} pressed={mustsOnly} icon={<Star filled={mustsOnly} />} onClick={() => setMustsOnly(!mustsOnly)} />
        </PhoneBar>
        <div className="-mx-2 mt-2">
          <DayStrip day={day} onPick={go} />
        </div>
      </div>
      <header className="hidden flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-surface px-4 py-3 sm:px-6 md:flex">
        <div className="min-w-0">
          <h1 className="text-title font-semibold">{nameOf(day)}</h1>
          <p className="text-caption text-muted">{format(day, { weekday: "long", month: "long", day: "numeric" })}</p>
        </div>
        <div className="flex items-center">
          <IconButton size="sm" label="Day before" icon={<Icon name="left" />} onClick={() => go(addDays(day, -1))} />
          <IconButton size="sm" label="Day after" icon={<Icon name="right" />} onClick={() => go(addDays(day, 1))} />
          {day !== today() && (
            <Button size="sm" variant="ghost" onClick={() => go(today())}>
              Back to today
            </Button>
          )}
        </div>
        <div className="order-2 flex min-w-0 flex-1 items-center gap-3 lg:order-none lg:ml-6 lg:max-w-64">
          <Meter label="Settled so far" value={done} total={counted.length} />
          <span className="text-caption whitespace-nowrap text-muted">
            {counted.length ? `${done} of ${counted.length} settled` : "Nothing planned yet"}
          </span>
        </div>
        <span className="flex-1" />
        <span className="order-1 w-full lg:hidden" />
        <Button size="sm" variant={mustsOnly ? "secondary" : "ghost"} aria-pressed={mustsOnly} icon={<Star filled={mustsOnly} />} onClick={() => setMustsOnly(!mustsOnly)}>
          Only the musts
        </Button>
        {day === today() && (
          <div className="order-3 lg:order-none">
            <Button size="sm" variant="secondary" onClick={ui.openCloseDay}>
              Close the day
            </Button>
          </div>
        )}
      </header>

      <div className="bg-life-soft px-4 pb-3 md:border-b md:border-line md:bg-surface md:py-2 lg:hidden">
        <SegmentedControl
          fullWidth
          aria-label="View"
          value={view}
          onChange={setView}
          options={[
            { value: "now", label: "Results" },
            { value: "day", label: "Calendar" },
          ]}
        />
      </div>

      <div className="flex min-h-0 flex-1">
        <aside aria-label="Calendar" className={`min-h-0 w-full flex-col border-r border-line bg-surface max-md:rounded-t-[28px] max-md:pb-24 lg:flex lg:w-88 lg:shrink-0 ${view === "day" ? "flex" : "hidden"}`}>
          <Calendar
            // Remounts when it becomes visible on a phone, so it opens near the current time
            key={`${day}-${view}`}
            days={[day]}
            selected={current?.id}
            onPick={(id) => {
              setPicked(id);
              setView("now");
            }}
          />
          <DayThoughts day={day} />
        </aside>
        <main className={`min-w-0 flex-1 phone-end overflow-auto bg-life-soft lg:block ${view === "now" ? "" : "hidden"}`}>
          {current ? (
            <>
              {blocks.length > 1 && (
                <div role="group" aria-label="Results" className="flex justify-center pb-1 lg:hidden">
                  {blocks.map((block, i) => (
                    <button
                      key={block.id}
                      type="button"
                      aria-pressed={block.id === current.id}
                      aria-label={block.result || "Untitled Result"}
                      onClick={() => flip(i - blocks.indexOf(current))}
                      className={`${colorOf(data, block.categoryId)} flex h-6 cursor-pointer items-center px-1 outline-ink focus-visible:outline-2`}
                    >
                      <span className={`h-1.5 rounded-full bg-life transition-[width] ${block.id === current.id ? "w-7" : "w-1.5 opacity-50"}`} />
                    </button>
                  ))}
                </div>
              )}
              <div
                key={current.id}
                className={`max-md:px-3 ${turn}`}
                onTouchStart={(e) => (touch.current = [e.touches[0].clientX, e.touches[0].clientY])}
                onTouchEnd={(e) => {
                  const dx = e.changedTouches[0].clientX - touch.current[0];
                  const dy = e.changedTouches[0].clientY - touch.current[1];
                  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) flip(dx < 0 ? 1 : -1);
                }}
              >
                <ResultEditor
                  id={current.id}
                  mustsOnly={mustsOnly}
                  onGone={() => setPicked(null)}
                  when={slot ? (onNow ? `Right now, until ${clock(slot.start + slot.length)}` : `At ${clock(slot.start)}, for ${duration(slot.length)}`) : "Earlier today"}
                />
              </div>
              <p className="mx-auto max-w-4xl px-4 pb-6 text-caption text-muted sm:px-8 max-md:text-center">
                {nameOf(day)} holds {duration(minutesOf(musts.filter((action) => !settled(action))))} of musts still open, across {blocks.length} {blocks.length === 1 ? "Result" : "Results"}.
              </p>
              {day === today() && (
                <div className="px-3 pb-3 md:hidden">
                  <Button variant="secondary" size="lg" className="w-full" onClick={ui.openCloseDay}>
                    Close the day
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyDay day={day} />
          )}
        </main>
      </div>
    </div>
  );
}
