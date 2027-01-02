"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { InlineText } from "@/components/shared/text";
import { useData } from "@/lib/data/store";
import type { LifeColor } from "@/lib/data/types";
import { betterNames, startsFor } from "./names";
import { colorFor, type Area } from "./parts";

export type Word = { text: string; /** What it will look like as a part of life */ color?: LifeColor };

/** Words to tap instead of typing. Pressing one leaves the cursor where it is. */
export function Words({ label, words, dots, onPick, children }: { label: string; words: Word[]; /** Shows the colors, while there are none on the page yet */ dots?: boolean; onPick: (word: Word) => void; children?: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="text-label text-pretty text-ink/75 w-full">{label}</span>
      {words.map((word) => (
        <button key={word.text} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(word)} className="press flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 text-left text-label text-ink hover:bg-subtle md:min-h-9 md:px-3.5">
          {dots && word.color && <span aria-hidden="true" className={`life-${word.color} size-2 shrink-0 rounded-full bg-life-ink`} />}
          {word.text}
        </button>
      ))}
      {children}
    </div>
  );
}

/** The common parts of life that aren't there yet */
export function useStarts(area: Area): Word[] {
  const data = useData();
  return startsFor(area, data.categories).map((start) => ({ text: start.name, color: colorFor(data, start.color) }));
}

/** Naming a part of life. Blank, it offers common ones. Plain, it offers names people would rather open. */
export function Naming({ id, name, area, onName, onDone, onLeave }: { id: string; name: string; area: Area; onName: (name: string, color?: LifeColor) => void; /** Enter */ onDone: () => void; onLeave: () => void }) {
  const field = `name-${id}`;
  const starts = useStarts(area);
  const better = betterNames(name);
  const pick = (word: Word) => {
    onName(word.text, word.color);
    document.getElementById(field)?.focus();
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    (document.activeElement as HTMLElement | null)?.blur();
  };
  return (
    <div onKeyDown={keys} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && onLeave()}>
      <h3 className="text-[24px] leading-[30px] font-medium tracking-tight text-life-ink md:text-[28px] md:leading-[35px]">
        <InlineText id={field} autoFocus label="Name of this part of life" placeholder={area === "Personal" ? "A part of my life" : "A part of my work"} value={name} onChange={(text) => onName(text)} onDone={onDone} />
      </h3>
      <div className="mt-4 empty:hidden">
        {!name.trim() && starts.length > 0 && <Words label="Or start with" words={starts} onPick={pick} />}
        {better.length > 0 && <Words label="Or a name that makes you want to open it" words={better.map((text) => ({ text }))} onPick={pick} />}
      </div>
    </div>
  );
}
