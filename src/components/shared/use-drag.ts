"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";

export type Drag = {
  id: string;
  /** Where the pointer is now */
  x: number;
  y: number;
  /** How far it has moved */
  dx: number;
  dy: number;
  /** Where on the element it was grabbed */
  grabX: number;
  grabY: number;
  /** The data-drop value of the place under the pointer */
  over: string | null;
};

/**
 * Drag with a mouse right away, or by touch after a short press, so swiping still scrolls.
 * Spread handle(id) on what can be dragged. Mark places to drop with data-drop="name". Escape cancels.
 * When what's dragged sits inside a place to drop, put handle() on the whole row, or the lifted row counts as the place.
 * By touch, keep the element that was pressed on the page while it's lifted: take it away and the browser ends the drag.
 * Always offer the same move without dragging: a menu, a button or arrow keys.
 */
export function useDrag({ onDrop, onMove }: { onDrop: (drag: Drag) => void; onMove?: (drag: Drag) => void }) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const calls = useRef({ onDrop, onMove });
  const stop = useRef<(() => void) | null>(null);
  const justDragged = useRef(false);
  useEffect(() => {
    calls.current = { onDrop, onMove };
  });
  useEffect(() => () => stop.current?.(), []);

  const begin = useCallback((event: ReactPointerEvent<HTMLElement>, id: string) => {
    if (event.button !== 0 || stop.current) return;
    event.stopPropagation();
    justDragged.current = false;
    const el = event.currentTarget;
    const touch = event.pointerType !== "mouse";
    const box = el.getBoundingClientRect();
    const start = { x: event.clientX, y: event.clientY };
    let now: Drag = { id, ...start, dx: 0, dy: 0, grabX: start.x - box.left, grabY: start.y - box.top, over: null };
    let active = false;
    let over: HTMLElement | null = null;
    let press = 0;
    let frame = 0;
    const scroller = scrollParent(el);

    const lift = () => {
      active = true;
      justDragged.current = true;
      document.body.classList.add("dragging");
      if (touch) navigator.vibrate?.(8);
      setDrag(now);
      scroll();
    };
    const place = () => {
      const found = document.elementsFromPoint(now.x, now.y).find((one) => !el.contains(one) && one.closest("[data-drop]"));
      const next = found?.closest<HTMLElement>("[data-drop]") ?? null;
      if (next !== over) {
        if (over) delete over.dataset.over;
        if (next) next.dataset.over = "true";
        over = next;
      }
      now = { ...now, over: next?.dataset.drop ?? null };
      setDrag(now);
      calls.current.onMove?.(now);
    };
    // Near the top or bottom edge, the page scrolls along
    const scroll = () => {
      frame = requestAnimationFrame(scroll);
      const edge = scroller === document.scrollingElement ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
      // Outside the part that scrolls, like over the day names of the calendar, it stays put
      if (now.y < edge.top || now.y > edge.bottom) return;
      const by = now.y < edge.top + 64 ? -8 : now.y > edge.bottom - 64 ? 8 : 0;
      if (!by) return;
      const was = scroller.scrollTop;
      scroller.scrollTop += by;
      if (scroller.scrollTop !== was) place();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      const [dx, dy] = [e.clientX - start.x, e.clientY - start.y];
      if (!active) {
        const far = Math.hypot(dx, dy);
        if (touch && far > 8) return end();
        if (touch || far < 5) return;
        lift();
      }
      now = { ...now, x: e.clientX, y: e.clientY, dx, dy };
      place();
    };
    const drop = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      const was = active;
      end();
      // The click comes right after letting go. Let go over something else and there is none, so this can't wait for it.
      window.setTimeout(() => (justDragged.current = false), 60);
      if (was) calls.current.onDrop(now);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !active) return;
      e.preventDefault();
      e.stopPropagation();
      end();
    };
    const hold = (e: Event) => void (active && e.cancelable && e.preventDefault());
    const menu = (e: Event) => void (touch && e.preventDefault());
    const end = () => {
      window.clearTimeout(press);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("touchmove", hold);
      window.removeEventListener("contextmenu", menu);
      document.body.classList.remove("dragging");
      if (over) delete over.dataset.over;
      stop.current = null;
      setDrag(null);
    };
    stop.current = end;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", end);
    window.addEventListener("keydown", key, true);
    window.addEventListener("touchmove", hold, { passive: false });
    window.addEventListener("contextmenu", menu);
    if (touch) press = window.setTimeout(lift, 260);
  }, []);

  const handle = (id: string) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => begin(event, id),
    // The click that ends a drag isn't a click
    onClickCapture: (event: MouseEvent) => {
      if (!justDragged.current) return;
      justDragged.current = false;
      event.stopPropagation();
      event.preventDefault();
    },
    onDragStart: (event: { preventDefault: () => void }) => event.preventDefault(),
  });
  return { drag, handle };
}

function scrollParent(el: HTMLElement): Element {
  for (let at = el.parentElement; at; at = at.parentElement) {
    const flow = getComputedStyle(at).overflowY;
    if ((flow === "auto" || flow === "scroll") && at.scrollHeight > at.clientHeight) return at;
  }
  return document.scrollingElement ?? document.documentElement;
}
