"use client";

import { useState } from "react";
import { Popover } from "@/components/ui/popover";
import { quietly, useStore } from "@/lib/data/store";
import { TIPS, type TipId } from "@/lib/learn/tips";
import { topicOfTip } from "@/lib/learn/topics";
import { Icon } from "./icon";
import { useUi } from "./ui-context";

/** A one-minute answer, right beside the thing it explains. People can turn these off in settings. */
export function Tip({ id }: { id: TipId }) {
  const { data } = useStore();
  const ui = useUi();
  const [open, setOpen] = useState(false);
  const much = data?.settings.coaching;
  const read = data?.seen.includes(`tip:${id}`);
  // Light: each answer is there until it's been read once
  if (much === "off" || (much === "light" && read && !open)) return null;
  const close = () => {
    setOpen(false);
    if (!read) quietly((draft) => void draft.seen.push(`tip:${id}`));
  };
  const tip = TIPS[id];
  const topic = topicOfTip(id);
  return (
    <span className="relative inline-flex align-middle">
      <button
        type="button"
        aria-label={`About: ${tip.title}`}
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className="press relative flex size-7 cursor-pointer items-center justify-center rounded-full opacity-70 after:absolute after:-inset-2 hover:opacity-100"
      >
        <Icon name="help" />
      </button>
      {open && (
        <Popover open onClose={close} title={tip.title} width="min(20rem, calc(100vw - 2rem))" aria-label={tip.title}>
          <div className="flex flex-col gap-2 text-label font-normal tracking-normal text-muted">
            {tip.text.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p className="mt-1 text-caption">From {tip.source}</p>
            {topic && (
              <button
                type="button"
                onClick={() => {
                  close();
                  ui.go(`/learn/${topic.id}`);
                }}
                className="self-start text-ink underline underline-offset-4 max-md:min-h-11"
              >
                Read more
              </button>
            )}
          </div>
        </Popover>
      )}
    </span>
  );
}
