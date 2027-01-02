"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { ActionList } from "@/components/shared/action-list";
import { CategoryPicker } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { Lit } from "@/components/shared/lit";
import { InlineText, SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { IconButton } from "@/components/ui/icon-button";
import { achieve, removeBlock, reopen, rest } from "@/lib/data/actions";
import { closeness, colorOf, findBlock, findPerson, minutesOf, mustsOf, nameOfBlock } from "@/lib/data/select";
import { getData, quietly, update, useData } from "@/lib/data/store";
import type { Block } from "@/lib/data/types";
import { duration, fromDay, toDay } from "@/lib/dates";
import { soundsLikeTask } from "@/lib/grouping";
import { Ahead } from "./ahead";
import { BlockTime, onDay } from "./block-time";
import { More } from "./more";
import { Sheet } from "@/components/shared/sheet";

export type ResultSheetProps = { id: string; onClose: () => void };

const ROUND = "press float flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-subtle md:size-9";

/** A Result in full: what I want, why, and the menu of actions. Everything is changed where it's read, and saved as it's typed. */
export function ResultSheet({ id, onClose }: ResultSheetProps) {
  const data = useData();
  const ui = useUi();
  const field = useId();
  const block = findBlock(data, id);
  const [blank] = useState(!block?.result);
  useDropIfBlank(id);
  if (!block) return null;

  const set = (change: Partial<Block>, merge?: string) =>
    update(
      (draft) => {
        const found = findBlock(draft, id);
        if (found) Object.assign(found, change);
      },
      { merge: merge && `${merge}-${id}` },
    );
  const win = () => {
    update((draft) => achieve(draft, id));
    ui.celebrate(id);
    onClose();
  };
  const project = data.projects.find((one) => one.id === block.projectId);
  const handoff = data.handoffs.find((one) => one.blockId === id && one.actionId === null);

  return (
    <Sheet label={nameOfBlock(block)} onClose={onClose} focus={blank ? field : undefined} className={colorOf(data, block.categoryId)} footer={<Foot block={block} onWin={win} />}>
      <button type="button" aria-label="Close" title="Close" onClick={onClose} className={`${ROUND} absolute top-4 right-4 z-20 md:top-5 md:right-5`}>
        <Icon name="close" size={18} />
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Lit up={closeness(block)} className="rounded-none px-5 pt-4 pb-7 md:px-10 md:pt-5 md:pb-10">
          <div className="flex justify-end pr-13 md:pr-6">
            <More block={block} onClose={onClose} className={ROUND} />
          </div>
          <div className="flex flex-col pt-18 md:max-w-[62%] md:pt-2">
            <div className="mb-1 flex min-w-0">
              <CategoryPicker value={block.categoryId} onChange={(categoryId) => set({ categoryId })} allowNone />
            </div>
            <TheResult id={field} block={block} onChange={(result) => set({ result }, "result")} />
            <div className="mt-3 flex items-start gap-1">
              <div className="min-w-0 flex-1">
                <InlineText label="Purpose: why is it a must?" placeholder="Why is it a must?" value={block.purpose} onChange={(purpose) => set({ purpose }, "purpose")} className="text-title" />
              </div>
              {!block.purpose && <Tip id="purpose" />}
            </div>
            <div className="mt-5 flex items-start gap-1 text-label">
              {block.role && <span className="shrink-0 py-0.5">I&apos;m being</span>}
              <div className={`min-w-0 flex-1 ${block.role ? "pl-1.5" : ""}`}>
                <InlineText label="Who am I being?" placeholder="Who am I being?" value={block.role} onChange={(role) => set({ role }, "role")} className={block.role ? "font-medium" : ""} />
              </div>
            </div>
          </div>
        </Lit>

        <div className="flex flex-col gap-10 px-5 py-7 md:px-10 md:py-9">
          <section>
            <SectionTitle>
              Massive Action Plan <Tip id="plan" />
            </SectionTitle>
            <HowLong block={block} />
            <div className="mt-2">
              <ActionList block={block} />
            </div>
          </section>
          <Ahead block={block} />
          <BlockTime block={block} />
          <section aria-label="Details" className="flex flex-col">
            <Detail name="By when">
              <DatePicker size="sm" className="w-44" aria-label="By when" placeholder="No date" value={block.by ? fromDay(block.by) : null} onChange={(date) => set({ by: toDay(date) })} />
              {block.by && <IconButton size="sm" label="Take the date off" icon={<Icon name="close" size={14} />} onClick={() => set({ by: null })} />}
            </Detail>
            {project && (
              <Detail name="Part of">
                <button
                  type="button"
                  className="press min-h-11 min-w-0 cursor-pointer text-right text-label font-medium text-pretty wrap-anywhere text-life-ink underline-offset-4 hover:underline"
                  onClick={() => ui.go(`/projects/${project.id}`)}
                >
                  {project.result || "A project without a name"}
                </button>
              </Detail>
            )}
            {handoff && (
              <Detail name="Handed to">
                <button
                  type="button"
                  className="press min-h-11 min-w-0 cursor-pointer text-right text-label font-medium text-life-ink underline-offset-4 hover:underline"
                  onClick={() => ui.openHandoff({ blockId: id, actionId: null, handoffId: handoff.id })}
                >
                  {findPerson(data, handoff.personId)?.name ?? "Someone"}
                </button>
              </Detail>
            )}
          </section>
        </div>
      </div>
    </Sheet>
  );
}

/** The biggest words in the sheet. If they sound like an errand, it asks kindly what the errand would give. */
function TheResult({ id, block, onChange }: { id: string; block: Block; onChange: (result: string) => void }) {
  const { seen } = useData();
  const [writing, setWriting] = useState(!block.result);
  const key = `task-${block.id}`;
  const ask = !writing && !block.achievedOn && soundsLikeTask(block.result) && !seen.includes(key);
  return (
    <div>
      <div className="flex items-start gap-1">
        <h2 onFocus={() => setWriting(true)} onBlur={() => setWriting(false)} className="min-w-0 flex-1 text-result font-medium tracking-tight text-pretty">
          <InlineText id={id} label="Result: what do I really want?" placeholder="What do I really want?" value={block.result} onChange={onChange} />
        </h2>
        {!block.result && <Tip id="result" />}
      </div>
      {ask && (
        <p className="settle mt-2 flex items-start gap-2 text-label">
          <span className="py-1.5">That sounds like something to do. What would it give you?</span>
          <IconButton size="sm" label="Keep it as it is" icon={<Icon name="close" size={14} />} onClick={() => quietly((draft) => void draft.seen.push(key))} />
        </p>
      )}
    </div>
  );
}

/** Total time and total must time, the way the course adds them up (workbook page 73) */
function HowLong({ block }: { block: Block }) {
  if (!block.actions.length) return null;
  const musts = mustsOf(block);
  return (
    <p className="text-label text-pretty text-muted">
      {musts.length === block.actions.length
        ? `About ${duration(minutesOf(musts))}, and it's all musts.`
        : musts.length
          ? `The musts take about ${duration(minutesOf(musts))}. Everything together, ${duration(minutesOf(block.actions))}.`
          : `About ${duration(minutesOf(block.actions))} for everything. Star the few that matter most.`}
    </p>
  );
}

const Detail = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="flex min-h-14 items-center justify-between gap-4 border-t border-line py-1">
    <span className="shrink-0 text-label text-muted">{name}</span>
    <div className="flex min-w-0 items-center gap-1">{children}</div>
  </div>
);

