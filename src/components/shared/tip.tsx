"use client";

import { useState } from "react";
import { Popover } from "@/components/ui/popover";
import { useStore } from "@/lib/data/store";
import { TIPS, type TipId } from "@/lib/learn/tips";
import { Icon } from "./icon";

/** A one-minute answer, right beside the thing it explains. People can turn these off in settings. */
export function Tip({ id }: { id: TipId }) {
  const { data } = useStore();
  const [open, setOpen] = useState(false);
  if (data?.settings.coaching === "off") return null;
  const tip = TIPS[id];
  return (
    <span className="relative inline-flex align-middle">
      <button
        type="button"
        aria-label={`About: ${tip.title}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="press relative flex size-7 cursor-pointer items-center justify-center rounded-full opacity-70 after:absolute after:-inset-2 hover:opacity-100"
      >
        <Icon name="help" />
      </button>
      {open && (
        <Popover open onClose={() => setOpen(false)} title={tip.title} width="min(20rem, calc(100vw - 2rem))" aria-label={tip.title}>
          <div className="flex flex-col gap-2 text-label font-normal tracking-normal text-muted">
            {tip.text.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p className="mt-1 text-caption">From {tip.source}</p>
          </div>
        </Popover>
      )}
    </span>
  );
}
