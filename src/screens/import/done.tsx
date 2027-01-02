"use client";

import { useState } from "react";
import { Lit } from "@/components/shared/lit";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { nameOfBlock } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Block, Category, Data } from "@/lib/data/types";
import { stillHere, type ImportRecord } from "@/lib/transfer";
import { TakeOut } from "./before";
import { big, listed, many } from "./words";

/** A phone shows fewer, so the next step is in view */
const SHOWN = 6;
const ON_PHONE = 4;

/** What came, by the part of life it belongs to. Ones with something to choose for the week come first. */
function partsOf(data: Data, record: ImportRecord) {
  const came = stillHere(data, record);
  const blocks = came.flatMap(({ kind, one }) => (kind === "blocks" ? [one as Block] : []));
  const open = blocks.filter((block) => !block.achievedOn && !block.resting && block.result.trim());
  const ids = new Set([...came.flatMap(({ one }) => ("categoryId" in one ? [one.categoryId] : [])), ...came.flatMap(({ kind, one }) => (kind === "categories" ? [one.id] : [])), ...Object.values(record.joined ?? {})]);
  const parts = data.categories.filter((one) => ids.has(one.id) && !one.archived).map((category: Category) => ({ category, block: open.find((block) => block.categoryId === category.id) }));
  return { parts: parts.sort((a, b) => Number(Boolean(b.block)) - Number(Boolean(a.block))), open, aside: blocks.filter((block) => block.resting).length, wins: came.filter(({ kind }) => kind === "wins").length + blocks.filter((block) => block.achievedOn).length };
}

/** It's in. Their own life, in their own words, and one thing to do next. */
export function Done({ record, onOut }: { record: ImportRecord; onOut: () => void }) {
  const data = useData();
  const ui = useUi();
  const [asked, setAsked] = useState(false);
  const { parts, aside, wins } = partsOf(data, record);
  const name = data.settings.name.trim();
  const shown = parts.slice(0, SHOWN);
  const more = listed([wins > 0 && `${many(wins, "win is", "wins are")} in your Journal`, aside > 0 && `${many(aside, "older Result is", "older Results are")} set aside in This Week`]);
  return (
    <main id="main" className="phone-end mx-auto w-full max-w-[52rem] px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-20 md:px-8 md:pt-10">
      <Lit up={0.85} className="life-dusk bloom flex min-h-[min(38rem,76dvh)] flex-col px-5 pt-6 pb-8 md:px-12 md:pt-12 md:pb-12">
        <div className="mt-auto pt-32 md:max-w-[62%] md:pt-0">
          <h1 className="settle text-display font-medium tracking-tight text-balance" style={{ animationDelay: "300ms" }}>
            {name ? `Your plans are here, ${name}.` : "Your plans are here."}
          </h1>
          <ul className="mt-7 flex flex-col gap-4 md:mt-8 md:gap-5">
            {shown.map(({ category, block }, i) => (
              <li key={category.id} className={`life-${category.color} settle flex gap-3.5 ${i >= ON_PHONE ? "max-md:hidden" : ""}`} style={{ animationDelay: `${450 + i * 110}ms` }}>
                <span aria-hidden="true" className="mt-[7px] size-2.5 shrink-0 rounded-full bg-life-glow md:mt-2.5" />
                <div className="min-w-0">
                  <h2 dir="auto" className="text-title font-medium tracking-tight text-pretty wrap-anywhere md:text-heading">{category.name || "A category without a name"}</h2>
                  {(block || category.vision) && <p className="mt-0.5 line-clamp-3 text-label text-pretty wrap-anywhere md:text-body">{block ? nameOfBlock(block) : category.vision}</p>}
                  {block?.purpose.trim() && <p dir="auto" className="line-clamp-2 text-label text-pretty wrap-anywhere text-white/80">{block.purpose}</p>}
                </div>
              </li>
            ))}
          </ul>
          {[
            { rest: parts.length - ON_PHONE, on: "md:hidden" },
            { rest: parts.length - SHOWN, on: "max-md:hidden" },
          ].map(
            ({ rest, on }) =>
              rest > 0 && (
                <p key={on} className={`settle mt-4 pl-6 text-label md:text-body ${on}`} style={{ animationDelay: "1000ms" }}>
                  And {many(rest, "more category", "more categories")}.
                </p>
              ),
          )}
          <div className="settle mt-8 flex gap-2 max-md:flex-col md:mt-10" style={{ animationDelay: "1000ms" }}>
            <Button size="lg" autoFocus onClick={() => ui.go("/week/plan")}>
              Plan my week
            </Button>
            <Button size="lg" variant="ghost" onClick={() => ui.go("/life")}>
              See my life
            </Button>
          </div>
        </div>
      </Lit>
      <div className="settle mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1" style={{ animationDelay: "1100ms" }}>
        <p className="text-label text-pretty text-muted">{more && `${big(more)}.`}</p>
        <Button size="sm" variant="ghost" className="-mx-3!" onClick={() => setAsked(true)}>
          Take it out again
        </Button>
      </div>
      {asked && <TakeOut record={record} onClose={() => setAsked(false)} onDone={onOut} />}
    </main>
  );
}
