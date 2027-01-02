"use client";

import { useState } from "react";
import { Icon, Star } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { Popover } from "@/components/ui/popover";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useData } from "@/lib/data/store";
import type { Settings } from "@/lib/data/types";
import { TIPS } from "@/lib/learn/tips";
import { change } from "./change";
import { Say } from "./part";
import { COACHING } from "./words";

type Much = Settings["coaching"];

export function Coaching() {
  const { settings } = useData();
  const ui = useUi();
  const much = settings.coaching;
  return (
    <>
      <SegmentedControl aria-label="How much coaching" value={much} onChange={(coaching: Much) => change({ coaching })} options={(["full", "light", "off"] as const).map((value) => ({ value, label: COACHING[value].name }))} />
      <Say>{COACHING[much].says}</Say>
      <Example key={much} much={much} />
      <Button variant="ghost" size="sm" className="-ml-3!" onClick={() => ui.go("/learn")}>
        Open Learn RPM
      </Button>
    </>
  );
}

/** The top of a real plan, with as much beside it as they chose. It works, so they can feel the difference. */
function Example({ much }: { much: Much }) {
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(false);
  const tip = TIPS.plan;
  const gone = much === "off" || (much === "light" && read);
  const close = () => {
    setOpen(false);
    setRead(true);
  };
  return (
    <div role="group" aria-label="Try it on part of a plan" className="w-full rounded-card bg-surface px-5 pt-4 pb-2 shadow-card">
      <div className="flex min-h-9 items-center gap-1 text-title font-medium tracking-tight">
        Massive Action Plan
        {!gone && (
          <span className="settle relative inline-flex">
            <button type="button" aria-label={`About: ${tip.title}`} aria-expanded={open} onClick={() => (open ? close() : setOpen(true))} className="press relative flex size-7 cursor-pointer items-center justify-center rounded-full opacity-70 after:absolute after:-inset-2 hover:opacity-100">
              <Icon name="help" />
            </button>
            {open && (
              <Popover open onClose={close} title={tip.title} width="min(20rem, calc(100vw - 2rem))">
                <div className="flex flex-col gap-2 text-label font-normal tracking-normal text-muted">
                  {tip.text.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </Popover>
            )}
          </span>
        )}
        {much === "light" && read && (
          <button type="button" onClick={() => setRead(false)} className="settle ml-auto min-h-11 cursor-pointer text-label font-normal tracking-normal text-muted underline underline-offset-4 hover:text-ink md:min-h-9">
            Show it again
          </button>
        )}
      </div>
      {[
        ["Call the school", true],
        ["Pack the night before", false],
      ].map(([text, must]) => (
        <div key={String(text)} className={`flex items-center justify-between border-b border-line py-2.5 text-body last:border-0 ${must ? "font-medium" : ""}`}>
          {text}
          <span className={must ? "text-must" : "text-muted"}>
            <Star filled={Boolean(must)} />
          </span>
        </div>
      ))}
    </div>
  );
}
