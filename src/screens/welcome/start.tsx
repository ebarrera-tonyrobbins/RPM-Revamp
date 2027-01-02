"use client";

import { Fragment } from "react";
import { flushSync } from "react-dom";
import { useUi } from "@/components/shared/ui-context";
import { newCategory } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { quietly, replaceAll } from "@/lib/data/store";
import { PARTS } from "./parts";
import { WANT } from "./want";

/** One sentence, and one word to choose. The page takes that word's color. */
export function Start() {
  const ui = useUi();
  const pick = (name: string, at: { clientX: number; clientY: number }, part?: (typeof PARTS)[number]) => {
    // The color opens from where they pressed. By keyboard it opens from the middle.
    const root = document.documentElement.style;
    root.setProperty("--from-x", `${at.clientX || window.innerWidth / 2}px`);
    root.setProperty("--from-y", `${at.clientY || window.innerHeight / 3}px`);
    // In the same moment as the tap, or a phone won't open its keyboard
    flushSync(() => quietly((draft) => void draft.categories.push(newCategory({ name, area: part?.area, color: part?.color ?? "violet" }))));
    window.scrollTo({ top: 0 });
    document.getElementById(part ? WANT : `${WANT}-name`)?.focus({ preventScroll: true });
  };
  return (
    <div className="mx-auto flex min-h-dvh max-w-[62rem] flex-col justify-center px-5 pt-20 pb-[calc(7rem+env(safe-area-inset-bottom))] md:px-8">
      <h1 className="text-[34px] leading-[1.32] font-medium tracking-[-0.03em] text-pretty md:text-[54px] md:leading-[1.28]">
        Right now I want more from my{" "}
        {PARTS.map((part, i) => (
          <Fragment key={part.word}>
            {i === PARTS.length - 1 && "or "}
            <span className="whitespace-nowrap">
              <button
                type="button"
                onClick={(e) => pick(part.name, e, part)}
                className={`life-${part.color} cursor-pointer rounded-small text-life-ink underline decoration-[0.045em] underline-offset-[0.16em] transition-colors duration-150 hover:bg-life-soft`}
              >
                {part.word}
              </button>
              {i < PARTS.length - 1 ? "," : "."}
            </span>{" "}
          </Fragment>
        ))}
      </h1>
      <p className="mt-6 text-title text-pretty text-muted">
        Pick one. The rest of your life comes later. Or{" "}
        <button type="button" onClick={(e) => pick("", e)} className="inline cursor-pointer text-ink underline underline-offset-4">
          name your own
        </button>
        .
      </p>
      <p className="absolute inset-x-0 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] mx-auto max-w-[62rem] px-5 text-label text-muted md:bottom-8 md:px-8">
        Only looking?{" "}
        <button
          type="button"
          onClick={() => {
            replaceAll(sampleData());
            ui.go("/today");
          }}
          className="min-h-11 cursor-pointer font-medium text-ink underline underline-offset-4"
        >
          Look around first
        </button>
      </p>
    </div>
  );
}
