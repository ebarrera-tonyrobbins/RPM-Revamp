"use client";

import { useEffect } from "react";

const CAN = 'button:not([disabled]), a[href], input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';
const shown = (el: HTMLElement) => el.getClientRects().length > 0;

/**
 * By keyboard, pressing a button that then goes away would throw someone back to the top of the page.
 * This puts them on what's now in the same place. Anything that moves the focus itself goes first.
 */
export function useKeepPlace() {
  useEffect(() => {
    let last: HTMLElement | null = null;
    let places: { around: HTMLElement; at: number }[] = [];
    let timer = 0;

    const remember = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (!el.closest?.("#main") || el.closest("dialog")) return;
      // Only for the keyboard. By mouse or touch nobody is looking for a focus ring.
      last = el.matches(":focus-visible") ? el : null;
      places = [];
      for (let child = el; child.id !== "main" && child.parentElement; child = child.parentElement) places.push({ around: child.parentElement, at: [...child.parentElement.children].indexOf(child) });
    };
    const settle = () => {
      if (!last || last.isConnected || document.activeElement !== document.body || document.querySelector("dialog[open]")) return;
      const place = places.find(({ around }) => around.isConnected && [...around.querySelectorAll<HTMLElement>(CAN)].some(shown));
      last = null;
      if (!place) return;
      const all = [...place.around.querySelectorAll<HTMLElement>(CAN)].filter(shown);
      const child = place.around.children[Math.min(place.at, place.around.children.length - 1)];
      (all.find((one) => child?.contains(one)) ?? all[0]).focus();
    };
    const watch = new MutationObserver(() => {
      if (!last || last.isConnected) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 80);
    });
    document.addEventListener("focusin", remember);
    watch.observe(document.body, { childList: true, subtree: true });
    return () => {
      document.removeEventListener("focusin", remember);
      watch.disconnect();
      window.clearTimeout(timer);
    };
  }, []);
}
