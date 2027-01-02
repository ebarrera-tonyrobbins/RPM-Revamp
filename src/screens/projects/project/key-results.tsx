"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/shared/icon";
import { useSettle } from "@/components/shared/motion";
import { ResultRow } from "@/components/shared/result-row";
import { SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useDrag } from "@/components/shared/use-drag";
import { Button } from "@/components/ui/button";
import { rest } from "@/lib/data/actions";
import { nameOfBlock, openBlocks } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Project } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { Fold } from "@/components/shared/fold";
import { useKept } from "@/screens/today/bits";
import { addResult, joinProject, placeAt } from "../data/changes";
import { partsOf } from "../data/read";
import { KeyResult } from "./key-result";

const INLINE = 3;

/** The few Results a project needs: in order, the ones it can't do without starred, each with its time */
export function KeyResults({ project, shaping, starring, adding, onAdding }: { project: Project; shaping: string | null; starring: boolean; adding: boolean; onAdding: (on: boolean) => void }) {
  const data = useData();
  const box = useRef<HTMLDivElement>(null);
  const { open, aside, reached } = partsOf(data, project, shaping);
  const ids = open.map((block) => block.id);
  const land = useSettle(box, ids.join());
  const [known] = useState(() => new Set(ids));

  const place = (id: string, at: number) => update((draft) => placeAt(draft, ids, id, at));
  const { drag, handle } = useDrag({
    onDrop: (at) => {
      land(at);
      const to = ids.indexOf(at.over ?? "");
      if (to >= 0 && at.over !== at.id) place(at.id, to);
    },
  });
  const nudge = (e: KeyboardEvent, id: string) => {
    const at = ids.indexOf(id);
    const to = e.key === "ArrowUp" ? at - 1 : e.key === "ArrowDown" ? at + 1 : -1;
    if (to < 0 || to >= ids.length) return;
    e.preventDefault();
    place(id, to);
  };
  const quiet = reached.length + aside.length;
  const rows = (
    <>
      {reached.map((block) => (
        <Quiet key={block.id} block={block} />
      ))}
      {aside.map((block) => (
        <Quiet key={block.id} block={block} />
      ))}
    </>
  );

  return (
    <section id={`key-results-${project.id}`} className="scroll-mt-24">
      <SectionTitle>
        Key Results <Tip id="project" />
      </SectionTitle>
      {open.length > 1 && !open.some((block) => block.must) && <p className="text-label text-pretty text-muted">What has to be true for you to get there. Star the ones it can&apos;t do without.</p>}
      <div ref={box}>
        <ol aria-label="Key Results, in order" className="mt-2">
          {open.map((block, i) => (
            <KeyResult
              key={block.id}
              block={block}
              fresh={!known.has(block.id)}
              starring={starring}
              first={i === 0}
              last={i === open.length - 1}
              grip={handle(block.id)}
              drag={drag?.id === block.id ? drag : null}
              onKey={(e) => nudge(e, block.id)}
              onMove={(by) => place(block.id, i + by)}
            />
          ))}
        </ol>
      </div>
      <p id="key-keys" hidden>
        Up and down arrows change the order.
      </p>
      <Add project={project} adding={adding} onAdding={onAdding} />
      {quiet > 0 && (quiet <= INLINE ? <ul className="mt-5 flex flex-col gap-5">{rows}</ul> : (
        <div className="mt-3">
          <Fold label={[reached.length && `Reached, ${reached.length}`, aside.length && `Set aside, ${aside.length}`].filter(Boolean).join(". ")}>
            <ul className="flex flex-col gap-5 pb-2">{rows}</ul>
          </Fold>
        </div>
      ))}
    </section>
  );
}

/** Reached, or set aside. Still part of it, and no longer asking for anything. */
function Quiet({ block }: { block: Block }) {
  const reached = block.achievedOn;
  return (
    <li className="flex gap-4 md:gap-5">
      <span className="flex w-4 shrink-0 justify-center pt-1 text-life-ink">
        <Icon name={reached ? "check" : "rest"} />
      </span>
      <div className="min-w-0 flex-1">
        <ResultRow
          block={block}
          aside={
            !reached && (
              <Button size="sm" variant="secondary" aria-label={`Bring back ${nameOfBlock(block)}`} onClick={() => update((draft) => rest(draft, block.id, false), "Back in play")}>
                Bring back
              </Button>
            )
          }
        >
          <span>{reached ? `Got it ${inSentence(reached)}` : "Set aside"}</span>
        </ResultRow>
      </div>
    </li>
  );
}

const QUIET = "press -mx-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink";

/** One more Result, written or brought in. Enter keeps it, and the field is ready for the next. */
function Add({ project, adding, onAdding }: { project: Project; adding: boolean; onAdding: (on: boolean) => void }) {
  const data = useData();
  const [text, setText] = useKept(`result-${project.id}`);
  const [bringing, setBringing] = useState(false);
  const others = openBlocks(data).filter((block) => !block.projectId && block.result.trim());
  const writing = adding || Boolean(text);
  return (
    <div className="mt-1">
      {writing && (
        <form
          className="flex min-h-13 items-center gap-2.5 border-b border-line-strong focus-within:border-ink"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            update((draft) => void addResult(draft, project.id, text.trim()));
            setText("");
          }}
          onBlur={(e) => !text.trim() && !e.currentTarget.contains(e.relatedTarget) && onAdding(false)}
          onKeyDown={(e) => e.key === "Escape" && !text && onAdding(false)}
        >
          <Icon name="plus" className="text-muted" />
          <input dir="auto" autoFocus aria-label="Add a Result" placeholder="What has to be true?" value={text} enterKeyHint="done" autoComplete="off" onChange={(e) => setText(e.target.value)} className="h-13 min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-(--aui-placeholder)" />
          {text.trim() && (
            <Button type="submit" size="sm" variant="secondary">
              Add
            </Button>
          )}
        </form>
      )}
      <div className="flex flex-wrap gap-x-7 pt-1">
        {!writing && (
          <button type="button" onClick={() => onAdding(true)} className={QUIET}>
            <Icon name="plus" size={14} />
            Add a Result
          </button>
        )}
        {others.length > 0 && (
          <button type="button" aria-expanded={bringing} onClick={() => setBringing(!bringing)} className={QUIET}>
            Bring in one you have
            <Icon name="down" size={12} className={`transition-transform duration-200 ${bringing ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>
      {bringing && others.length > 0 && (
        <ul aria-label="Results you already have" className="settle flex flex-col gap-6 pt-3 pb-2">
          {others.map((block) => (
            <li key={block.id}>
              <ResultRow
                block={block}
                aside={
                  <Button size="sm" variant="secondary" aria-label={`Bring ${nameOfBlock(block)} into the project`} onClick={() => update((draft) => joinProject(draft, project.id, block.id), "Part of the project now")}>
                    Bring in
                  </Button>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
