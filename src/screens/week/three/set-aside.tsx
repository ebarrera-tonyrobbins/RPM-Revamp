"use client";

import { ResultRow } from "@/components/shared/result-row";
import { Button } from "@/components/ui/button";
import { rest } from "@/lib/data/actions";
import { nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import { Fold } from "@/components/shared/fold";

/** What was set aside, at the very end. Nothing in here is lost, and all of it can come back. */
export function SetAside() {
  const data = useData();
  // Thoughts that are still gathering inside a project stay there
  const blocks = data.blocks.filter((block) => block.resting && !block.achievedOn && !(block.projectId && !block.result.trim()));
  const thoughts = data.thoughts.filter((thought) => thought.resting);
  if (!blocks.length && !thoughts.length) return null;
  const back = (name: string, run: () => void) => (
    <Button size="sm" variant="secondary" aria-label={`Bring back ${name}`} onClick={run}>
      Bring back
    </Button>
  );
  return (
    <section aria-label="Set aside">
      <Fold label={`Set aside, ${blocks.length + thoughts.length}`}>
        {blocks.length > 0 && (
          <ul className="flex flex-col gap-6 pb-5">
            {blocks.map((block) => (
              <li key={block.id}>
                <ResultRow block={block} aside={back(nameOfBlock(block), () => update((draft) => rest(draft, block.id, false), "Back in play"))} />
              </li>
            ))}
          </ul>
        )}
        <ul>
          {thoughts.map((thought) => (
            <li key={thought.id} className="flex items-start gap-3 border-b border-line py-2.5">
              <span dir="auto" className="line-clamp-3 min-w-0 flex-1 py-1 text-body wrap-anywhere">{thought.text}</span>
              {back(thought.text, () =>
                update((draft) => void draft.thoughts.forEach((one) => one.id === thought.id && Object.assign(one, { resting: false, day: null, groupId: null })), "Back on your mind"),
              )}
            </li>
          ))}
        </ul>
      </Fold>
    </section>
  );
}
