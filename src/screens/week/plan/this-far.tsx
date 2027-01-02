"use client";

import { useEffect, useRef } from "react";
import { Lit } from "@/components/shared/lit";
import { isStill } from "@/components/shared/motion";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { colorOf, findCategory, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day } from "@/lib/data/types";
import { cut } from "../hours/moves";
import { LIGHT_ON_TOP } from "./driving-force";
import { join, neverHadADay, resultsOf } from "./week-results";
import { weekWords } from "./which-week";

const FEW = 4;

/** The week's Results with their why, above the thoughts that are left. Each one that's made lands here, in the light. */
export function ThisFar({ week }: { week: Day }) {
  const data = useData();
  const now = useToday();
  const results = resultsOf(data, week).filter((block) => !block.achievedOn);
  const behind = neverHadADay(data, week);
  const when = weekWords(week, now);
  useArrival(results);
  const actions = results.reduce((sum, block) => sum + block.actions.length, 0);
  if (!results.length && !behind.length) return null;
  return (
    <div className="mb-12">
      {results.length > 0 && (
        <Lit up={0.75} className={`${colorOf(data, results.at(-1)?.categoryId)} settle ${LIGHT_ON_TOP} px-5 pt-28 pb-7 md:px-12 md:pt-10 md:pb-11`}>
          <h3 className="text-label">Your Results for {when}</h3>
          <ul aria-label={`Results for ${when}`} className={`mt-4 flex flex-col md:max-w-[66%] ${results.length > FEW ? "gap-4" : "gap-6"}`}>
            {results.map((block) => (
              <Landed key={block.id} block={block} big={results.length <= FEW} />
            ))}
          </ul>
          {/* The course's own reason for doing this: a few Results are easier to hold than all those actions */}
          {actions > results.length && results.length > 1 && (
            <p className="mt-7 text-label text-pretty">
              {actions} things to do, really {results.length} Results.
            </p>
          )}
        </Lit>
      )}
      {behind.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="min-w-0 flex-1 basis-64 text-label text-pretty wrap-anywhere text-muted">
            <span className="text-ink">{cut(nameOfBlock(behind[0]), 80)}</span>
            {behind.length > 1 && ` and ${behind.length - 1} more`} {behind.length > 1 ? "aren't" : "isn't"} in {when} yet.
          </p>
          <Button size="sm" variant="secondary" onClick={() => update((draft) => behind.forEach((block) => join(draft, week, block.id)), `Part of ${when} now`)}>
            {behind.length > 1 ? "Bring them along" : "Bring it along"}
          </Button>
        </div>
      )}
    </div>
  );
}

function Landed({ block, big }: { block: Block; big: boolean }) {
  const data = useData();
  const ui = useUi();
  const category = findCategory(data, block.categoryId);
  return (
    <li id={`result-${block.id}`} className={`${colorOf(data, block.categoryId)} landed scroll-my-28`}>
      <button type="button" onClick={() => ui.openResult(block.id)} className="press -m-2 block w-[calc(100%+1rem)] cursor-pointer rounded-control p-2 text-left hover:bg-white/10">
        <span dir="auto" className={`block font-medium tracking-tight text-pretty wrap-anywhere ${big ? "text-heading md:text-[26px] md:leading-[33px]" : "text-title"}`}>{nameOfBlock(block)}</span>
        <span dir="auto" className={`mt-1 block text-pretty wrap-anywhere ${big ? "text-body" : "text-label"}`}>{block.purpose || "Why is it a must? Open it and say so."}</span>
        {category && (
          <span className="mt-1.5 flex items-center gap-1.5 text-caption">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-life-glow" />
            <span className="truncate">{category.name || "A category without a name"}</span>
          </span>
        )}
      </button>
    </li>
  );
}

/** When a Result joins while someone is here, they see it land, and the focus goes to it */
function useArrival(results: Block[]) {
  const known = useRef<Set<string> | null>(null);
  const ids = results.map((block) => block.id).join("|");
  useEffect(() => {
    const all = ids ? ids.split("|") : [];
    const before = known.current;
    known.current = new Set(all);
    const made = before && all.find((id) => !before.has(id));
    if (!made) return;
    const li = document.getElementById(`result-${made}`);
    li?.scrollIntoView({ block: "center", behavior: isStill() ? "instant" : "smooth" });
    // After the sheet it was made in has given the focus back
    const timer = window.setTimeout(() => li?.querySelector("button")?.focus({ preventScroll: true }), 40);
    return () => window.clearTimeout(timer);
  }, [ids]);
}
