"use client";

import { useState } from "react";
import { Star } from "@/components/shared/icon";
import { Lit } from "@/components/shared/lit";
import { InlineText } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { findBlock } from "@/lib/data/select";
import { update } from "@/lib/data/store";
import { useAct } from "@/screens/search/use-act";
import type { Example } from "./example";

/** Their own words as the example, and the one thing to do with them. The why and the vision can be written right here. */
export function ExampleLight({ example: fresh }: { example: Example }) {
  const act = useAct();
  // What they're writing in stays, also when another Result would now be the better example
  const [kept] = useState(fresh.write);
  const sameBlock = kept && fresh.write && "block" in kept && "block" in fresh.write ? kept.block === fresh.write.block : true;
  const [first] = useState(fresh);
  const example = sameBlock ? fresh : first;
  const { says, color, words, why, lines, write, todo } = example;
  return (
    <div className={color}>
      <Lit up={example.invented ? 0.35 : 0.6} aria-label={says} className="px-5 pt-5 pb-7 md:px-10 md:pt-8 md:pb-10">
        {/* On a phone the light is beside it */}
        <p className="text-label text-pretty max-md:max-w-[45%]">{says}</p>
        <div className="mt-24 md:mt-5 md:max-w-[62%]">
          {write ? <Writing write={write} words={words} why={why ?? ""} /> : <Words words={words} why={why} />}
          {lines && (
            <ul className="mt-5 flex flex-col gap-2.5">
              {lines.map((line) => (
                <li key={line.text} className="flex gap-2.5">
                  {lines.some((one) => one.star) && (
                    <span className="mt-1 w-4 shrink-0">
                      {line.star && <Star filled />}
                      {line.star && <span className="sr-only">A must:</span>}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span dir="auto" className="line-clamp-2 text-body text-pretty wrap-anywhere">{line.text}</span>
                    {line.sub && <span className="mt-0.5 line-clamp-2 text-label text-pretty wrap-anywhere">{line.sub}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Button size="lg" className="mt-8!" onClick={() => act(todo.act)}>
            {todo.label}
          </Button>
        </div>
      </Lit>
    </div>
  );
}

const big = (words: string) => `font-medium tracking-tight text-pretty wrap-anywhere ${words.length > 90 ? "text-heading" : "text-result"}`;

const Words = ({ words, why }: { words: string; why?: string }) => (
  <>
    <p dir="auto" className={`line-clamp-5 ${big(words)}`}>{words}</p>
    {why && <p dir="auto" className="mt-3 line-clamp-4 text-title text-pretty wrap-anywhere">{why}</p>}
  </>
);

function Writing({ write, words, why }: { write: NonNullable<Example["write"]>; words: string; why: string }) {
  if ("block" in write)
    return (
      <>
        <p dir="auto" className={`line-clamp-5 ${big(words)}`}>{words}</p>
        <div className="mt-3">
          <InlineText label="Purpose: why is it a must?" placeholder="Why is it a must? Who is it for?" value={why} className="text-title" onChange={(text) => update((draft) => void (findBlock(draft, write.block)!.purpose = text), { merge: `purpose-${write.block}` })} />
        </div>
      </>
    );
  return (
    <>
      <div className={big(words)}>
        <InlineText lines label="My vision" placeholder="What do I want my life to be like?" value={words} onChange={(text) => update((draft) => void (draft.vision = text), { merge: "life-vision" })} onDone={() => document.getElementById("learn-why")?.focus()} />
      </div>
      <div className="mt-3">
        <InlineText lines id="learn-why" label="My purpose" placeholder="Why do I want that?" value={why} className="text-title" onChange={(text) => update((draft) => void (draft.purpose = text), { merge: "life-purpose" })} />
      </div>
    </>
  );
}
