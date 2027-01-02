"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useUi } from "@/components/shared/ui-context";
import { update, useData } from "@/lib/data/store";
import { backToThoughts } from "../week/gather/changes";
import { leave } from "./changes";
import { FirstResult } from "./first-result";
import { Knows } from "./knows";
import { Start } from "./start";
import { STEPS, useSteps, type Step } from "./use-steps";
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
  const category = data.categories[0];
  const block = data.blocks.find((one) => !one.achievedOn);
  const have: Step = block ? "result" : data.words || data.thoughts.length || category?.purpose ? "words" : category ? "want" : "start";
  const [asked, go] = useSteps(have, (to) => {
    // Back from a Result: it's a group again, with everything they wrote for it
    if (to !== "result") update((draft) => draft.blocks.filter((one) => !one.achievedOn).forEach((one) => backToThoughts(draft, one.id)));
  });
  if (been) return null;
  // Never further than what's there
  const step = STEPS[Math.min(STEPS.indexOf(asked), asked === "words" && category ? 2 : STEPS.indexOf(have))];
  const lit = !knows && (step === "want" || step === "words");

  return (
    <div className="relative min-h-dvh">
      <header className={`absolute inset-x-0 top-0 z-20 pt-[env(safe-area-inset-top)] ${lit ? "text-white" : ""}`}>
        <div className="mx-auto flex h-15 max-w-[76rem] items-center justify-between px-4 md:px-8">
          <span className="text-title font-semibold tracking-tight">RPM</span>
          {knows || step !== "start" ? (
            <Quiet lit={Boolean(lit)} onClick={() => (knows ? ui.go("/welcome") : (update(leave, "Everything you wrote is kept"), ui.go("/today")))}>{knows ? "I'm new to RPM" : "Leave for now"}</Quiet>
          ) : (
            <Quiet onClick={() => ui.go("/welcome?path=rpm")}>I already know RPM</Quiet>
          )}
        </div>
      </header>
      <main id="main">
        {knows ? (
          <Knows />
        ) : step === "start" || !category ? (
          <Start onPick={() => go("want")} />
        ) : step === "result" && block ? (
          <FirstResult key={block.id} block={block} category={category} onOther={() => go("words")} />
        ) : (
          <>
            <Want key={category.id} category={category} further={step === "words"} onFurther={() => go("words")} onOther={() => go("start")} />
            {step === "words" && <Words category={category} onResult={() => go("result")} />}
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
