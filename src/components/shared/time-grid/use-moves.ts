"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { freeTime, moveSlot } from "@/lib/data/actions";
import { newId } from "@/lib/data/make";
import { update, useData } from "@/lib/data/store";
import type { Data, Day, Slot } from "@/lib/data/types";
import { addDays } from "@/lib/dates";
import { useUi } from "../ui-context";
import { useDrag, type Drag } from "../use-drag";
import { clamp, MIDNIGHT, snap } from "./layout";
import { moved } from "./words";

/** The hours on screen, as the grid last drew them */
export type Hours = { box: HTMLElement; layer: HTMLElement; days: Day[]; first: number; scale: number };
export type To = { day: Day | null; start: number | null; length: number };
/** What's being dragged, and where it would go right now. over is null while that's nowhere. */
export type Live = { slot: Slot; mode: "move" | "start" | "end" | "new"; to: To; over: "hours" | "place" | null; x: number; y: number };

const EDGE = 56;
const same = (a: To, b: To) => a.day === b.day && a.start === b.start && a.length === b.length;

/**
 * Moving time around, by mouse, by touch after a short press, or with arrow keys.
 * The grid makes its own. A page makes one and hands it to the grid when something outside the grid can be dragged into it.
 * Places that take time say so with data-drop: "shelf:2027-01-04" for a day without an hour, "day:2027-01-04" for a day
 * that keeps the hour, and "waiting" for no day at all.
 */
