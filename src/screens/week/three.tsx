"use client";

import { useRef, type KeyboardEvent } from "react";
import { EmptyNote, SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useDrag } from "@/components/shared/use-drag";
import { setThrive } from "@/lib/data/actions";
import { blocksInWeek } from "@/lib/data/select";
import { say, update, useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { CHOICES } from "@/lib/product-choices";
import { useSettle } from "@/components/shared/motion";
import { addToTop, placeAt, topOf } from "./three/changes";
import { FULL } from "./three/others";
import { Choice, Pick } from "./three/rows";

/** 3 to Thrive: the week's top Results, chosen and ordered. Used on This Week and inside the weekly plan. */
export function Three({ week, titled = true }: { /** Any day in the week, usually its Monday */ week: Day; /** false when the page already says it */ titled?: boolean }) {
  const data = useData();
  const box = useRef<HTMLDivElement>(null);
  const picks = topOf(data, week);
  const rest = blocksInWeek(data, week).filter((block) => !picks.includes(block) && !block.achievedOn);
  const full = picks.length >= CHOICES.thriveMost;

  const land = useSettle(box, [...picks.map((block) => block.id), "|", ...rest.map((block) => block.id)].join());

  const take = (id: string) => (full ? say(FULL) : update((draft) => addToTop(draft, week, id)));
  const drop = (id: string) => update((draft) => void setThrive(draft, week, id, false), "Still part of the week");
  const place = (id: string, at: number) => update((draft) => placeAt(draft, week, id, at));
  const { drag, handle } = useDrag({
    onDrop: (at) => {
      land(at);
      const from = picks.findIndex((block) => block.id === at.id);
      const to = picks.findIndex((block) => block.id === at.over);
      if (!at.over || at.over === at.id) return;
      if (at.over === "rest") return void (from >= 0 && drop(at.id));
      if (from < 0 && full) return say(FULL);
      place(at.id, to >= 0 ? to : picks.length);
    },
  });
  const nudge = (e: KeyboardEvent, id: string, at: number) => {
    const to = e.key === "ArrowUp" ? at - 1 : e.key === "ArrowDown" ? at + 1 : -1;
    if (to < 0 || to >= picks.length) return;
    e.preventDefault();
    place(id, to);
  };

  return (
    <section ref={box}>
      {titled && (
        <SectionTitle>
          3 to Thrive <Tip id="thrive" />
        </SectionTitle>
      )}
      {!picks.length && !rest.length ? (
        <EmptyNote>Your top three come from the week&apos;s Results. Turn what&apos;s on your mind into a Result first.</EmptyNote>
      ) : (
        <>
          <p className="text-label text-pretty text-muted">
            {picks.length < CHOICES.thriveUsual ? "If everything went wrong and you only got these, would it still be a great week?" : picks.length > CHOICES.thriveUsual ? "Three is usually enough. Five is the most." : "If you only get these, it's a great week."}
          </p>
          <ol data-drop="picks" aria-label="Your top Results, in order" className="mt-3 rounded-control">
            {picks.map((block, i) => (
              <Pick key={block.id} block={block} at={i} of={picks.length} grip={handle(block.id)} drag={drag?.id === block.id ? drag : null} onKey={(e) => nudge(e, block.id, i)} onPlace={(to) => place(block.id, to)} onDrop={() => drop(block.id)} />
            ))}
            {Array.from({ length: Math.max(0, Math.min(CHOICES.thriveUsual - picks.length, rest.length)) }, (_, i) => (
              <li key={`open-${i}`} className="flex min-h-16 items-center gap-4 border-b border-line text-muted">
                <span aria-hidden="true" className="w-4 text-heading tabular-nums">
                  {picks.length + i + 1}
                </span>
                {i === 0 && <span className="text-label">Choose one below</span>}
              </li>
            ))}
          </ol>
          {rest.length > 0 && (
            <div data-drop="rest" className="mt-8 rounded-control">
              <h3 className="text-label text-muted">This week&apos;s other Results</h3>
              <ul className="mt-1">
                {rest.map((block) => (
                  <Choice key={block.id} block={block} grip={handle(block.id)} drag={drag?.id === block.id ? drag : null} onTake={() => take(block.id)} />
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      <p id="pick-keys" hidden>
        Up and down arrows change the order.
      </p>
    </section>
  );
}

