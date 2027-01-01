"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Atmosphere } from "@/components/app/atmosphere";
import { Button } from "@/components/ui/button";
import { LIFE_AREAS, groupThoughts, newAction, newBlock, newId, splitThoughts, type Block, type Chunk, type Focus } from "@/lib/rpm";
import { emptyData, type Data } from "@/lib/sample";
import { AreaStep, CaptureStep, GroupStep, MustStep, ResultStep, WantStep, Welcome } from "./steps";

export type Step = "welcome" | "area" | "want" | "capture" | "groups" | "result" | "musts";

const ORDER: Step[] = ["area", "want", "capture", "groups", "result", "musts"];
/** The quiet line on each ticket stub */
const NOTES: Record<Step, string> = {
  welcome: "",
  area: "You can add the rest of your life later.",
  want: "There is no wrong answer. Only an honest one.",
  capture: "Nothing gets lost. It all waits for you here.",
  groups: "Fewer things than it felt like.",
  result: "The reason is what will carry you on a hard day.",
  musts: "Get these, and the rest can wait.",
};
const EMPTY: Focus = { name: "", want: "", why: "" };

/** First run. It ends in the app, with the first Result and everything else that was captured. */
export function Onboarding({ onDone, onCancel }: { onDone: (data: Data) => void; onCancel: () => void }) {
  const [step, setStep] = useState<Step>("welcome");
  const [category, setCategory] = useState<Focus>(EMPTY);
  const [thoughts, setThoughts] = useState("");
  /** The text the current groups came from, so going back and forth keeps any changes */
  const [grouped, setGrouped] = useState("");
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [draft, setDraft] = useState<Block | null>(null);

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
      setChunks(groupThoughts(splitThoughts(thoughts).map((text) => newAction(text))));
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
      setDraft(newBlock({ id: chunk.id, actions: chunk.items }));
    }
    setStep("result");
  };

  const color = LIFE_AREAS.find((area) => area.name === category.name)?.color ?? "coral";

  const finish = () => {
    const data = emptyData();
    if (category.name.trim()) {
      const work = category.name === "Career" || category.name === "Business";
      data.categories.push({
        id: newId(),
        name: category.name.trim(),
        color,
        area: work ? "Professional" : "Personal",
        vision: category.want.trim(),
        purpose: category.why.trim(),
        roles: "",
        oneYear: "",
        ninetyDays: "",
      });
    }
    const made = draft?.result.trim() ? draft : null;
    if (made) {
      const id = newId();
      data.blocks.push({ ...made, id, categoryId: data.categories[0]?.id ?? "" });
      data.thrive.push(id);
    }
    const left =
      thoughts === grouped ? chunks.filter((chunk) => chunk.id !== made?.id).flatMap((chunk) => chunk.items.map((item) => item.text)) : splitThoughts(thoughts);
    data.thoughts = left.map((text) => ({ id: newId(), text, day: null }));
    onDone(data);
  };

  if (step === "welcome") {
    return <Welcome ref={main} onStart={() => setStep("area")} onSkip={finish} onCancel={onCancel} />;
  }

  const at = ORDER.indexOf(step);
  const back = () => setStep(at === 0 ? "welcome" : ORDER[at - 1]);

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
    screen = <ResultStep title={draft.id} draft={draft} onChange={setDraft} onNext={() => setStep("musts")} />;
  } else if (draft) {
    screen = <MustStep draft={draft} onChange={setDraft} onNext={finish} />;
  }

  return (
    <div className={`relative isolate flex min-h-dvh flex-col field ${category.name ? `life-${color}` : "life-dusk"}`}>
      <Atmosphere up={(at + 1) / ORDER.length} />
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
            <span key={name} className={`h-1 flex-1 rounded-full ${i <= at ? "bg-white" : "bg-white/35"}`} />
          ))}
        </div>
        <Button variant="ghost" onClick={finish}>
          Skip
        </Button>
      </header>
      <main ref={main} className="flex flex-1 flex-col justify-center px-3 pt-4 pb-10 sm:px-6">
        <div className={`ticket mx-auto w-full ${step === "groups" ? "max-w-5xl" : "max-w-xl"}`}>
          <div className="px-5 py-7 sm:px-8 sm:py-9">{screen}</div>
          <p className="px-5 py-4 text-label text-muted sm:px-8">{NOTES[step]}</p>
        </div>
      </main>
    </div>
  );
}
