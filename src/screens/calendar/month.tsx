"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { colorOf, nameOfBlock } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { addDays, addMonths, format, fullName, monthGrid, monthOf } from "@/lib/dates";
import { dayFacts, type DayFacts } from "./day-facts";

const LINE = 20;
const count = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/** Where Results are, across a month. Names on a big screen, colored bars on a phone. */
export function Month({ day, now, phone, onChoose, onMove, className = "", style }: { day: Day; now: Day; phone: boolean; onChoose: (day: Day) => void; /** Arrow keys moved to another day */ onMove: (day: Day) => void; className?: string; style?: React.CSSProperties }) {
  const data = useData();
  const grid = useRef<HTMLDivElement>(null);
  const days = monthGrid(day);
  const weeks = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));
  const next = useRef<Day | null>(null);

  const [room, setRoom] = useState(4);
  useLayoutEffect(() => {
    const el = grid.current!;
    const read = () => setRoom(Math.max(1, Math.floor(((el.querySelector("[data-lines]")?.clientHeight ?? 80) + 2) / LINE)));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, [weeks.length, phone]);

  const find = (one: Day) => grid.current?.querySelector<HTMLElement>(`[data-month-day="${one}"]`);
  // Another month has to be drawn first
  useEffect(() => {
    if (next.current !== day) return;
    next.current = null;
    find(day)?.focus();
  }, [day]);
  const walk = (e: KeyboardEvent) => {
    const at = (e.target as HTMLElement).dataset.monthDay;
    if (!at || e.metaKey || e.ctrlKey || e.altKey) return;
    const weekday = days.indexOf(at) % 7;
    const sameDate = (months: number) => {
      const first = addMonths(at, months);
      const last = Number(addDays(addMonths(first, 1), -1).slice(8));
      return addDays(first, Math.min(Number(at.slice(8)), last) - 1);
    };
    const to = { ArrowLeft: addDays(at, -1), ArrowRight: addDays(at, 1), ArrowUp: addDays(at, -7), ArrowDown: addDays(at, 7), Home: addDays(at, -weekday), End: addDays(at, 6 - weekday), PageUp: sameDate(-1), PageDown: sameDate(1) }[e.key];
    if (!to) return;
    e.preventDefault();
    next.current = to;
    find(to)?.focus();
    onMove(to);
  };

  return (
    <div ref={grid} role="grid" aria-label={format(day, { month: "long", year: "numeric" })} onKeyDown={walk} className={`flex flex-col ${className}`} style={style}>
      <div role="row" className="grid shrink-0 grid-cols-7 border-b border-line">
        {weeks[0].map((one) => (
          <div key={one} role="columnheader" aria-label={format(one, { weekday: "long" })} className="pb-1.5 text-caption text-muted max-md:text-center md:px-2">
            {format(one, { weekday: "short" })}
          </div>
        ))}
      </div>
      {weeks.map((week) => (
        <div key={week[0]} role="row" className="grid min-h-0 grid-cols-7 border-b border-line md:flex-1">
          {week.map((one) => {
            const facts = dayFacts(data, one);
            const inside = monthOf(one) === monthOf(day);
            const number = one.endsWith("-01") && !phone && one !== now ? format(one, { month: "short", day: "numeric" }) : format(one, { day: "numeric" });
            // What can be seen comes first, so it can be said to press it
            const words = [`${number}, ${fullName(one)}`, count(facts.results.length, "Result"), facts.appointments.length && count(facts.appointments.length, "appointment"), facts.by.length && `By when: ${facts.by.map((by) => by.name).join(", ")}`].filter(Boolean).join(". ");
            return (
              <div key={one} role="gridcell" aria-selected={one === day} className="min-h-0 min-w-0 md:border-l md:border-line md:first:border-l-0">
                <button
                  type="button"
                  data-drop={`day:${one}`}
                  data-month-day={one}
                  tabIndex={one === day ? 0 : -1}
                  aria-label={words}
                  onClick={() => onChoose(one)}
                  className={`press flex h-full w-full cursor-pointer flex-col overflow-hidden -outline-offset-2! hover:bg-subtle ${phone ? `min-h-13 items-center rounded-small px-0.5 pt-1 pb-1.5 ${one === day ? "bg-surface shadow-card" : ""}` : "px-1 pt-1 pb-0.5 text-left"}`}
                >
                  <span
                    className={`flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full text-label tabular-nums ${phone ? "" : one === now ? "self-start" : "justify-start! self-start px-1"} ${one === now ? "bg-ink font-medium text-surface" : inside ? "" : "text-muted"}`}
                  >
                    {number}
                  </span>
                  {phone ? <Bars facts={facts} /> : <Lines day={one} facts={facts} room={room} />}
                </button>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** By when something is wanted: a ring, so it doesn't look like time */
export const ByMark = ({ className = "" }: { className?: string }) => <span aria-hidden="true" className={`box-border size-2.5 shrink-0 rounded-full border-2 border-life-ink ${className}`} />;

function Lines({ day, facts, room }: { day: Day; facts: DayFacts; room: number }) {
  const data = useData();
  const all = [
    // By when takes a line of its own, so the name keeps its room
    ...facts.by.flatMap((by) => [
      { key: `by-${by.id}`, color: colorOf(data, by.categoryId), name: `By ${format(day, { month: "short", day: "numeric" })}`, kind: "by" as const },
      { key: `by-name-${by.id}`, color: colorOf(data, by.categoryId), name: by.name, kind: "by-name" as const },
    ]),
    ...facts.results.map((block) => ({ key: block.id, color: colorOf(data, block.categoryId), name: nameOfBlock(block), kind: "result" as const })),
    ...facts.appointments.map((slot) => ({ key: slot.id, color: "", name: slot.title || "Appointment", kind: "appointment" as const })),
  ];
  const shown = all.length > room ? all.slice(0, Math.max(room - 1, 0)) : all;
  const mark = { by: <ByMark />, "by-name": <span className="w-2.5 shrink-0" />, result: <span className="h-[3px] w-2.5 shrink-0 rounded-full bg-life-ink" />, appointment: <span className="h-[3px] w-2.5 shrink-0 rounded-full bg-line-strong/50" /> };
  const ink = { by: "text-life-ink", "by-name": "font-medium text-life-ink", result: "", appointment: "text-muted" };
  return (
    <span data-lines className="mt-0.5 block min-h-0 w-full flex-1 overflow-hidden">
      {shown.map((one) => (
        <span dir="auto" key={one.key} className={`${one.color} flex h-5 min-w-0 items-center gap-1.5 px-1 text-caption leading-5`}>
          {mark[one.kind]}
          <span className={`truncate ${ink[one.kind]}`}>{one.name}</span>
        </span>
      ))}
      {all.length > shown.length && <span className="block h-5 truncate px-1 pl-5 text-caption leading-5 text-muted">{all.length - shown.length} more</span>}
    </span>
  );
}

function Bars({ facts }: { facts: DayFacts }) {
  const data = useData();
  const shown = facts.results.slice(0, 4);
  return (
    <span aria-hidden="true" className="mt-0.5 flex min-h-3 flex-wrap items-center justify-center gap-x-[3px] gap-y-0.5">
      {facts.by.slice(0, 1).map((by) => (
        <span key={by.id} className={colorOf(data, by.categoryId)}>
          <ByMark className="block size-2!" />
        </span>
      ))}
      {shown.map((block) => (
        <span key={block.id} className={`${colorOf(data, block.categoryId)} size-1.5 rounded-full bg-life-ink`} />
      ))}
      {!shown.length && facts.appointments.length > 0 && <span className="h-[3px] w-2.5 rounded-full bg-line-strong/50" />}
    </span>
  );
}
