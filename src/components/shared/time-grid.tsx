"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { useData } from "@/lib/data/store";
import type { Day, Slot } from "@/lib/data/types";
import { clock, minuteNow } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import { Icon } from "./icon";
import { DayHeads } from "./time-grid/day-heads";
import { EmptyHours } from "./time-grid/empty-hours";
import { Held } from "./time-grid/held";
import { arrange, MIDNIGHT, type Timed } from "./time-grid/layout";
import { TimeBlock, TimeTag } from "./time-grid/time-block";
import { useMoves, type Moves } from "./time-grid/use-moves";
import { fromTo } from "./time-grid/words";
import { useUi } from "./ui-context";
import { useMinute, useToday } from "./use-now";

const GUTTER = 54;
/** The narrowest a slot may get before the rest wait behind "+2" */
const NARROW = 56;
const MORE = 30;
const FOLD = 32;
const glide = ["left", "top", "width", "height"].map((side) => `${side} 180ms var(--rpm-ease)`).join(", ");

const finger = (tell: () => void) => {
  const query = window.matchMedia("(pointer: coarse)");
  query.addEventListener("change", tell);
  return () => query.removeEventListener("change", tell);
};

/**
 * One day or several, hour by hour. Block Time moves and stretches by mouse, by touch after a short press, or with arrow keys.
 * Appointments stay put. Block Time with a day but no hour waits at the top and can be dragged into the day.
 */
