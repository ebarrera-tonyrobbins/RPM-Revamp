"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useUi } from "@/components/shared/ui-context";
import { update, useData } from "@/lib/data/store";
import { leave } from "./changes";
import { FirstResult } from "./first-result";
import { Knows } from "./knows";
import { Start } from "./start";
import { Want } from "./want";
import { Words } from "./words";

/**
 * The first visit: one page that grows. Where someone is comes from what they've written, so a reload or leaving loses nothing.
 * A part of life, what they want there and why, everything on their mind, groups, one Result, and then Today.
 */
export function WelcomeScreen() {
  const data = useData();
  const ui = useUi();
  const knows = useSearchParams().get("path") === "rpm";
  const [been] = useState(data.welcomed);
  useEffect(() => {
    if (been) ui.go("/today");
  }, [been, ui]);
  /** Done with the lines on top, so the next part opens. Never while they're still typing them. */
  const [further, setFurther] = useState(Boolean(data.categories[0]?.purpose));
  if (been) return null;

  const category = data.categories[0];
  const block = data.blocks.find((one) => !one.achievedOn);
  const writing = Boolean(data.words || data.thoughts.length);
  const lit = !knows && category && !block;

  return (
    <div className="relative min-h-dvh">
      <header className={`absolute inset-x-0 top-0 z-20 pt-[env(safe-area-inset-top)] ${lit ? "text-white" : ""}`}>
        <div className="mx-auto flex h-15 max-w-[76rem] items-center justify-between px-4 md:px-8">
          <span className="text-title font-semibold tracking-tight">RPM</span>
          {knows || category ? (
            <Quiet lit={Boolean(lit)} onClick={() => (knows ? ui.go("/welcome") : (update(leave, "Everything you wrote is kept"), ui.go("/today")))}>{knows ? "I'm new to RPM" : "Leave for now"}</Quiet>
          ) : (
            <Quiet onClick={() => ui.go("/welcome?path=rpm")}>I already know RPM</Quiet>
          )}
        </div>
      </header>
      <main id="main">
        {knows ? (
          <Knows />
        ) : !category ? (
          <Start />
        ) : block ? (
          <FirstResult key={block.id} block={block} category={category} />
        ) : (
          <>
            <Want key={category.id} category={category} further={further || writing} onFurther={() => setFurther(true)} />
            {(further || writing) && <Words category={category} />}
          </>
        )}
      </main>
    </div>
  );
}

const Quiet = ({ children, lit, onClick }: { children: string; /** On the light, where it needs something darker behind it */ lit?: boolean; onClick: () => void }) => (
  <button type="button" onClick={onClick} className={`press -mr-3 flex cursor-pointer items-center px-3.5 text-label font-medium ${lit ? "h-11 rounded-full bg-black/60 hover:bg-black/70 md:h-9" : "min-h-11 rounded-control hover:bg-subtle"}`}>
    {children}
  </button>
);
