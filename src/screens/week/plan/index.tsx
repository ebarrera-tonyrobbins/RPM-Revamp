"use client";

import { useSearchParams } from "next/navigation";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { isStill } from "@/components/shared/motion";
import { Page } from "@/components/shared/page";
import { Tip } from "@/components/shared/tip";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { weekIn } from "@/lib/data/actions";
import { blocksInWeek, weekPlan } from "@/lib/data/select";
import { quietly, update, useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { today } from "@/lib/dates";
import { DrivingForce } from "./driving-force";
import { Ending } from "./ending";
import { focusOn } from "../hours/focus";
import { PARTS, type PartId } from "./parts";
import { Ahead, Folded, Onward } from "./rows";
import { resultsOf } from "./week-results";
import { WeekChoice, weekFrom } from "./which-week";

const folded = (id: PartId) => `folded-${id}`;

/** The guided weekly plan. ?day= in the address says which week. */
export function PlanWeekScreen() {
  const data = useData();
  const now = useToday();
  const asked = useSearchParams().get("day");
  // Without a day in the address, the week stays what it was when the page opened, even past midnight
  const [suggested] = useState(() => weekFrom(null, data, now));
  const week = asked ? weekFrom(asked, data, now) : suggested;
  return <Plan key={week} week={week} />;
}

/**
 * One page that grows. The part they're in is open. What's behind is one line in their own words, what's ahead is only a name.
 * Everything is saved as it happens, so they can leave at any point.
 */
function Plan({ week }: { week: Day }) {
  const data = useData();
  const ui = useUi();
  const titleId = useId();
  const plan = weekPlan(data, week);
  const planned = plan.plannedOn !== null;
  const parts = PARTS.filter((part) => part.show?.(data) ?? true);
  const at = (id: string | null) => parts.findIndex((part) => part.id === id);

  const [open, setOpen] = useState<PartId | null>(() => (planned ? null : (parts[at(plan.step)]?.id ?? "force")));
  const [ending, setEnding] = useState(false);
  const section = useRef<HTMLElement>(null);
  const keep = useOpening(open, section, titleId);

  const go = (id: PartId | null) => {
    keep(id);
    setOpen(id);
    if (id && at(id) > at(plan.step)) quietly((draft) => void (weekIn(draft, week).step = id));
  };
  const finish = () => {
    update((draft) => {
      const mine = weekIn(draft, week);
      mine.blockIds = [...new Set([...mine.blockIds, ...blocksInWeek(draft, week).map((block) => block.id)])];
      if (resultsOf(draft, week).length) mine.plannedOn ??= today();
      else {
        // Without a Result there's no plan yet, so This Week still offers to keep planning
        mine.plannedOn = null;
        mine.step ??= "gather";
      }
    });
    setOpen(null);
    setEnding(true);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const back = (to?: PartId) => {
    setEnding(false);
    if (to) go(to);
    else focusOn(() => document.querySelector<HTMLElement>("#main h1"));
  };
  if (ending) return <Ending week={week} onChange={() => back()} onGather={() => back("gather")} />;

  const here = at(open);
  const reached = planned ? parts.length - 1 : Math.max(here, at(plan.step));
  const next = open && !planned ? parts[here + 1] : undefined;
  const ahead = parts.slice(reached + 1).filter((part) => part !== next);
  const stages = [...new Set(ahead.map((part) => part.stage))].map((stage) => ({ stage, parts: ahead.filter((part) => part.stage === stage) }));

  return (
    <Page title="Plan your week" sub={<WeekChoice week={week} />}>
      {parts.slice(0, reached + 1).map((part) =>
        part.id === open ? (
          <section key={part.id} ref={section} aria-labelledby={titleId} className="settle scroll-mt-4 py-3 md:scroll-mt-20">
            {part.View ? (
              <>
                <header className="pt-6 pb-6 md:pt-8">
                  {parts.filter((one) => one.stage === part.stage).length > 1 && <p className="mb-1 text-label text-muted">{part.stage}</p>}
                  <h2 id={titleId} tabIndex={-1} className="text-result font-medium tracking-tight text-pretty outline-none">
                    {part.title(week)}{" "}
                    {part.tip && (
                      <span className="inline-flex align-middle">
                        <Tip id={part.tip} />
                      </span>
                    )}
                  </h2>
                  {part.sub?.(week, data) && <p className="mt-2 max-w-[38rem] text-body text-pretty text-muted">{part.sub(week, data)}</p>}
                </header>
                <part.View week={week} go={go} />
              </>
            ) : (
              <DrivingForce titleId={titleId} />
            )}
            {next ? (
              <Onward onClick={() => go(next.id)}>{next.title(week)}</Onward>
            ) : planned ? (
              <div className="mt-8">
                <Button
                  variant="secondary"
                  onClick={() => {
                    go(null);
                    focusOn(folded(part.id));
                  }}
                >
                  Done
                </Button>
              </div>
            ) : (
              <Onward icon="check" onClick={finish}>
                {resultsOf(data, week).length ? "See the week you made" : "See your week"}
              </Onward>
            )}
          </section>
        ) : part === next ? null : (
          <Folded key={part.id} id={folded(part.id)} name={part.name} line={part.line(data, week)} why={part.why?.(data)} none={part.none} strong={part.id === "force"} onOpen={() => go(part.id)} />
        ),
      )}
      <Ahead stages={stages} onOpen={(id) => go(id as PartId)} />
      {planned && !open ? (
        <div className="mt-8">
          <Button size="lg" onClick={finish}>
            See your week
          </Button>
        </div>
      ) : (
        !planned && (
          <p className="mt-6 flex flex-wrap items-center gap-x-1.5 text-label text-muted">
            Everything here is kept.
            <button type="button" onClick={() => ui.go(`/week?day=${week}`)} className="min-h-11 cursor-pointer font-medium text-ink underline underline-offset-4 md:min-h-9">
              Finish it later
            </button>
          </p>
        )
      )}
    </Page>
  );
}

/** When another part opens, its name stays where it was pressed and then glides to the top, so nobody loses their place */
function useOpening(open: PartId | null, section: React.RefObject<HTMLElement | null>, titleId: string) {
  const pressed = useRef<number | null>(null);
  useLayoutEffect(() => {
    const from = pressed.current;
    pressed.current = null;
    const el = section.current;
    if (from === null || !el) return;
    window.scrollBy({ top: el.getBoundingClientRect().top - from, behavior: "instant" });
    el.scrollIntoView({ block: "start", behavior: isStill() ? "instant" : "smooth" });
    document.getElementById(titleId)?.focus({ preventScroll: true });
  }, [open, section, titleId]);
  return (id: PartId | null) => {
    const el = document.activeElement;
    pressed.current = id && el instanceof HTMLElement && el !== document.body ? el.getBoundingClientRect().top : id ? 0 : null;
  };
}
