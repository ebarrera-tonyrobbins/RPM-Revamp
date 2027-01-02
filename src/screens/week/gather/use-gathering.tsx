"use client";

import { useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { useWait } from "@/components/shared/ai";
import { intoPile, isStill } from "@/components/shared/motion";
import { getData, say, update } from "@/lib/data/store";
import type { Data, Thought } from "@/lib/data/types";
import { settleInto, ungroup } from "./changes";
import { makeGroups, type Made } from "./make-groups";

/** Below the middle of the screen, or already scrolled past */
const outOfSight = (el: HTMLElement) => {
  const { top } = el.getBoundingClientRect();
  return top > window.innerHeight * 0.3 || top < 0;
};

type Round = { n: number; pile: { x: number; y: number } | null };

/**
 * Thoughts pull into a pile, and the pile settles into groups. section is what scrolls into view, stage is where the thoughts move.
 * Put GatherStyle and the two data attributes on the section.
 */
export function useGathering(section: RefObject<HTMLElement | null>, stage: RefObject<HTMLElement | null>, make: (data: Data, thoughts: Thought[], signal?: AbortSignal) => Promise<Made[]> = makeGroups) {
  const [piling, setPiling] = useState(false);
  const { slow, during, skip } = useWait();
  /** Each time everything is gathered, the groups start over. pile is where their thoughts come from, while they settle. */
  const [round, setRound] = useState<Round>({ n: 0, pile: null });

  /** again starts over with every thought. fresh makes the pile, instead of only finding a group for a few new ones. */
  const gather = async (thoughts: Thought[], { again = false, fresh = true } = {}) => {
    if (piling) return;
    setPiling(fresh);
    if (fresh && outOfSight(section.current!)) section.current!.scrollIntoView({ behavior: isStill() ? "auto" : "smooth" });
    try {
      const [made, pile] = await Promise.all([during((signal) => make(getData()!, thoughts, signal)), fresh ? intoPile(stage.current) : null]);
      // In one go, so the groups start where the pile is
      flushSync(() => {
        update(
          (draft) => {
            if (again) ungroup(draft);
            settleInto(draft, made);
          },
          again ? "Gathered again" : "Gathered",
        );
        setPiling(false);
        if (fresh) setRound(({ n }) => ({ n: n + 1, pile }));
      });
      window.setTimeout(() => setRound(({ n }) => ({ n, pile: null })), 1400);
      // The button they pressed is gone. What they got is the next thing to read.
      if (fresh && (document.activeElement === document.body || !document.activeElement?.isConnected)) section.current?.querySelector<HTMLElement>("[data-count]")?.focus({ preventScroll: true });
    } catch {
      say("That didn't work. Your thoughts are still here.");
    } finally {
      setPiling(false);
    }
  };
  return { piling, round, gather, /** Claude is taking a moment. skip goes on with the simple rules. */ slow, skip, marks: { "data-piling": piling || undefined, "data-settling": round.pile ? true : undefined } };
}

/*
 * While they move, thoughts look like something you can pick up, and their lines and menus are gone.
 * useSettle gives each one its plain look back as it lands.
 */
const css = `
[data-piling] .slip { background: var(--aui-surface); box-shadow: var(--aui-shadow-card); transition: background-color 0.2s, box-shadow 0.2s; }
.gather :is(.row, .extra) { transition: border-color 0.3s, opacity 0.3s; }
.gather:is([data-piling], [data-settling]) { margin-inline: -12px; padding-inline: 12px; overflow-x: clip; }
.gather:is([data-piling], [data-settling]) .row { border-color: transparent; }
.gather:is([data-piling], [data-settling]) .extra { opacity: 0; }
html:not([data-motion="still"]) [data-piling] .slip { animation: waiting 1.8s 0.9s ease-in-out infinite alternate; }
[data-piling] li:nth-child(3n) .slip { animation-delay: 1.3s; }
[data-piling] li:nth-child(3n + 1) .slip { animation-delay: 1.7s; }
@keyframes waiting { to { transform: translateY(-5px) rotate(0.6deg); } }
@media (prefers-reduced-motion: reduce) { [data-piling] .slip { animation: none !important; } }
[data-piling] .arriving { opacity: 0; transition: opacity 0.2s; }
[data-settling] .arriving { animation: arriving 0.5s 0.25s var(--rpm-ease) backwards; }
@keyframes arriving { from { opacity: 0; } }
`;

export const GatherStyle = () => (
  <style href="week-gather" precedence="default">
    {css}
  </style>
);