export function TimeGrid({
  days,
  selected,
  onPick,
  className = "h-[70dvh]",
  look = "card",
  moves: given,
  onDay,
  onLeave,
  end,
}: {
  days: Day[];
  selected?: string | null;
  /** Called with the Result when its time is chosen. Without it, the time itself opens. */
  onPick?: (blockId: string) => void;
  className?: string;
  /** "plain" sits right on the page */
  look?: "card" | "plain";
  /** From useMoves, when things outside the grid can be dragged into it */
  moves?: Moves;
  /** Opens one day on its own */
  onDay?: (day: Day) => void;
  /** Arrow keys went past the days on screen */
  onLeave?: (day: Day) => void;
  /** Room at the end of the hours, for example for a bar that floats over them */
  end?: ReactNode;
}) {
  const data = useData();
  const ui = useUi();
  const minute = useMinute();
  const now = useToday();
  const helpId = useId();
  const coarse = useSyncExternalStore(finger, () => window.matchMedia("(pointer: coarse)").matches, () => false);
  const own = useMoves();
  const moves = given ?? own;
  const { live, dragging } = moves;
  const many = days.length > 1;

  const box = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0, bar: 0 });
  useLayoutEffect(() => {
    const el = box.current!;
    const read = () => setSize({ width: el.clientWidth - GUTTER, height: el.clientHeight, bar: el.offsetWidth - el.clientWidth });
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // The usual hours, more when something is earlier or later, and the whole day while dragging
  const [wide, setWide] = useState({ early: false, late: false });
  const timed = useMemo(() => data.slots.filter((slot): slot is Timed => slot.start !== null && slot.day !== null && days.includes(slot.day)), [data.slots, days]);
  const open = { early: wide.early || dragging, late: wide.late || dragging };
  const clockHour = days.includes(now) ? Math.floor(minute / 60) * 60 : 12 * 60;
  const first = open.early ? 0 : Math.min(CHOICES.dayStarts, clockHour, ...timed.map((slot) => Math.floor(slot.start / 60) * 60));
  const last = open.late ? MIDNIGHT : Math.max(CHOICES.dayEnds, clockHour + 60, ...timed.map((slot) => Math.min(Math.ceil((slot.start + slot.length) / 60) * 60, MIDNIGHT)));
  // A minute is a pixel, or more when the window is taller than the day
  const scale = Math.max(1, (size.height - FOLD * 2) / (CHOICES.dayEnds - CHOICES.dayStarts));
  const column = size.width / days.length;

  const { drew } = moves;
  useLayoutEffect(() => {
    drew(box.current && layer.current ? { box: box.current, layer: layer.current, days, first, scale } : null);
  }, [drew, days, first, scale]);
  useEffect(() => () => drew(null), [drew]);

  // It opens with now a third of the way down, or where the days begin. Earlier hours appear above without moving anything.
  const before = useRef<{ first: number; fold: number } | null>(null);
  /** Remembered, because the browser pulls it back by itself when hours fold away */
  const scrolled = useRef(0);
  const fold = first > 0 ? FOLD : 0;
  useLayoutEffect(() => {
    const el = box.current!;
    if (!size.height) return;
    if (!before.current) {
      const begin = days.includes(now) ? minuteNow() - size.height / scale / 3 : Math.min(9 * 60, ...timed.map((slot) => slot.start)) - 30;
      el.scrollTop = fold + (begin - first) * scale;
    } else if (before.current.first !== first) el.scrollTop = scrolled.current + (before.current.first - first) * scale + fold - before.current.fold;
    scrolled.current = el.scrollTop;
    before.current = { first, fold };
  }, [size.height, first, fold, scale, days, now, timed]);

  const pick = (slot: Slot) => (onPick && slot.kind === "block" && slot.blockId ? onPick(slot.blockId) : ui.openTime({ day: slot.day!, start: slot.start, slot }));
  const key = (e: KeyboardEvent, slot: Slot) => {
    if (e.key !== "Enter" && e.key !== " ") return moves.nudge(e, slot, days, onLeave);
    e.preventDefault();
    pick(slot);
  };

  const free = many ? 9 : 2;
  const place = (at: number, start: number, length: number, lane = 0, span = 1, of = 1, kept = 0) => {
    const room = column - free - kept;
    const width = (room * span) / of - 2;
    const height = Math.max(Math.min(length, MIDNIGHT - start) * scale - 2, 13);
    return { width, height, style: { top: start * scale + 1, left: `calc(${(100 * at) / days.length}% + ${(room * lane) / of + 2}px)`, width, height } };
  };
  const over = live?.over === "hours" ? live : null;

  return (
    <div className={`flex flex-col ${look === "card" ? "overflow-hidden rounded-card bg-surface shadow-card" : ""} ${className}`}>
      <div style={{ paddingRight: size.bar }}>
        <DayHeads days={days} now={now} gutter={GUTTER} moves={moves} onDay={onDay} onSlot={pick} onLeave={onLeave} />
      </div>
      <div ref={box} onScroll={(e) => void (scrolled.current = e.currentTarget.scrollTop)} className="relative min-h-0 flex-1 touch-pan-y overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:thin] [scrollbar-color:var(--aui-border)_transparent]">
        {first > 0 && <Fold label="Earlier" icon="up" onClick={() => setWide({ ...wide, early: true })} />}
        <div className="relative" style={{ height: (last - first) * scale }}>
          <Labels from={first} to={last} scale={scale} now={days.includes(now) ? minute : null} />
          <div ref={layer} className="absolute inset-y-0 right-0" style={{ left: GUTTER }}>
            <EmptyHours days={days} now={now} from={first} to={last} scale={scale} moves={moves} onLeave={onLeave} onUse={(day, start) => ui.openTime({ day, start })} />
            {days.includes(now) && <NowLine at={days.indexOf(now)} of={days.length} top={(minute - first) * scale} />}
            {/* Measured from midnight, so nothing moves when more hours open up */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-0" style={{ transform: `translateY(${-first * scale}px)` }}>
              {size.width > 0 &&
                days.flatMap((day, at) => {
                  const { placed, more } = arrange(
                    timed.filter((slot) => slot.day === day),
                    onDay ? Math.max(2, Math.floor((column - free) / NARROW)) : Infinity,
                    coarse ? 30 : 0,
                  );
                  return [
                    ...placed.map(({ slot, lane, span, of }) => {
                      const moving = live?.slot.id === slot.id;
                      const lifted = moving && over !== null;
                      const shown: Timed = lifted ? { ...slot, ...over.to, start: over.to.start! } : slot;
                      const kept = more.some((one) => one.start < slot.start + slot.length && slot.start < one.end) ? MORE : 0;
                      const where = lifted ? place(days.indexOf(shown.day!), shown.start, shown.length) : place(at, slot.start, slot.length, lane, span, of, kept);
                      const mine = slot.kind === "block";
                      return (
                        <TimeBlock
                          key={slot.id}
                          slot={shown}
                          width={where.width}
                          height={where.height}
                          style={{ ...where.style, transition: glide }}
                          look={lifted ? "lifted" : selected && slot.blockId === selected && mine ? "chosen" : "rest"}
                          coarse={coarse}
                          helpId={helpId}
                          className={`${moving && !lifted ? "opacity-0" : ""} ${moves.landed === slot.id ? "landed" : ""}`}
                          onClick={() => pick(slot)}
                          onKeyDown={(e) => key(e, slot)}
                          {...(mine && moves.grab(`move|${slot.id}`, (pressed) => pressed - slot.start))}
                          grips={
                            mine
                              ? {
                                  start: moves.grab(`start|${slot.id}`, (pressed) => pressed - slot.start),
                                  end: moves.grab(`end|${slot.id}`, (pressed) => pressed - slot.start - slot.length),
                                }
                              : undefined
                          }
                        />
                      );
                    }),
                    ...more.map((one) => (
                      <button
                        key={`${day}-${one.start}`}
                        type="button"
                        onClick={() => onDay?.(day)}
                        aria-label={`${one.slots.length} more at this time. Open the day`}
                        className="press pointer-events-auto absolute cursor-pointer rounded-small bg-subtle text-caption font-medium tabular-nums hover:bg-line"
                        style={{ top: one.start * scale + 1, height: (one.end - one.start) * scale - 2, right: `calc(${(100 * (days.length - 1 - at)) / days.length}% + ${free - 1}px)`, width: MORE - 3 }}
                      >
                        +{one.slots.length}
                      </button>
                    )),
                  ];
                })}
              {live?.mode === "move" && live.slot.start !== null && days.includes(live.slot.day!) && (
                <span aria-hidden="true" className="absolute rounded-small border border-dashed border-line-strong" style={place(days.indexOf(live.slot.day!), live.slot.start, live.slot.length).style} />
              )}
              {live && over && !timed.some((slot) => slot.id === live.slot.id) && <Coming live={over} {...place(days.indexOf(over.to.day!), over.to.start!, over.to.length)} helpId={helpId} />}
              {days.includes(now) && <NowDot at={days.indexOf(now)} of={days.length} top={minute * scale} />}
            </div>
          </div>
        </div>
        {last < MIDNIGHT && <Fold label="Later" icon="down" onClick={() => setWide({ ...wide, late: true })} />}
        {end}
      </div>
      {live && <Held live={live} />}
      <p id={helpId} className="sr-only">
        Arrow keys move it. Shift and the up or down arrow change its length.
      </p>
    </div>
  );
}

/** Hours most people sleep through, folded away until they're needed */
const Fold = ({ label, icon, onClick }: { label: string; icon: "up" | "down"; onClick: () => void }) => (
  <button type="button" onClick={onClick} aria-label={`Show ${label.toLowerCase()} hours`} className="press relative z-1 flex w-full cursor-pointer items-center gap-1 text-caption text-muted thumb:after:absolute thumb:after:-inset-y-1.5 thumb:after:inset-x-0 hover:text-ink" style={{ height: FOLD, paddingLeft: GUTTER + 8 }}>
    <Icon name={icon} size={12} />
    {label}
  </button>
);

const LABEL = "absolute left-0 -translate-y-1/2 pr-2 text-right text-[11px] leading-4 tabular-nums";
const Labels = ({ from, to, scale, now }: { from: number; to: number; scale: number; now: number | null }) => (
  <>
    {Array.from({ length: (to - from) / 60 }, (_, i) => from + i * 60).map((hour) => (
      <span key={hour} className={`${LABEL} text-muted ${now !== null && Math.abs(now - hour) < 14 ? "opacity-0" : ""}`} style={{ top: (hour - from) * scale, width: GUTTER }}>
        {clock(hour)}
      </span>
    ))}
    {now !== null && (
      <span className={`${LABEL} font-medium`} style={{ top: (now - from) * scale, width: GUTTER }}>
        {clock(now).slice(0, -3)}
      </span>
    )}
  </>
);

/** Something new, or from outside the hours, shown where it would go */
function Coming({ live, width, height, style, helpId }: { live: NonNullable<Moves["live"]>; width: number; height: number; style: React.CSSProperties; helpId: string }) {
  const { slot, to } = live;
  if (live.mode !== "new") return <TimeBlock slot={{ ...slot, ...to, start: to.start! }} width={width} height={height} style={{ ...style, transition: glide }} look="lifted" coarse={false} helpId={helpId} />;
  return (
    <div className="absolute z-40 rounded-small bg-ink/10 ring-1 ring-ink ring-inset" style={style}>
      <TimeTag below={to.start! < 30}>{`${fromTo(to.start!, to.length)}`}</TimeTag>
    </div>
  );
}

/** Now. The line runs behind the slots, so it never looks like something crossed out. */
const NowLine = ({ at, of, top }: { at: number; of: number; top: number }) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-0" style={{ top }}>
    {of > 1 && <span className="absolute inset-x-0 top-0 h-px bg-ink/25" />}
    <span className="absolute -top-px h-0.5 bg-ink" style={{ left: `${(100 * at) / of}%`, width: `calc(${100 / of}% - ${of > 1 ? 11 : 5}px)` }} />
  </div>
);
const NowDot = ({ at, of, top }: { at: number; of: number; top: number }) => (
  <span aria-hidden="true" className="absolute z-10 -mt-1 -ml-1 size-2 rounded-full bg-ink ring-2 ring-page" style={{ top, left: `${(100 * at) / of}%` }} />
);
