"use client";

import { useSyncExternalStore, type CSSProperties } from "react";

const watch = (tell: () => void) => {
  const view = window.visualViewport;
  view?.addEventListener("resize", tell);
  view?.addEventListener("scroll", tell);
  return () => {
    view?.removeEventListener("resize", tell);
    view?.removeEventListener("scroll", tell);
  };
};
/** What's left of the window while a phone's keyboard covers part of it, as "height top". Empty when nothing covers it. */
const room = () => {
  const view = window.visualViewport;
  const covered = view && view.scale < 1.05 && window.innerHeight - view.height > 80;
  return covered ? `${Math.round(view.height)} ${Math.round(view.offsetTop)}` : "";
};

/** iPhones lay the keyboard over the page. Put this on a fixed layer, and it only fills the part people can still see. */
export function useKeyboardRoom(): CSSProperties | undefined {
  const [height, top] = useSyncExternalStore(watch, room, () => "").split(" ");
  return height ? { height: `${height}px`, top: `${top}px`, bottom: "auto" } : undefined;
}
