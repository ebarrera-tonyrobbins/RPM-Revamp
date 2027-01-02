"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/shared/icon";
import { isStill } from "@/components/shared/motion";
import { useStore } from "@/lib/data/store";

const GAP = 12;
const EDGE = 16;

/**
 * One line beside a real thing, with a line around the thing. Nothing gets dark and nothing is blocked.
 * On a phone it sits at the bottom, or at the top when the thing is at the bottom.
 */
export function Bubble({ title, words, target, above, onLeave, children }: { title: string; words: string; target?: HTMLElement; /** Keeps what's under the thing in sight */ above?: boolean; onLeave: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const { notice } = useStore();
  const place = useTopDialog();

  useLayoutEffect(() => {
    let frame = 0;
    const follow = () => {
      if (box.current) put(box.current, ring.current, target, Boolean(above), Boolean(notice));
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [target, above, notice, place]);

  useEffect(() => {
    if (target) bring(target);
  }, [target]);

  const key = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open], :popover-open")) return;
    if (!(e.target as Element).closest("input, textarea, [aria-expanded=true]")) onLeave();
  });
  useEffect(() => {
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const shown = (
    <>
      {target && <div ref={ring} aria-hidden="true" className="tour-ring pointer-events-none fixed z-50 rounded-[10px]" />}
      <div
        ref={box}
        role="region"
        aria-label={title}
        style={{ left: 0, top: 0 }}
        className="fixed z-[55] w-[min(21rem,calc(100vw-1.5rem))] md:w-70 rounded-card bg-(--aui-surface) py-3 pr-2 pl-5 text-ink shadow-float"
      >
        <style href="tour" precedence="default">
          {css}
        </style>
        <div className="flex items-start gap-1">
          <p role="status" className="min-w-0 flex-1 py-1.5 text-body text-pretty wrap-anywhere">
            <span key={words} className="tour-words block">
              {words}
            </span>
          </p>
          <button type="button" aria-label="Leave the tour" title="Leave the tour" onClick={onLeave} className="press flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-subtle hover:text-ink md:size-9">
            <Icon name="close" size={14} />
          </button>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1 pb-1">{children}</div>
      </div>
    </>
  );
  return place ? createPortal(shown, place) : shown;
}

const css = `
.tour-ring { box-shadow: 0 0 0 2px var(--aui-surface), 0 0 0 4px var(--aui-ink); animation: tour-in 0.3s var(--rpm-ease) both; }
.tour-words { animation: tour-in 0.3s var(--rpm-ease) both; }
@keyframes tour-in { from { opacity: 0; } }
`;

/** Brings the thing to somewhere calm in the middle, clear of anything that sticks to the top */
function bring(target: HTMLElement) {
  const at = target.getBoundingClientRect();
  const high = window.innerHeight;
  const tall = at.height > high * 0.45;
  if (tall ? at.top > 72 && at.top < high * 0.4 : at.top > high * 0.28 && at.bottom < high * 0.62) return;
  const before = target.style.scrollMarginTop;
  target.style.scrollMarginTop = "88px";
  target.scrollIntoView({ block: tall ? "start" : "center", behavior: isStill() ? "auto" : "smooth" });
  target.style.scrollMarginTop = before;
}

/** Puts the line around the thing and the words beside it, wherever it is right now */
function put(box: HTMLElement, ring: HTMLElement | null, target: HTMLElement | undefined, above: boolean, notice: boolean) {
  const view = window.visualViewport;
  const top = view?.offsetTop ?? 0;
  const height = view && view.scale < 1.05 ? view.height : window.innerHeight;
  const width = document.documentElement.clientWidth;
  const phone = width < 768;
  const at = target?.isConnected ? target.getBoundingClientRect() : null;
  const mine = box.getBoundingClientRect();
  // A dialog that moved into place can count as the corner of the screen. This is how far off it is.
  const zero = { x: mine.left - (parseFloat(box.style.left) || 0), y: mine.top - (parseFloat(box.style.top) || 0) };
  if (ring) {
    // A field being written in already has its own line
    const gone = !at || !at.width || (document.activeElement === target && target?.matches("textarea, input")) || at.bottom < 0 || at.top > top + height;
    ring.style.visibility = gone ? "hidden" : "visible";
    if (at) Object.assign(ring.style, { left: `${at.left - 4 - zero.x}px`, top: `${at.top - 4 - zero.y}px`, width: `${at.width + 8}px`, height: `${at.height + 8}px` });
  }
  // Inside a dialog it can't go past the dialog's edges
  const dialog = box.closest("dialog")?.getBoundingClientRect();
  const room = {
    left: (dialog?.left ?? 0) + EDGE,
    right: (dialog?.right ?? width) - EDGE,
    top: Math.max(top, dialog?.top ?? 0) + EDGE,
    bottom: Math.min(top + height, dialog?.bottom ?? Infinity) - EDGE,
  };
  // Above the navigation, or the dialog's own button. With a keyboard open there's neither.
  const keyboard = window.innerHeight - height > 80;
  const low = room.bottom - ((phone || dialog) && !keyboard ? 68 : 0) - (notice ? 64 : 0) - mine.height;
  let x = (room.left + room.right - mine.width) / 2;
  let y = low;
  const tall = at && at.height > height * 0.45;
  if (at && phone && !tall) y = at.bottom + GAP > low && at.top - GAP - mine.height > room.top ? Math.min(at.top - GAP - mine.height, low) : low;
  else if (at && !phone) {
    const [under, over] = [at.bottom + GAP, at.top - GAP - mine.height];
    x = Math.min(Math.max(at.left - 4, room.left), room.right - mine.width);
    // Beside it when there's room, so nothing that belongs to it is covered. A button's neighbors are beside it, so there it goes under.
    if (tall || (!above && room.right - at.right > mine.width + 8 && !target!.matches("button"))) [x, y] = [Math.min(at.right + GAP, room.right - mine.width), Math.min(Math.max(at.top - 4, room.top, dialog ? 0 : 88), low)];
    else y = above && over > room.top ? over : under < low ? under : over > room.top ? over : low;
  }
  Object.assign(box.style, { left: `${Math.round(x - zero.x)}px`, top: `${Math.round(y - zero.y)}px` });
}

/** An open dialog makes everything behind it unreachable, so the words move into the one on top */
function useTopDialog() {
  const [place, setPlace] = useState<Element | null>(null);
  useEffect(() => {
    const find = () => setPlace([...document.querySelectorAll("dialog[open]")].at(-1) ?? null);
    find();
    const watch = new MutationObserver(find);
    watch.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
    return () => watch.disconnect();
  }, []);
  return place;
}
