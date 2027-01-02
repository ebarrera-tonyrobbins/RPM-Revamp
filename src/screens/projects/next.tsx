"use client";

import type { ReactNode } from "react";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { giveTime, moveSlot, rest } from "@/lib/data/actions";
import { newId } from "@/lib/data/make";
import { minutesOf, mustsOf, nameOfBlock } from "@/lib/data/select";
import { quietly, update, useData } from "@/lib/data/store";
import type { Block, Data, Day, Project, Slot } from "@/lib/data/types";
import { duration } from "@/lib/dates";
import { whenToCheck } from "@/screens/leverage/handoffs";
import { nextFree, whenWords } from "@/screens/result/block-time";
import { isOpen, nextAction, nextStep, skipKey, type Step } from "./data/read";
import { capital, nextLine, when, whoHas } from "./words";
import { once } from "@/components/shared/once";

/** As long as the musts take that are still the person's own, in half hours, from half an hour to two hours. An hour when nobody knows yet. */
const goodLength = (block: Block) => {
  const musts = minutesOf(mustsOf(block).filter(isOpen));
  return musts ? Math.min(Math.max(Math.ceil(musts / 30) * 30, 30), 120) : 60;
};
/** The first time that's free for a Result. Time that lost its day keeps its length. */
export const freeFor = (data: Data, block: Block, now: Day, waiting: Slot | null = null) => {
  const length = waiting?.length ?? goodLength(block);
  return { length, free: nextFree(data, now, length) };
};
/** What the time dialog starts with: time that's waiting for a day, or new time that isn't saved yet */
export const slotFor = (data: Data, block: Block, now: Day, waiting: Slot | null = null): Slot => {
  if (waiting) return waiting;
  const { free, length } = freeFor(data, block, now);
  return { id: newId(), kind: "block", blockId: block.id, title: "", day: free?.day ?? now, start: free?.start ?? null, length };
};

/** Some steps happen on the page itself, right where the words go */
const ON_THE_PAGE = ["why", "empty", "gather", "name"];

/** The next thing that would move a project, and one way to do it. It sits on the light, under what it's all for. */
export function Next({ project, step: given, onReach, onStar, onOpen }: { project: Project; step?: Step; onReach?: () => void; onStar?: () => void; /** From the list of projects, this leads to its page */ onOpen?: () => void }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const step = given ?? nextStep(data, project, now);
  const line = nextLine(data, project, now);
  if (!onOpen && ON_THE_PAGE.includes(step.kind)) return null;
  const skip = (kind: "star" | "musts") => quietly((draft) => void draft.seen.push(skipKey(kind, project.id)));

  if (step.kind === "time") {
    const { free, length } = freeFor(data, step.block, now, step.waiting);
    const give = () =>
      update(
        (draft) => {
          if (step.waiting) moveSlot(draft, step.waiting.id, free!);
          else giveTime(draft, step.block.id, free!.day, length, free!.start);
        },
        `Time set for ${whenWords(free!.day, free!.start)}`,
      );
    return (
      <Shell title={nameOfBlock(step.block)} about={step.waiting ? "It needs a new day." : "It needs time."} onTitle={() => ui.openResult(step.block.id)}>
        {free && <Button size="lg" onClick={once(give)}>{`${capital(whenWords(free.day, free.start))}, ${duration(length)}`}</Button>}
        {onOpen && free ? (
          <Button variant="ghost" onClick={onOpen}>
            Open the project
          </Button>
        ) : (
          <Button size={free ? undefined : "lg"} variant={free ? "ghost" : "primary"} onClick={() => ui.openTime({ day: free?.day ?? now, start: free?.start ?? null, slot: slotFor(data, step.block, now, step.waiting) })}>
            {free ? "Another time" : "Choose a time"}
          </Button>
        )}
      </Shell>
    );
  }
  if (step.kind === "result") {
    const action = nextAction(step.block);
    return (
      <Shell title={nameOfBlock(step.block)} about={[step.slot && `${capital(when(step.slot))}.`, action && `It starts with: ${action.text}`].filter(Boolean).join(" ")} onTitle={() => ui.openResult(step.block.id)}>
        <Button size="lg" onClick={onOpen ?? (() => ui.openResult(step.block.id))}>
          {onOpen ? "Open the project" : "Open this Result"}
        </Button>
      </Shell>
    );
  }
  if (step.kind === "with") {
    const [first] = step.handoffs;
    const who = whoHas(data, step.handoffs);
    return (
      <Shell title={nameOfBlock(step.block)} about={`${first.actionId ? `What's left is with ${who}` : `${who} has it`}. ${whenToCheck(first, now)}.`} onTitle={() => ui.openResult(step.block.id)}>
        <Button size="lg" onClick={() => ui.openHandoff({ blockId: step.block.id, actionId: first.actionId, handoffId: first.id })}>
          See how it&apos;s going
        </Button>
        {onOpen && (
          <Button variant="ghost" onClick={onOpen}>
            Open the project
          </Button>
        )}
      </Shell>
    );
  }
  if (onOpen)
    return (
      <Shell title={line.lead}>
        <Button size="lg" onClick={onOpen}>
          Go on
        </Button>
      </Shell>
    );
  if (step.kind === "star")
    return (
      <Shell title="Which Results can't it do without?" about="Star them. If time gets short, those are the ones you keep.">
        <Button size="lg" onClick={onStar}>
          Star them
        </Button>
        <Button variant="ghost" onClick={() => skip("star")}>
          Not now
        </Button>
      </Shell>
    );
  if (step.kind === "aside")
    return (
      <Shell title={nameOfBlock(step.block)} about="It's set aside, like everything else in this project.">
        <Button size="lg" onClick={() => update((draft) => rest(draft, step.block.id, false), "Back in play")}>
          Bring it back
        </Button>
      </Shell>
    );
  if (step.kind === "reach")
    return (
      <Shell title={step.all ? "Everything it needed is reached." : "Every must is reached."} about="Do you have what you were after?">
        <Button size="lg" onClick={onReach}>
          Yes, I got it
        </Button>
        {!step.all && (
          <Button variant="ghost" onClick={() => skip("musts")}>
            Not yet
          </Button>
        )}
      </Shell>
    );
  return null;
}

export function Shell({ title, about, onTitle, children }: { title: string; about?: string; onTitle?: () => void; children: ReactNode }) {
  const words = <span dir="auto" className="line-clamp-3">{title}</span>;
  return (
    <section aria-label="Next" className="mt-6 border-t border-white/25 pt-4 md:mt-7">
      <h3 className="text-label">Next</h3>
      <div className="mt-1 text-title font-medium text-pretty wrap-anywhere">
        {onTitle ? (
          <button type="button" onClick={onTitle} className="press -mx-2 thumb:-my-2.5 thumb:py-2.5 cursor-pointer rounded-small px-2 text-left hover:bg-white/10">
            {words}
          </button>
        ) : (
          words
        )}
      </div>
      {about && <p className="mt-0.5 line-clamp-3 text-label text-pretty wrap-anywhere">{about}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">{children}</div>
    </section>
  );
}
