"use client";

import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { colorOf, weekThoughts } from "@/lib/data/select";
import { quietly, update, useData } from "@/lib/data/store";
import type { Data } from "@/lib/data/types";
import { today } from "@/lib/dates";
import { bigText, Face } from "../today/bits";
import { LEFT, pickUp } from "./changes";

/* What Today says around the first visit: right after the first plan, and when someone left before they had one */

/** The very first day someone planned, and it came from the first visit */
export const isFirstPlan = (data: Data) => data.seen.includes("first-plan") && Object.values(data.days).filter((day) => day.plannedOn).length === 1;

/** Under their first plan: where everything else went. An account comes up here, once, because now there's something to keep. */
export function FirstPlanNote() {
  const data = useData();
  const ui = useUi();
  if (!isFirstPlan(data)) return null;
  const left = weekThoughts(data, today()).length;
  const done = () => quietly((draft) => void draft.seen.push("account-note"));
  const look = "min-h-11 cursor-pointer font-medium text-ink underline underline-offset-4";
  return (
    <div className="flex flex-col text-body text-pretty text-muted">
      <p>
        That&apos;s your first plan.{" "}
        {left > 0 && (
          <>
            {left === 1 ? "One more thought waits" : `The other ${left} thoughts wait`} in{" "}
            <button type="button" className="inline thumb:py-3 cursor-pointer font-medium text-ink underline underline-offset-4" onClick={() => ui.go("/week")}>
              This Week
            </button>
            .
          </>
        )}
      </p>
      {!data.seen.includes("account-note") && (
        <p className="flex flex-wrap items-center gap-x-4 text-label">
          Saved in this browser.
          <button
            type="button"
            className={look}
            onClick={() => {
              done();
              ui.go("/settings/account");
            }}
          >
            Have it everywhere
          </button>
          <button type="button" className={look} onClick={done}>
            Not now
          </button>
        </p>
      )}
    </div>
  );
}

export const leftEarly = (data: Data) => data.seen.includes(LEFT) && !data.blocks.length && data.categories.length > 0;

/** They left in the middle of the first visit. Their own words are what brings them back. */
export function PickUp() {
  const data = useData();
  const ui = useUi();
  const category = data.categories[0];
  const words = category.vision.trim() || "Pick up where you left off";
  return (
    <div className={colorOf(data, category.id)}>
      <Face
        label={words}
        small={category.name}
        up={category.purpose ? 0.7 : 0.5}
        actions={
          <>
            <Button
              size="lg"
              onClick={() => {
                quietly(pickUp);
                ui.go("/welcome");
              }}
            >
              {category.vision.trim() ? "Pick up where you left off" : "Continue"}
            </Button>
            <Button variant="ghost" onClick={() => update((draft) => void (draft.seen = draft.seen.filter((one) => one !== LEFT)))}>
              Plan today by myself
            </Button>
          </>
        }
      >
        <h2 dir="auto" className={bigText(words)}>{words}</h2>
        {category.purpose && <p dir="auto" className="text-body text-pretty wrap-anywhere md:text-title">{category.purpose}</p>}
      </Face>
    </div>
  );
}
