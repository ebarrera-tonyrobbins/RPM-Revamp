"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

/** True when the person wants things to stay still, in their system or in settings */
export const isStill = () => document.documentElement.dataset.motion === "still" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Things glide from where they were to where they are now. Give each moving element data-glide="its id".
 * from="pile": the first time, everything starts as one pile in the middle and settles into place.
 */
export function useGlide(box: RefObject<HTMLElement | null>, change: unknown, from: "nothing" | "pile" = "nothing") {
  const places = useRef(new Map<string, DOMRect>());
  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const first = places.current.size === 0;
    const still = isStill();
    const middle = root.getBoundingClientRect();
    const next = new Map<string, DOMRect>();
    root.querySelectorAll<HTMLElement>("[data-glide]").forEach((el, i) => {
      const at = el.getBoundingClientRect();
      // Kept relative to the box, so scrolling in between doesn't count as moving
      const place = new DOMRect(at.x - middle.x, at.y - middle.y, at.width, at.height);
      next.set(el.dataset.glide!, place);
      if (still) return;
      const pile = first && from === "pile";
      const old = pile ? new DOMRect((middle.width - at.width) / 2, 40 + (i % 8) * 14, at.width, at.height) : places.current.get(el.dataset.glide!);
      if (!old || (Math.abs(old.x - place.x) < 1 && Math.abs(old.y - place.y) < 1)) return;
      const start = `translate(${old.x - place.x}px, ${old.y - place.y}px)`;
      el.animate(pile ? [{ transform: start }, { transform: start, offset: 0.25 }, { transform: "none" }] : [{ transform: start }, { transform: "none" }], {
        duration: pile ? 1100 : 340,
        delay: pile ? i * 35 : 0,
        easing: EASE,
        fill: "backwards",
      });
    });
    places.current = next;
  }, [box, change, from]);
}
