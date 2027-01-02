"use client";

import { Lit } from "@/components/shared/lit";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import type { Example } from "./example";

/** The whole method in one look: three questions, answered in their own words */
export function Questions({ example }: { example: Example }) {
  const ui = useUi();
  const asks = [
    { ask: "What do I really want?", text: example.words, look: "text-result font-medium tracking-tight line-clamp-4" },
    { ask: "Why is it a must?", text: example.why, look: "text-heading line-clamp-4" },
    { ask: "What could get me there?", text: example.lines?.map((line) => (
        <span dir="auto" key={line.text} className="line-clamp-2 not-first:mt-0.5">
          {line.text}
        </span>
      )), look: "text-title" },
  ];
  return (
    <div className={example.color}>
      <Lit up={0.6} aria-label={example.says} className="px-5 pt-5 pb-7 md:px-10 md:pt-9 md:pb-10">
        <p className="text-caption text-pretty max-md:max-w-[45%]">{example.says}</p>
        <dl className="mt-24 flex flex-col gap-6 md:mt-6 md:max-w-[62%]">
          {asks.map(
            ({ ask, text, look }) =>
              text && (
                <div key={ask}>
                  <dt className="text-label">{ask}</dt>
                  <dd dir="auto" className={`mt-1 text-pretty wrap-anywhere ${look}`}>{text}</dd>
                </div>
              ),
          )}
        </dl>
        <div className="mt-8 flex flex-wrap gap-2">
          <Button size="lg" onClick={() => ui.go("/learn/three-questions")}>
            Why in this order
          </Button>
        </div>
      </Lit>
    </div>
  );
}
