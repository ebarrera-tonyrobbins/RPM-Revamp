"use client";

import { useRef } from "react";
import { ResultRow } from "@/components/shared/result-row";
import { useSettle } from "@/components/shared/motion";
import { SectionTitle } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { removeBlock } from "@/lib/data/actions";
import { nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Project } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { ideasToWeek, leaveProject, takeIdeas } from "../data/changes";
import { partsOf } from "../data/read";
import { many } from "../words";

/** After a project is reached: what's left over finds its place, and what it took stays to look back on */
export function After({ project }: { project: Project }) {
  const data = useData();
  const box = useRef<HTMLDivElement>(null);
  const { ideas, groups, open, aside, reached } = partsOf(data, project);
  const left = [...open, ...aside];
  const thoughts = [...ideas, ...groups.flatMap((group) => group.actions)];
  const ids = thoughts.map((thought) => thought.id);
  useSettle(box, left.map((block) => block.id).join());

  return (
    <div ref={box} className="flex flex-col gap-12 md:gap-14">
      {left.length > 0 && (
        <section>
          <SectionTitle>Left over</SectionTitle>
          <p className="text-label text-pretty text-muted">You got there without {left.length === 1 ? "this one. Does it still matter on its own?" : "these. Which still matter on their own?"}</p>
          <ul className="mt-3">
            {left.map((block) => (
              <li key={block.id} data-glide={block.id} className="flex flex-col gap-3 border-b border-line py-4 md:flex-row md:items-start md:gap-6">
                <div className="min-w-0 flex-1">
                  <ResultRow block={block} />
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button size="sm" variant="secondary" aria-label={`Keep ${nameOfBlock(block)}`} onClick={() => update((draft) => leaveProject(draft, block.id), "It goes on by itself")}>
                    Keep it
                  </Button>
                  <Button size="sm" variant="ghost" aria-label={`Let go of ${nameOfBlock(block)}`} onClick={() => update((draft) => removeBlock(draft, block.id), "Let go")}>
                    Let it go
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {thoughts.length > 0 && (
        <section>
          <SectionTitle>{many(thoughts.length, "thought")} you didn&apos;t need</SectionTitle>
          <ul className="mt-2 flex flex-col gap-1.5 text-body text-muted">
            {thoughts.slice(0, 8).map((thought) => (
              <li dir="auto" key={thought.id} className="line-clamp-2 wrap-anywhere">
                {thought.text}
              </li>
            ))}
            {thoughts.length > 8 && <li className="text-label">and {thoughts.length - 8} more</li>}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => update((draft) => ideasToWeek(draft, project.id, ids), "On your mind for this week")}>
              Keep for this week
            </Button>
            <Button size="sm" variant="ghost" onClick={() => update((draft) => void takeIdeas(draft, project.id, ids), "Let go")}>
              Let {thoughts.length === 1 ? "it" : "them"} go
            </Button>
          </div>
        </section>
      )}
      {reached.length > 0 && (
        <section>
          <SectionTitle>What got you there</SectionTitle>
          <ul className="mt-4 flex flex-col gap-6">
            {reached.map((block) => (
              <li key={block.id}>
                <ResultRow block={block}>
                  <span>Got it {inSentence(block.achievedOn!)}</span>
                </ResultRow>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
