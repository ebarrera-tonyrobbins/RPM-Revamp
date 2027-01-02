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
  if (!block) return null;
  const left = block.actions.filter((action) => !settled(action)).length;
  return (
    <YouDidIt
      label="You got your Result"
      color={colorOf(data, block.categoryId)}
      name={nameOfBlock(block)}
      purpose={block.purpose}
      left={left && (left === 1 ? "One action is left over" : `${left} actions are left over`)}
      onClose={onClose}
    />
  );
}

/**
 * The moment itself, for a Result and for a whole project. The words keep to the dark side of the light: the left on a wide screen,
 * and under it on a phone, where the light makes room when they're long. They scroll under the light, never over it.
 */
export function YouDidIt({ label, color, name, purpose, left, onClose }: { label: string; color: string; name: string; purpose: string; /** What wasn't needed, in words */ left: string | 0; onClose: () => void }) {
  const data = useData();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);
  return (
    <dialog ref={dialog} onClose={onClose} aria-label={label} className={`${color} lit bloom fixed! inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 backdrop:bg-transparent`}>
      <Atmosphere up={1} />
      <div className="flex h-full flex-col justify-end pt-[max(4.5rem,14dvh)] md:w-[62vw] md:max-w-[54rem] md:justify-center md:pt-0 md:pl-[8vw]">
        <div data-words className="flex min-h-0 flex-col gap-5 overflow-y-auto px-6 pt-4 [mask-image:linear-gradient(transparent,#000_1rem)] pb-[calc(3rem+env(safe-area-inset-bottom))] md:py-10">
          <p className="settle text-title" style={{ animationDelay: "350ms" }}>
            {data.settings.name ? `You did it, ${data.settings.name}.` : "You did it."}
          </p>
          <h2 dir="auto" className={`settle ${name.length > 90 ? "text-result" : "text-display"} font-medium tracking-tight text-balance wrap-anywhere`} style={{ animationDelay: "450ms" }}>
            {name}
          </h2>
          {purpose && (
            <p dir="auto" className="settle max-w-prose text-title text-pretty wrap-anywhere" style={{ animationDelay: "600ms" }}>
              {purpose}
            </p>
          )}
          <div className="settle mt-4 flex flex-col items-start gap-4" style={{ animationDelay: "800ms" }}>
            {left && <p className="text-label">{left}, and that&apos;s fine. You got what you were after.</p>}
            <Button size="lg" autoFocus onClick={() => dialog.current?.close()}>
              Keep going
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
