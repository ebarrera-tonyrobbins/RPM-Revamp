"use client";

import { useState } from "react";
import { Reading, useWait } from "@/components/shared/ai";
import { Button } from "@/components/ui/button";
import { ask, offered, useAi } from "@/lib/ai/client";
import { findCategory } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { format } from "@/lib/dates";
import type { Entry } from "./entries";

/** With fewer, anything in common is chance */
const ENOUGH = 8;
type Found = { say: string; from: Entry[] };

/** What their good moments have in common, with the moments themselves, so they can see if it's true. Only when they ask. */
export function InCommon({ entries, onSee }: { entries: Entry[]; onSee: (entry: Entry) => void }) {
  const data = useData();
  const { on } = useAi();
  const { slow, during, skip } = useWait();
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<Found[] | null>(null);
  if (!on || entries.length < ENOUGH) return null;

  const look = async () => {
    setBusy(true);
    const some = entries.slice(0, 200);
    const answer = await during((signal) =>
      ask(
        "patterns",
        { entries: some.map((entry) => ({ text: entry.text.slice(0, 1000), when: format(entry.day, { weekday: "long", month: "long", day: "numeric" }), part: findCategory(data, entry.categoryId)?.name ?? "" })) },
        { wait: 40_000, signal },
      ),
    );
    const said = offered(answer?.patterns.map((one) => one.say) ?? [], some.map((entry) => entry.text).join(" "));
    setFound((answer?.patterns ?? []).map(({ say, from }) => ({ say: say.trim(), from: [...new Set(from)].flatMap((at) => some[at] ?? []) })).filter((one) => one.from.length > 1 && said.includes(one.say)).slice(0, 3));
    setBusy(false);
  };

  return (
    <section aria-label="What they have in common" className="mt-24 md:mt-32">
      <h2 className="text-heading font-medium tracking-tight">What do these have in common?</h2>
      {found === null ? (
        <>
          <p className="mt-1 text-label text-pretty text-muted">You may see it already. Claude can look too.</p>
          <Button className="mt-4" variant="secondary" disabled={busy} onClick={look}>
            {busy ? "Looking…" : "Look with me"}
          </Button>
        </>
      ) : found.length ? (
        <>
          <p className="mt-1 text-label text-pretty text-muted">What Claude noticed. You know if it&apos;s true.</p>
          <ul className="settle mt-6 flex flex-col gap-10">
            {found.map(({ say, from }) => (
              <li key={say}>
                <p className="max-w-[40rem] text-heading text-pretty">{say}</p>
                <ul className="mt-2 flex flex-col">
                  {from.slice(0, 4).map((entry) => (
                    <li key={entry.id}>
                      <button type="button" onClick={() => onSee(entry)} className="press -mx-2 min-h-11 cursor-pointer rounded-control px-2 py-1.5 text-left text-body text-pretty wrap-anywhere text-muted hover:bg-subtle hover:text-ink md:min-h-9">
                        <span dir="auto" className="line-clamp-2">{entry.text}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p role="status" className="settle mt-1 text-body text-pretty text-muted">
          Nothing stood out this time. Reading them again is worth as much.
        </p>
      )}
      {slow && <Reading text="Claude is reading your moments" onSkip={skip} />}
    </section>
  );
}
