"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AiInvite, Reading, useWait } from "@/components/shared/ai";
import { Icon } from "@/components/shared/icon";
import { isStill } from "@/components/shared/motion";
import { TalkLine, useTalk } from "@/components/shared/talk";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { splitByMeaning } from "@/lib/ai/split";
import { getData, quietly, update, useData } from "@/lib/data/store";
import type { Category } from "@/lib/data/types";
import { LOOSE } from "@/lib/grouping";
import { pieces } from "../capture/draft";
import { Count } from "../week/gather";
import { AddThought } from "../week/gather/add-thought";
import { byGroup, startResult } from "../week/gather/changes";
import { Groups, type From } from "../week/gather/groups";
import { GatherStyle, useGathering } from "../week/gather/use-gathering";
import { giveCategory, makeFirstGroups, split } from "./changes";

export const WRITE = "first-words";
const many = (n: number) => `${n} ${n === 1 ? "thought" : "thoughts"}`;

/** Everything on their mind, in one go. Then their own words come apart, pull together and settle into a few groups. */
export function Words({ category, onResult }: { category: Category; onResult: () => void }) {
  const data = useData();
  const now = useToday();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { piling, round, gather, slow, skip, marks } = useGathering(section, stage, makeFirstGroups(category));
  const { all, loose, groups } = byGroup(data, now);
  const [open, setOpen] = useState(false);
  const talk = useTalk((heard) => quietly((draft) => void (draft.words = [draft.words.trimEnd(), ...pieces(heard)].filter(Boolean).join("\n"))));
  const count = pieces(data.words).length;

  const reading = useWait();
  const [busy, setBusy] = useState(false);
  const done = async () => {
    if (busy) return;
    talk.stop();
    setBusy(true);
    const thoughts = await reading.during((signal) => splitByMeaning(getData()!.words, signal));
    setBusy(false);
    flushSync(() => update((draft) => split(draft, thoughts ?? undefined)));
    // A moment to see their own words come apart
    if (!isStill()) await new Promise((after) => window.setTimeout(after, 700));
    await gather(byGroup(getData()!, now).loose);
  };
  const turn = (from: From) => {
    update((draft) => {
      if ("groupId" in from) giveCategory(draft, from.groupId);
      const id = startResult(draft, from);
      draft.blocks.find((block) => block.id === id)!.categoryId ||= category.id;
    });
    onResult();
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const likely = groups.find(({ group }) => group.categoryId === category.id && group.name !== LOOSE) ?? groups.find(({ group, thoughts }) => group.name !== LOOSE && thoughts.length);

  return (
    <div className="settle mx-auto max-w-[62rem] px-5 pt-10 pb-28 md:px-8 md:pt-14">
    <section ref={section} {...marks} aria-label="Everything on your mind" className="gather scroll-mt-4">
      <GatherStyle />
      {all.length ? (
        <>
          {groups.length ? (
            <div key="head">
              <Count groups={groups} loose={loose.length} className="pt-0!" />
              {groups.length > 1 && <p className="arriving pb-4 text-body text-pretty">Which one would make the biggest difference? Start there. The others wait for you in This Week.</p>}
            </div>
          ) : (
            <h2 key="head" className="pb-5 text-heading font-medium tracking-tight">
              {many(all.length)}
            </h2>
          )}
          {/* One box for both, because the thoughts travel inside it */}
          <div key="stage" ref={stage} className={groups.length ? "" : "min-h-60"}>
            {groups.length ? (
              <Groups key={round.n} box={stage} groups={groups} loose={loose} week={now} pile={round.pile} onResult={turn} start={{ label: "Start with this one", likely: likely?.group.id }} />
            ) : (
              <>
                <ul aria-label="Your thoughts" className="flex flex-wrap gap-2">
                  {all.map((thought) => (
                    <li key={thought.id} data-glide={thought.id} className="landed max-w-full">
                      <span className="slip block rounded-control bg-surface px-3.5 py-2 text-body wrap-anywhere shadow-card">{thought.text}</span>
                    </li>
                  ))}
                </ul>
                {/* Only after a reload in the middle of it */}
                <Button className={`mt-6 ${piling ? "invisible" : "late"}`} onClick={() => gather(loose)}>
                  Gather these
                </Button>
              </>
            )}
          </div>
          {groups.length > 0 && (
            <div key="more" className="arriving mt-10 md:max-w-[50%]">
              <AddThought first={false} />
              {loose.length > 0 && (
                <Button className="mt-3" size="sm" variant="secondary" onClick={() => gather(loose, { fresh: false })}>
                  {loose.length === 1 ? "Find it a group" : "Gather these too"}
                </Button>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <h2 className="text-heading font-medium tracking-tight text-pretty">Now everything that&apos;s on your mind.</h2>
          <p className="mt-1 text-body text-pretty text-muted">For this or anything else, big or small, in any order.</p>
          <div className="mt-6 flex items-start gap-3 border-b border-line-strong pb-3 focus-within:border-ink">
            <textarea
              id={WRITE}
              rows={open || data.words ? 4 : 2}
              aria-label="Everything on your mind"
              placeholder={talk.on ? "I'm listening" : "Call the school, book the dentist, that thing at work…"}
              value={talk.saying ? `${data.words}${data.words ? "\n" : ""}${talk.saying}` : data.words}
              readOnly={talk.on || busy}
              onFocus={() => setOpen(true)}
              onChange={(e) => quietly((draft) => void (draft.words = e.target.value))}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || !count) return;
                e.preventDefault();
                done();
              }}
              className="field-sizing-content min-w-0 flex-1 scroll-mb-28 resize-none bg-transparent text-heading tracking-tight text-pretty wrap-anywhere outline-none placeholder:text-(--aui-placeholder) md:text-result"
            />
          </div>
          <TalkLine talk={talk} className="mt-3 text-muted" />
          <div className="sticky bottom-0 z-10 mt-2 flex flex-wrap items-center gap-3 bg-page/95 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <Button size="lg" disabled={!count || busy} onClick={done}>
              That&apos;s everything
            </Button>
            <IconButton variant={talk.on ? "primary" : "secondary"} aria-pressed={talk.on} label={talk.on ? "Stop listening" : "Say it instead"} title={talk.on ? "Stop listening" : "Say it instead"} disabled={!talk.can} icon={<Icon name={talk.on ? "stop" : "mic"} size={18} />} onClick={talk.toggle} />
            <p aria-live="polite" className="text-label text-muted">
              {count > 0 ? `That's ${many(count)} so far` : talk.can ? "Write it, or say it" : ""}
            </p>
          </div>
          <AiInvite className="mt-4" />
        </>
      )}
      {slow && <Reading onSkip={skip} />}
      {reading.slow && <Reading text="Claude is reading what you wrote" onSkip={reading.skip} />}
    </section>
    </div>
  );
}
