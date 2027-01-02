"use client";

import { Button } from "@/components/ui/button";
import { useUi } from "@/components/shared/ui-context";
import { useData } from "@/lib/data/store";
import { recordsOf } from "@/lib/transfer";
import { Changed } from "./changed";
import { Light } from "./light";
import { Parts } from "./parts";
import { Places } from "./places";
import { Remarks } from "./remarks";
import type { Seen } from "./use-file";
import { big, count, dated, listed, many, monthOf } from "./words";

/** Everything in the file, before any of it is added. The button is enough. Everything under it is for who wants to look. */
export function Preview({ seen, source, less, room, onOther, onBring }: { seen: Seen; source: string; less: boolean; room: boolean; onOther: () => void; onBring: () => void }) {
  const data = useData();
  const ui = useUi();
  const { sorted, next } = seen;
  const { found } = sorted;
  const { record, sum } = next;
  const something = record.count > 0 || sum.updated > 0 || Boolean(record.joined);
  const again = sum.already > 0;
  const before = recordsOf(sorted.base).length > 0;
  const bring = (
    <Button size="lg" onClick={onBring} disabled={!room}>
      {again ? "Bring in what's new" : "Bring in my plans"}
    </Button>
  );

  const ready = sum.open + sum.thoughts;
  const lines = [
    sum.open > 0 && `${many(sum.open, "Result is", "Results are")} ready to choose when you plan your week.`,
    sum.aside + sum.thoughtsAside > 0 && "Older open ones are set aside, so you start clear.",
    sum.history > 0 && `${big(many(sum.history, "thing"))} you finished ${sum.history === 1 ? "goes" : "go"} to your Journal.`,
  ].filter(Boolean);
  const title = !something
    ? again
      ? "Everything in this file is already here."
      : "Nothing is chosen right now."
    : again
      ? `${big(listed([record.count > 0 && `${many(record.count, "new thing")}`, sum.updated > 0 && `${many(sum.updated, "change")}`]))} ${before ? "since last time" : "in this file"}.`
      : found.own
        ? `Everything you saved on ${dated(found.madeOn)}.`
        : sorted.first && sorted.first.slice(0, 7) < found.madeOn.slice(0, 7)
          ? `Your plans, back to ${monthOf(sorted.first)}.`
          : "These are your plans.";

  return (
    <>
      <Light
        label="What's in your file"
        news
        up={something ? 0.7 : 0.35}
        above={source}
        title={title}
        actions={
          <>
            {something ? bring : <Button size="lg" onClick={() => ui.go(data.welcomed ? "/week" : "/welcome?path=rpm")}>{data.welcomed ? "Go to This Week" : "Go back"}</Button>}
            <Button size="lg" variant="ghost" onClick={onOther}>
              Choose another file
            </Button>
          </>
        }
      >
        {!room ? (
          <p role="alert">This is more than your browser can keep. Leave out some of your Journal or the older Results below.</p>
        ) : again ? (
          <p>{something ? `The other ${count(sum.already)} are already here and stay as they are.` : "You don't have to do anything."}</p>
        ) : found.own ? (
          <p>{sorted.fresh ? "It comes back exactly as it was." : "What you have here stays. This comes in beside it."}</p>
        ) : (
          something && <p>{lines.join(" ") || (ready ? "They wait for when you plan your week." : "They come in the way you see them below.")}</p>
        )}
        {less && room && something && <p>Your browser doesn&apos;t have room for all of it. The oldest part stays in your file for now.</p>}
        {data.sample && something && <p>The invented plans go away when yours come in.</p>}
      </Light>

      <div className="mt-12 flex flex-col gap-12 md:mt-14 md:gap-14">
        <Changed seen={seen} />
        <Parts seen={seen} />
        <Places seen={seen} />
        <Remarks title="What we couldn't read" sub="This stays in your file. Fix it there and bring the file in again. Only what's new is added then." list={found.unread} />
        <Remarks title="Worth a look" sub="All of this comes along. You can fix it here afterwards." list={found.notes} />
        {something && sorted.lists.categories.length > 3 && (
          <div className="flex flex-col items-start gap-3">
            {!room && <p className="text-body text-pretty text-muted">It&apos;s still more than your browser can keep.</p>}
            {bring}
          </div>
        )}
      </div>
    </>
  );
}