export function useMoves() {
  const data = useData();
  const ui = useUi();
  const hours = useRef<Hours | null>(null);
  /** How the press began: by touch, inside the hours, and how far into the slot, in minutes */
  const press = useRef({ touch: false, inside: false, into: 0, minute: 0 });
  /** Coming in from above crosses the edge that scrolls, so that only counts once it has been further in */
  const settled = useRef(false);
  /** The minute at the top of the hours, so they hold still while the pointer is above them */
  const top = useRef<number | null>(null);
  const latest = useRef<Drag | null>(null);
  const focusNext = useRef<string | null>(null);
  const [state, setState] = useState<Live | null>(null);
  /** The slot that just got its place from a button */
  const [landed, setLanded] = useState<string | null>(null);

  const minuteAt = (y: number) => {
    const at = hours.current;
    return at ? at.first + (y - at.layer.getBoundingClientRect().top) / at.scale : 0;
  };

  const put = (slot: Slot, to: To, merge?: string) => {
    if (!same(slot, to)) update((draft) => moveSlot(draft, slot.id, to), { message: moved(data, slot, to), merge });
  };

  const { drag, handle } = useDrag({
    onMove: (at) => {
      latest.current = at;
      const next = read(at, data, hours.current, press.current, minuteAt);
      const box = hours.current?.box;
      // The page scrolls along near an edge, but not on the way to a place above the hours
      if (box && press.current.inside) {
        const now = minuteAt(box.getBoundingClientRect().top);
        if (next?.over === "hours" || top.current === null) top.current = now;
        else box.scrollTop += (top.current - now) * hours.current!.scale;
      }
      setState(next);
    },
    onDrop: (at) => {
      const next = read(at, data, hours.current, press.current, minuteAt);
      setState(null);
      if (!next?.over) return;
      if (next.mode === "new") {
        const { day, start, length } = next.to;
        ui.openTime({ day: day!, start, slot: { ...next.slot, id: newId(), day, start, length } });
      } else put(next.slot, next.to);
    },
  });

  const dragging = drag !== null;
  // Something dragged in from outside scrolls the hours too. This also shows a held press before it moves.
  const tick = useRef<() => void>(() => {});
  useEffect(() => {
    tick.current = () => {
      const at = latest.current ?? drag;
      const now = hours.current;
      if (!at) return;
      const edge = now?.box.getBoundingClientRect();
      const over = Boolean(edge && !press.current.inside && at.y >= edge.top && at.x >= edge.left && at.x <= edge.right);
      const side = !over || !edge ? 0 : at.y < edge.top + EDGE ? -7 : at.y > edge.bottom - EDGE ? 7 : 0;
      if (over && !side) settled.current = true;
      const near = settled.current ? side : 0;
      if (now && near) now.box.scrollTop += near;
      if (near || !state) setState(read(at, data, now, press.current, minuteAt));
    };
  });
  useEffect(() => {
    if (!dragging) return;
    let frame = requestAnimationFrame(function loop() {
      tick.current();
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [dragging]);

  const grab = (id: string, into: (minute: number) => number = () => 15) => {
    const own = handle(id);
    return {
      ...own,
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (!dragging) {
          const minute = minuteAt(e.clientY);
          press.current = { touch: e.pointerType !== "mouse", inside: Boolean(hours.current?.box.contains(e.currentTarget)), into: into(minute), minute };
          top.current = null;
          settled.current = false;
          latest.current = null;
          setState(null);
        }
        own.onPointerDown(e);
      },
      // Enter and Space are never the end of a drag
      onClickCapture: (e: MouseEvent) => e.detail > 0 && own.onClickCapture(e),
    };
  };

  /** Arrow keys move Block Time, and Shift with them changes its length. onLeave shows a day that isn't on screen. */
  const nudge = (e: KeyboardEvent, slot: Slot, days: Day[], onLeave?: (day: Day) => void) => {
    if (slot.kind !== "block" || slot.day === null || e.metaKey || e.ctrlKey || e.altKey) return;
    const by = e.key === "ArrowUp" ? -15 : e.key === "ArrowDown" ? 15 : 0;
    const side = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if ((!by && !side) || (side && e.shiftKey)) return;
    const { start, length } = slot;
    let to: To = { day: slot.day, start, length };
    if (side) {
      const day = addDays(slot.day, side);
      if (!days.includes(day)) {
        if (!onLeave) return;
        onLeave(day);
      }
      to = { ...to, day };
    } else if (start === null) {
      if (by > 0 && !e.shiftKey) to.start = freeTime(data, slot.day, length);
    } else if (e.shiftKey) to.length = clamp(length + by, 15, MIDNIGHT - start);
    else to.start = clamp(start + by, 0, MIDNIGHT - length);
    e.preventDefault();
    focusNext.current = slot.id;
    put(slot, to, `move-${slot.id}`);
  };
  // A slot that changes places keeps the focus
  useEffect(() => {
    if (!focusNext.current) return;
    const el = document.querySelector<HTMLElement>(`[data-slot="${focusNext.current}"]`);
    // Its day may still be on its way to the screen
    if (!el) return;
    focusNext.current = null;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest" });
  });

  /** The grid says here what it drew, after every change */
  const drew = useCallback((now: Hours | null) => void (hours.current = now), []);

  return { drew, live: dragging ? state : null, dragging, grab, nudge, put, landed, setLanded };
}
export type Moves = ReturnType<typeof useMoves>;

/** Where a drag would put things right now */
function read(drag: Drag, data: Data, hours: Hours | null, press: { touch: boolean; into: number; minute: number }, minuteAt: (y: number) => number): Live | null {
  const [mode, id] = drag.id.split("|") as [Live["mode"], string];
  const point = { x: drag.x, y: drag.y };
  const edge = hours?.box.getBoundingClientRect();
  const inside = Boolean(edge && drag.y >= edge.top && drag.y <= edge.bottom && drag.x >= edge.left - 24 && drag.x <= edge.right + 24);

  if (mode === "new") {
    const slot: Slot = { id: "new", kind: "block", blockId: null, title: "", day: id, start: 0, length: 60 };
    const minute = minuteAt(drag.y);
    // A finger holds a whole hour and moves it. A mouse draws from where it was pressed.
    if (press.touch) return { slot, mode, to: { day: id, start: clamp(snap(minute - 30), 0, MIDNIGHT - 60), length: 60 }, over: inside ? "hours" : null, ...point };
    const from = clamp(Math.floor(Math.min(press.minute, minute) / 15) * 15, 0, MIDNIGHT - 15);
    const to = clamp(Math.ceil(Math.max(press.minute, minute) / 15) * 15, from + 15, MIDNIGHT);
    return { slot, mode, to: { day: id, start: from, length: to - from }, over: "hours", ...point };
  }

  const slot = data.slots.find((one) => one.id === id);
  if (!slot) return null;
  const was: To = { day: slot.day, start: slot.start, length: slot.length };
  if (mode === "end" && slot.start !== null) return { slot, mode, to: { ...was, length: clamp(snap(minuteAt(drag.y) - press.into) - slot.start, 15, MIDNIGHT - slot.start) }, over: "hours", ...point };
  if (mode === "start" && slot.start !== null) {
    const end = slot.start + slot.length;
    const start = clamp(snap(minuteAt(drag.y) - press.into), 0, end - 15);
    return { slot, mode, to: { ...was, start, length: end - start }, over: "hours", ...point };
  }

  const [kind, day] = (drag.over ?? "").split(":");
  if (kind === "shelf") return { slot, mode, to: { ...was, day, start: null }, over: "place", ...point };
  if (kind === "day") return { slot, mode, to: { ...was, day, start: slot.start ?? freeTime(data, day, slot.length) }, over: "place", ...point };
  if (kind === "waiting") return { slot, mode, to: { ...was, day: null, start: null }, over: "place", ...point };
  if (!inside || !hours) return { slot, mode, to: was, over: null, ...point };
  const box = hours.layer.getBoundingClientRect();
  const column = clamp(Math.floor((drag.x - box.left) / (box.width / hours.days.length)), 0, hours.days.length - 1);
  return { slot, mode, to: { ...was, day: hours.days[column], start: clamp(snap(minuteAt(drag.y) - press.into), 0, MIDNIGHT - Math.min(slot.length, MIDNIGHT)) }, over: "hours", ...point };
}