/** The one main button, always in reach */
function Foot({ block, onWin }: { block: Block; onWin: () => void }) {
  if (block.achievedOn) {
    return (
      <>
        <p className="text-label">You got this {onDay(block.achievedOn)}.</p>
        <Button variant="secondary" onClick={() => update((draft) => reopen(draft, block.id), "Open again")}>
          Open it again
        </Button>
      </>
    );
  }
  if (!block.result.trim()) return <p className="text-label text-muted">Everything saves as you write.</p>;
  return (
    <>
      <p className="text-label text-muted max-md:hidden">{block.resting ? "Set aside, out of every plan." : ""}</p>
      <div className="flex gap-2 max-md:flex-1">
        {block.resting && (
          <Button size="lg" variant="secondary" onClick={() => update((draft) => rest(draft, block.id, false), "Back in play")}>
            Bring it back
          </Button>
        )}
        <Button size="lg" className="max-md:flex-1" icon={<Icon name="check" />} onClick={onWin}>
          I got this Result
        </Button>
      </div>
    </>
  );
}

/** A new Result that was opened and left without a word doesn't stay behind in the plans */
function useDropIfBlank(id: string) {
  useEffect(() => {
    let here = true;
    const drop = () => {
      const block = getData()?.blocks.find((one) => one.id === id);
      const blank = block && ![block.result, block.purpose, block.role, ...block.actions.map((action) => action.text)].some((text) => text.trim());
      if (!here && blank && !document.querySelector(".wide-sheet[open]")) quietly((draft) => removeBlock(draft, id));
    };
    return () => {
      here = false;
      window.setTimeout(drop);
    };
  }, [id]);
}
