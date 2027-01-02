"use client";

import { useState } from "react";
import { LINK } from "@/components/shared/ai";
import { useData } from "@/lib/data/store";
import type { Category } from "@/lib/data/types";

/** All of life, or one side of it */
export type VisionOf = "life" | Category["area"];

/*
 * Small ways into a vision, for who doesn't know where to begin. The course never starts cold: it says not to make it perfect,
 * asks how it would feel and who would see it, and when nothing comes, to pretend it's somebody else's (Day 4, tracks 7 and 8).
 */
const WAYS: Record<"life" | "part", string[]> = {
  life: ["It doesn't have to be perfect. How would you feel on an ordinary day in that life?", "Who would notice first, and what would they see in you?", "Pretend it's somebody else's vision. What would theirs be?"],
  part: ["It doesn't have to be perfect. At its very best, how would this feel every day?", "Who would notice first, and what would they see?", "Pretend it's somebody else's vision. What would theirs be?"],
};

/** Word for word from Time of Your Life, workbook pages 52 and 53 */
const ALICIA = { who: "Alicia, about her health", words: "I'm a radiant, confident woman with a sculpted body that looks awesome in my chic wardrobe. I am a shining example of what's possible! I love life and exude joy." };
const JIM = { who: "Jim, about the people he works for", words: "Create a world-class company full of passionate, empowered employees who are always learning and growing, who love coming to work and are proud to work here." };

/** One question at a time under a vision that's only just beginning, or how someone else said it */
export function Ways({ of }: { of: VisionOf }) {
  const { settings } = useData();
  const [at, setAt] = useState(0);
  const [example, setExample] = useState(false);
  if (settings.coaching === "off") return null;
  const ways = WAYS[of === "life" ? "life" : "part"];
  const real = of === "Professional" ? JIM : ALICIA;
  return (
    <div className="mt-4 text-label md:mt-5">
      <div key={example ? "real" : at} aria-live="polite" className="settle min-h-[4.5rem]">
        {example ? (
          <figure>
            <blockquote className="text-title text-pretty">“{real.words}”</blockquote>
            <figcaption className="mt-1.5">{real.who}. From the course workbook.</figcaption>
          </figure>
        ) : (
          <p className="text-title text-pretty">{ways[at % ways.length]}</p>
        )}
      </div>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <button type="button" className={LINK} onClick={() => (example ? setExample(false) : setAt(at + 1))}>
          {example ? "Back to the question" : "Ask me something else"}
        </button>
        {!example && (
          <button type="button" className={`${LINK} font-normal!`} onClick={() => setExample(true)}>
            Show me a real one
          </button>
        )}
      </div>
    </div>
  );
}
