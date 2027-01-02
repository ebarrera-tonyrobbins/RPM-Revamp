"use client";

import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { isStill } from "@/components/shared/motion";
import type { Drag } from "@/components/shared/use-drag";

/*
 * The one moment of real motion here: a list pulls into a pile, and the pile settles into groups.
 * useSettle is useGlide from shared/motion with three things it doesn't have: it can start from where the pile really is,
 * something dropped lands from under the pointer, and a change halfway picks up from where things are on the screen.
 */
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
type Spot = { x: number; y: number };

const movers = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-glide]")];
const ours = (el: Element) => el.getAnimations().filter((one) => one.id === "settle");
const spotOf = (el: Element, root: DOMRect): Spot => {
  const at = el.getBoundingClientRect();
  return { x: at.x - root.x, y: at.y - root.y };
};
/** The part of a row that looks like something you can pick up: its words */
const slipOf = (el: HTMLElement) => el.querySelector<HTMLElement>(".slip") ?? el;
/** Always the same place in the pile for the same thought, so it can leave the list and arrive in a group without a jump */
const nth = (id: string) => [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7);

/** How far a row has to move so its words lie in the pile */
function inPile(el: HTMLElement, root: DOMRect, pile: Spot) {
  const slip = slipOf(el).getBoundingClientRect();
  const n = nth(el.dataset.glide!);
  const x = pile.x - (slip.x - root.x + slip.width / 2) + ((n % 5) - 2) * 5;
  const y = pile.y - (slip.y - root.y + slip.height / 2) + ((n % 7) - 3) * 9;
  // It turns around its own middle, which isn't the middle of the row
  return { transform: `translate(${x}px, ${y}px) rotate(${((n % 9) - 4) * 0.5}deg)`, transformOrigin: `${slip.x - el.getBoundingClientRect().x + slip.width / 2}px 50%` };
}

/** Pulls everything in a box together. Says where the pile is, inside that box, or null when things stay still. */
export async function intoPile(root: HTMLElement | null): Promise<Spot | null> {
  if (!root || isStill()) return null;
  const box = root.getBoundingClientRect();
  const pile = { x: box.width / 2, y: 96 };
  const moves = movers(root).map((el, i) => {
    const end = inPile(el, box, pile);
    const options = { id: "settle", duration: 440, delay: Math.min(i * 14, 240), easing: "cubic-bezier(0.55, 0, 0.15, 1)", fill: "both" as const };
    return el.animate([{ transform: "none", transformOrigin: end.transformOrigin }, end], options).finished;
  });
  // A tab in the background pauses motion. The groups shouldn't wait for that.
  await Promise.race([Promise.allSettled(moves), new Promise((done) => window.setTimeout(done, 900))]);
  return pile;
}

/** Everything with data-glide goes from where it was to where it is now. With a pile, it starts there the first time. */
export function useSettle(box: RefObject<HTMLElement | null>, change: string, pile: Spot | null = null) {
  const places = useRef<Map<string, Spot> | null>(null);
  const began = useRef(0);
  const dropped = useRef<(Spot & { id: string }) | null>(null);
  const start = useRef(pile);

  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const still = isStill();
    const rect = root.getBoundingClientRect();
    if (!places.current) began.current = performance.now();
    // In development React runs this twice in a row the first time
    const first = performance.now() - began.current < 60;
    const all = movers(root);
    const seen = all.map((el) => (ours(el).length ? spotOf(el, rect) : places.current?.get(el.dataset.glide!)));
    all.forEach((el) => [el, slipOf(el)].forEach((one) => ours(one).forEach((motion) => motion.cancel())));
    const next = new Map(all.map((el) => [el.dataset.glide!, spotOf(el, rect)]));
    places.current = next;
    if (still) return;
    const gap = Math.min(40, 700 / all.length);
    all.forEach((el, i) => {
      if (first && start.current) {
        const time = { id: "settle", delay: 160 + i * gap, duration: 780, easing: EASE, fill: "backwards" as const };
        const from = inPile(el, rect, start.current);
        el.animate([from, { transform: "none", transformOrigin: from.transformOrigin }], time);
        const held = { backgroundColor: "var(--aui-surface)", boxShadow: "var(--aui-shadow-card)" };
        slipOf(el).animate([held, { ...held, offset: 0.55 }, {}], { ...time, easing: "linear" });
        return;
      }
      const to = next.get(el.dataset.glide!)!;
      const from = seen[i];
      if (!from || Math.hypot(from.x - to.x, from.y - to.y) < 1) return;
      el.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` }, { transform: "none" }], { id: "settle", duration: 340, easing: EASE });
    });
  }, [box, change]);

  // Runs after every change, because letting go in the same place also has to glide back
  useLayoutEffect(() => {
    const was = dropped.current;
    dropped.current = null;
    const el = was && box.current?.querySelector<HTMLElement>(`[data-glide="${CSS.escape(was.id)}"]`);
    if (!el || isStill()) return;
    ours(el).forEach((one) => one.cancel());
    const now = el.getBoundingClientRect();
    el.animate([{ transform: `translate(${was.x - now.x}px, ${was.y - now.y}px)`, zIndex: 50 }, { transform: "none", zIndex: 50 }], { id: "settle", duration: 300, easing: EASE });
  });
  /** Call it first thing in onDrop */
  return useCallback((drag: Drag) => void (dropped.current = { id: drag.id, x: drag.x - drag.grabX, y: drag.y - drag.grabY }), []);
}

/** What someone was on is about to leave, so the focus goes to its neighbor */
export function passFocus(id: string) {
  const all = [...document.querySelectorAll(".slip[id]")].map((el) => el.id);
  const at = all.indexOf(id);
  const next = all[at + 1] ?? all[at - 1];
  if (next) keepFocus(next);
}
/** The element someone was on moved to another place on the page, so the focus follows it */
export const keepFocus = (id: string) =>
  window.setTimeout(() => {
    const at = document.activeElement;
    if (!at || at === document.body || !at.isConnected) document.getElementById(id)?.focus({ preventScroll: true });
  }, 30);
