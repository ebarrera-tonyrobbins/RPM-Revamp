"use client";

import { type Ref } from "react";
import { RpmBlock } from "@/components/rpm-block";
import { Button } from "@/components/ui/button";
import { CardFooter } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { EXAMPLE_BLOCK, type Block, type Category, type Chunk } from "@/lib/rpm";
import { WaitingGroup } from "./steps";

const TIMES = ["Tomorrow at 8:00 AM", "Tomorrow at 12:00 PM", "Tomorrow at 7:00 PM"];

const QUESTIONS = [
  ["What do I really want?", "Your Result. One clear thing you can tell you've reached."],
  ["Why is it a must?", "Your Purpose. The reason that keeps you going when it gets hard."],
  ["How do I get there?", "Your Massive Action Plan. Many options, with a few musts. You don't have to do them all."],
];

/** Where onboarding ends. It holds the finished plan and is not the Today screen, whose layout is still open. */
export function Overview({
  category,
  blocks,
  chunks,
  started,
  onResume,
  onCapture,
  onStart,
  onBlockTime,
  ref,
}: {
  category: Category;
  blocks: Block[];
  chunks: Chunk[];
  started: boolean;
  onResume: () => void;
  onCapture: () => void;
  onStart: (chunk: Chunk) => void;
  onBlockTime: (id: string, time: string) => void;
  ref: Ref<HTMLElement>;
}) {
  const planned = blocks.length > 0;
  const want = category.want.trim();
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <span className="text-label font-semibold">RPM</span>
        <div className="flex items-center gap-2">
          <Dialog
            title="How RPM works"
            description="Three questions, always in this order."
            trigger={<Button variant="ghost">How RPM works</Button>}
          >
            <dl className="flex flex-col gap-4">
              {QUESTIONS.map(([question, answer]) => (
                <div key={question}>
                  <dt className="text-title font-semibold text-ink">{question}</dt>
                  <dd className="text-body text-muted">{answer}</dd>
                </div>
              ))}
            </dl>
          </Dialog>
          <Button onClick={onCapture}>Capture</Button>
        </div>
      </header>
      <main ref={ref} className="mx-auto max-w-5xl px-4 pt-8 pb-24 sm:px-6 sm:pt-12">
        {want && <p className="mb-2 text-label text-muted">What I want most: {category.name.trim()}</p>}
        <h1 tabIndex={-1} className="text-result font-semibold tracking-tight text-balance outline-none wrap-anywhere">
          {want || "What do you want today?"}
        </h1>
        {want && category.why.trim() && <p className="mt-2 text-body text-muted wrap-anywhere">{category.why.trim()}</p>}

        {!planned && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-card border border-line bg-surface p-6">
            <div>
              <h2 className="text-title font-semibold">{started ? "Your plan is waiting" : "Make your first plan"}</h2>
              <p className="text-body text-muted">{started ? "Everything you wrote is saved here." : "It takes about a minute."}</p>
            </div>
            <Button size="lg" onClick={onResume}>
              {started ? "Pick up where I left off" : "Get started"}
            </Button>
          </div>
        )}

        {!planned && chunks.length === 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-title font-semibold">Here&apos;s an example</h2>
            <RpmBlock block={EXAMPLE_BLOCK} />
          </section>
        )}

        {planned && (
          <section aria-label="My plan" className="mt-8 flex flex-col gap-6">
            {blocks.map((block) => (
              <RpmBlock
                key={block.id}
                block={block}
                footer={
                  <CardFooter>
                    <span className="flex-1 text-label text-ink">
                      {block.blockTime ? `One hour for this: ${block.blockTime}` : "When will you give this an hour?"}
                    </span>
                    <DropdownMenu
                      align="end"
                      title="Give it an hour"
                      items={TIMES.map((time) => ({ label: time, checked: time === block.blockTime, onSelect: () => onBlockTime(block.id, time) }))}
                      trigger={({ triggerProps }) => (
                        <Button size="sm" variant={block.blockTime ? "secondary" : "primary"} {...triggerProps}>
                          {block.blockTime ? "Change" : "Pick a time"}
                        </Button>
                      )}
                    />
                  </CardFooter>
                }
              />
            ))}
          </section>
        )}

        {chunks.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-title font-semibold">Waiting for you</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {chunks.map((chunk) => (
                <WaitingGroup key={chunk.id} chunk={chunk} onStart={() => onStart(chunk)} />
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
