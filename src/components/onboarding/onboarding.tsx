"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { groupThoughts, splitThoughts, type Action, type Block, type Category, type Chunk } from "@/lib/rpm";
import { Overview } from "./overview";
import { AreaStep, CaptureStep, GroupStep, MustStep, ResultStep, WantStep, Welcome } from "./steps";

export type Step = "welcome" | "area" | "want" | "capture" | "groups" | "result" | "musts" | "overview";

const ORDER: Step[] = ["area", "want", "capture", "groups", "result", "musts"];
const EMPTY: Category = { name: "", want: "", why: "" };

export function Onboarding() {
  const [step, setStep] = useState<Step>("welcome");
  const [category, setCategory] = useState<Category>(EMPTY);
  const [thoughts, setThoughts] = useState("");
  /** The text the current groups came from, so going back and forth keeps any changes */
  const [grouped, setGrouped] = useState("");
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [draft, setDraft] = useState<Block | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const nextId = useRef(0);
  const makeAction = (text: string): Action => ({ id: `a${nextId.current++}`, text, must: false });

  // Each screen starts at the top, with its question announced to screen readers
  const main = useRef<HTMLElement>(null);
  const shown = useRef<Step>("welcome");
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    window.scrollTo(0, 0);
    main.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  const group = () => {
    if (thoughts !== grouped) {
      setChunks(groupThoughts(splitThoughts(thoughts).map(makeAction)));
      setGrouped(thoughts);
      setDraft(null);
    }
    setStep("groups");
  };

  const moveThoughts = (next: Chunk[]) => {
    setChunks(next);
    setDraft(null);
  };

  const start = (chunk: Chunk) => {
    if (draft?.id !== chunk.id) {
      setDraft({ id: chunk.id, title: chunk.title, result: "", purpose: "", actions: chunk.items, blockTime: null });
    }
    setStep("result");
  };

  /** Goes to the overview. A draft with a Result becomes a block, and its group stops waiting. */
  const finish = () => {
    if (draft?.result.trim()) {
      const left = chunks.filter((chunk) => chunk.id !== draft.id);
      const text = left.flatMap((chunk) => chunk.items.map((item) => item.text)).join("\n");
      // Two blocks can come from groups with the same name, so a saved block gets its own id
      setBlocks([...blocks, { ...draft, id: `b${nextId.current++}` }]);
      setChunks(left);
      setThoughts(text);
      setGrouped(text);
      setDraft(null);
    }
    setStep("overview");
  };

  const resume = () => {
    if (draft) setStep("result");
    else if (chunks.length) setStep("groups");
    else if (thoughts.trim()) setStep("capture");
    else if (category.name) setStep("want");
    else setStep("area");
  };

  if (step === "overview") {
    return (
      <Overview
        ref={main}
        category={category}
        blocks={blocks}
        chunks={chunks}
        started={Boolean(category.name || thoughts.trim())}
        onResume={resume}
        onCapture={() => setStep("capture")}
        onStart={start}
        onBlockTime={(id, blockTime) => setBlocks(blocks.map((block) => (block.id === id ? { ...block, blockTime } : block)))}
      />
    );
  }

  if (step === "welcome") {
    return <Welcome ref={main} onStart={() => setStep("area")} onSkip={() => setStep("overview")} />;
  }

  const at = ORDER.indexOf(step);
  // After the first plan, Capture is opened from the overview, so Back returns there
  const back = () => setStep(step === "capture" && blocks.length ? "overview" : at === 0 ? "welcome" : ORDER[at - 1]);

  let screen: ReactNode;
  if (step === "area") {
    screen = (
      <AreaStep
        value={category.name}
        onChange={(name) => setCategory(name === category.name ? category : { ...EMPTY, name })}
        onNext={() => setStep("want")}
      />
    );
  } else if (step === "want") {
    screen = <WantStep category={category} onChange={setCategory} onNext={() => setStep("capture")} />;
  } else if (step === "capture") {
    screen = <CaptureStep value={thoughts} onChange={setThoughts} onNext={group} />;
  } else if (step === "groups") {
    screen = <GroupStep chunks={chunks} onChange={moveThoughts} onStart={start} />;
  } else if (draft && step === "result") {
    screen = <ResultStep draft={draft} onChange={setDraft} onNext={() => setStep("musts")} />;
  } else if (draft) {
    screen = <MustStep draft={draft} onChange={setDraft} makeAction={makeAction} onNext={finish} />;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Button variant="ghost" onClick={back}>
          Back
        </Button>
        <div
          role="progressbar"
          aria-label="Your first plan"
          aria-valuemin={1}
          aria-valuemax={ORDER.length}
          aria-valuenow={at + 1}
          aria-valuetext={`Step ${at + 1} of ${ORDER.length}`}
          className="flex w-full max-w-48 gap-1"
        >
          {ORDER.map((name, i) => (
            <span key={name} className={`h-1 flex-1 rounded-full ${i <= at ? "bg-ink" : "bg-line"}`} />
          ))}
        </div>
        <Button variant="ghost" onClick={finish}>
          Skip
        </Button>
      </header>
      <main ref={main} className="flex flex-1 flex-col px-4 pt-8 pb-12 sm:px-6 sm:pt-16">
        {screen}
      </main>
    </div>
  );
}
