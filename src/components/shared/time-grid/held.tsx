"use client";

import { createPortal } from "react-dom";
import { colorOf, findBlock } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { clock, inSentence } from "@/lib/dates";
import type { Live } from "./use-moves";
import { nameOfSlot } from "./words";

/** What the pointer carries while it isn't over the hours, and what letting go would do */
export function Held({ live }: { live: Live }) {
  const data = useData();
  if (live.over === "hours" || live.mode !== "move") return null;
  const { day, start } = live.to;
  const words = live.over === null ? "" : day === null ? "No day yet" : `${inSentence(day)[0].toUpperCase()}${inSentence(day).slice(1)}${start === null ? ", no hour yet" : ` at ${clock(start)}`}`;
  // A finger hides what's under it, so there it floats above
  const up = window.matchMedia("(pointer: coarse)").matches;
  return createPortal(
    <div className={`${colorOf(data, findBlock(data, live.slot.blockId)?.categoryId)} pointer-events-none fixed top-0 left-0 z-50`} style={{ transform: `translate(clamp(0.5rem, ${live.x + (up ? -90 : 12)}px, 100vw - 15rem), ${live.y - (up ? 112 : 18)}px)` }}>
      <div dir="auto" className="max-w-56 truncate rounded-small bg-life-soft px-2.5 py-2 text-caption font-medium text-life-ink shadow-float">{nameOfSlot(data, live.slot)}</div>
      {words && <div dir="auto" className="mt-1 w-fit rounded-small bg-ink px-2 py-1 text-caption leading-4 font-medium text-surface">{words}</div>}
    </div>,
    document.body,
  );
}
