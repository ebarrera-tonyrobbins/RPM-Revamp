"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { colorOf, findBlock, nameOfBlock, settled } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { Atmosphere } from "./atmosphere";

/** A Result was reached. The light opens over the whole screen, with the person's own words in the middle. */
export function Celebration({ blockId, onClose }: { blockId: string; onClose: () => void }) {
  const data = useData();
  const block = findBlock(data, blockId);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);
  if (!block) return null;
  const left = block.actions.filter((action) => !settled(action)).length;
  return (
    <dialog ref={dialog} onClose={onClose} aria-label="You got your Result" className={`${colorOf(data, block.categoryId)} lit bloom fixed! inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 backdrop:bg-transparent`}>
      <Atmosphere up={1} />
      <div className="mx-auto flex h-full max-w-2xl flex-col justify-end gap-5 md:mx-0 md:justify-center md:pl-[8vw] overflow-y-auto px-6 pt-16 pb-[calc(3rem+env(safe-area-inset-bottom))]">
        <p className="settle text-title" style={{ animationDelay: "350ms" }}>
          {data.settings.name ? `You did it, ${data.settings.name}.` : "You did it."}
        </p>
        <h2 className="settle text-display font-medium tracking-tight text-balance wrap-anywhere" style={{ animationDelay: "450ms" }}>
          {nameOfBlock(block)}
        </h2>
        {block.purpose && (
          <p className="settle max-w-prose text-title text-pretty wrap-anywhere" style={{ animationDelay: "600ms" }}>
            {block.purpose}
          </p>
        )}
        <div className="settle mt-4 flex flex-col items-start gap-4" style={{ animationDelay: "800ms" }}>
          {left > 0 && (
            <p className="text-label">
              {left === 1 ? "One action is left over, and that's fine." : `${left} actions are left over, and that's fine.`} You got what you were after.
            </p>
          )}
          <Button size="lg" autoFocus onClick={() => dialog.current?.close()}>
            Keep going
          </Button>
        </div>
      </div>
    </dialog>
  );
}
