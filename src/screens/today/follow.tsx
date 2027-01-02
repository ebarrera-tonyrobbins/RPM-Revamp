"use client";

import { useState } from "react";
import { ActionList } from "@/components/shared/action-list";
import { SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useUi } from "@/components/shared/ui-context";
import { useMinute } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { blocksOn, closeness, colorOf, dayPlan, dayThoughts, findBlock, findCategory, handedOver, nameOfBlock, withWhom } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day, Slot } from "@/lib/data/types";
import { clock, duration } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import { FirstPlanNote, isFirstPlan } from "../welcome/after";
import { bigText, Face, QuietLine } from "./bits";
import { dayResults, endRough, mustMinutes, mustsDone, nextUp, openMusts, span, standing, whatNow, type Now } from "./day";
import { AllReached, Evening, MustsDone, OpenDay } from "./faces";
import { CheckIns } from "./loose-ends";
import { MoveTime } from "./move";
import { RoughDay } from "./rough-day";
import { useGotIt, WholeDay } from "./whole-day";
import { isStill } from "@/components/shared/motion";

/** Today, once it's planned: what matters now and why, with the whole day one tap away */
export function Follow({ day, onPlan }: { day: Day; onPlan: () => void }) {
  const data = useData();
  const ui = useUi();
  const minute = useMinute();
  const [open, setOpen] = useState(CHOICES.todayShows === "all");
  const [cutting, setCutting] = useState(false);
  const [picked, setPicked] = useState<{ id: string; during: string } | null>(null);
  const rough = dayPlan(data, day).rough;
  const all = blocksOn(data, day);
  const left = dayResults(data, day).filter((block) => !block.achievedOn);
  const kept = dayThoughts(data, day).length;
  const evening = minute >= data.settings.eveningTime;

  // What someone picks stays in focus until the day itself moves on to something else
  const natural = whatNow(data, day, minute);
  const during = evening ? "evening" : natural.kind === "nothing" ? "" : (natural.slot?.id ?? "");
  const chosen = picked?.during === during ? left.find((block) => block.id === picked.id) : undefined;
  const now: Now = chosen ? standing(data, chosen, day, minute) : natural;
  const pick = (id: string) => {
    setPicked({ id, during });
    window.scrollTo({ top: 0, behavior: isStill() ? "instant" : "smooth" });
  };
  const resting = evening && !chosen;
  const focus = !resting && "block" in now ? now.block : undefined;

  const whole = <WholeDay day={day} focus={focus?.id} open={open} onOpen={() => setOpen(!open)} onPick={(id) => (left.some((block) => block.id === id) ? pick(id) : ui.openResult(id))} />;
  // On the very first day, what they want comes before anything about the app
  const first = isFirstPlan(data);

  return (
    <div className="flex flex-col gap-5">
      {!first && whole}

      {rough && left.length > 0 && !resting && (
        <div className="-mt-2">
          <QuietLine
            actions={
              <Button size="sm" variant="ghost" onClick={() => update((draft) => endRough(draft, day), "The full day is back")}>
                Bring back the full day
              </Button>
            }
          >
            Only your musts today. They take {duration(mustMinutes(left))}.
          </QuietLine>
        </div>
      )}

      {resting ? (
        <Evening day={day} left={left} onPick={pick} />
      ) : now.kind === "appointment" ? (
        <Meeting slot={now.slot} next={nextUp(data, day, now.slot.start + now.slot.length)} onPick={pick} />
      ) : now.kind !== "nothing" ? (
        <Focus now={now} day={day} others={left.filter((block) => block.id !== now.block.id)} onPick={pick} />
      ) : rough ? (
        <MustsDone day={day} />
      ) : all.length ? (
        <AllReached day={day} onPlan={onPlan} />
      ) : (
        <OpenDay onPlan={onPlan} />
      )}
      {first && <FirstPlanNote />}
      {first && whole}

      {focus && !handedOver(data, focus.id) && (
        <section aria-labelledby="plan" className="mt-3">
          <SectionTitle as="h3" id="plan" action={openMusts(focus).length > 0 && <span className="text-label text-muted">{rough ? duration(mustMinutes([focus])) : `Musts take ${duration(mustMinutes([focus]))}`}</span>}>
            {rough ? "Your musts" : "Your plan"} <Tip id="plan" />
          </SectionTitle>
          <div className="mt-1">
            <ActionList key={focus.id} block={focus} mustsOnly={rough} />
          </div>
        </section>
      )}

      <div className={`mt-4 empty:hidden ${resting ? "hidden" : ""}`}>
        {kept > 0 && !open && (
          <QuietLine
            actions={
              <Button size="sm" variant="ghost" aria-label="See what you kept for today" onClick={() => {
                  setOpen(true);
                  window.scrollTo({ top: 0 });
                }}
              >
                See
              </Button>
            }
          >
            {kept === 1 ? "One thought" : `${kept} thoughts`} kept for today
          </QuietLine>
        )}
        <CheckIns day={day} />
      </div>

      {!resting && (
        <footer className="-mx-4 mt-4 flex flex-wrap items-center justify-between gap-2">
          {!rough && left.length > 0 ? (
            <Button variant="ghost" className="text-muted!" onClick={() => setCutting(true)}>
              Make today smaller
            </Button>
          ) : (
            <span />
          )}
          {left.length > 0 && (
            <Button variant="ghost" className="text-muted!" onClick={() => ui.openCloseDay(day)}>
              Close the day
            </Button>
          )}
        </footer>
      )}
      {cutting && <RoughDay day={day} onClose={() => setCutting(false)} />}
    </div>
  );
}

const WHEN = {
  now: (slot: Slot) => `Now, until ${clock(slot.start! + slot.length)}`,
  next: (slot: Slot, minute: number) => `Next, at ${clock(slot.start!)}${slot.start! - minute < 60 ? `, in ${slot.start! - minute} min` : ""}`,
  loose: (slot: Slot) => `No hour yet, ${duration(slot.length)}`,
  passed: (slot: Slot) => `Its time was ${span(slot)}`,
};

/** One Result in focus, in the person's own words, with its why right there */
function Focus({ now, day, others, onPick }: { now: Exclude<Now, { kind: "nothing" | "appointment" }>; day: Day; others: Block[]; onPick: (id: string) => void }) {
  const data = useData();
  const ui = useUi();
  const minute = useMinute();
  const gotIt = useGotIt();
  const { block, slot, kind } = now;
  const name = nameOfBlock(block);
  const handoff = handedOver(data, block.id);
  const done = !handoff && mustsDone(block);
  return (
    <div className={colorOf(data, block.categoryId)} key={block.id}>
      <Face
        label={name}
        up={0.3 + closeness(block) * 0.7}
        small={
          <>
            {handoff && <span className="font-medium">{withWhom(data, handoff)}</span>}
            <span className="font-medium tabular-nums">{slot ? WHEN[kind](slot, minute) : "On today's plan"}</span>
            <span>{findCategory(data, block.categoryId)?.name}</span>
          </>
        }
        actions={
          <>
            {handoff && (
              <Button size="lg" className="max-md:w-full" onClick={() => ui.openHandoff({ blockId: block.id, actionId: null, handoffId: handoff.id })}>
                Check in
              </Button>
            )}
            {/* Before its time starts there's nothing to have got yet, so it stays quiet */}
            <Button size="lg" className={kind === "passed" ? "" : "max-md:w-full"} variant={handoff || (kind === "next" && !done) ? "secondary" : "primary"} onClick={() => gotIt(block.id)}>
              I got this Result
            </Button>
            <div className={`flex flex-wrap items-center gap-2 ${kind === "passed" ? "contents!" : "max-md:-ml-3.5"}`}>
              {slot && <MoveTime block={block} slot={slot} day={day} passed={kind === "passed"} />}
              {others.length > 0 && <Another blocks={others} onPick={onPick} day={day} />}
            </div>
          </>
        }
      >
        <h2 className={bigText(name)}>
          <button type="button" onClick={() => ui.openResult(block.id)} className="cursor-pointer text-left">
            {name}
          </button>
        </h2>
        <p className="text-body text-pretty wrap-anywhere md:text-title">
          {block.purpose || (
            <button type="button" onClick={() => ui.openResult(block.id)} className="min-h-11 cursor-pointer underline underline-offset-4">
              Why is it a must?
            </button>
          )}
        </p>
        {block.role && !handoff && <p className="text-label">You, as {block.role}</p>}
        {done && (
          <p role="status" className="settle text-body font-medium">
            Your musts are done. Did you get it?
          </p>
        )}
      </Face>
    </div>
  );
}

function Another({ blocks, day, onPick }: { blocks: Block[]; day: Day; onPick: (id: string) => void }) {
  const data = useData();
  const minute = useMinute();
  return (
    <DropdownMenu
      title="Put this in focus"
      items={blocks.map((block) => {
        const { slot, kind } = standing(data, block, day, minute);
        return { label: nameOfBlock(block), description: slot ? WHEN[kind](slot, minute) : undefined, onSelect: () => onPick(block.id) };
      })}
      trigger={({ triggerProps }) => (
        <Button variant="ghost" {...triggerProps}>
          Something else
        </Button>
      )}
    />
  );
}

/** During an appointment: what it is, when it ends, and what comes after */
function Meeting({ slot, next, onPick }: { slot: Slot & { start: number }; next: ReturnType<typeof nextUp>; onPick: (id: string) => void }) {
  const data = useData();
  const ui = useUi();
  const forWhat = findBlock(data, slot.blockId);
  const title = slot.title || "An appointment";
  return (
    <>
      <div className={colorOf(data, forWhat?.categoryId)}>
        <Face label={title} up={0.35} small={<span className="font-medium tabular-nums">Now, until {clock(slot.start + slot.length)}</span>}>
          <h2 className={bigText(title)}>{title}</h2>
          {forWhat && (
            <button type="button" onClick={() => ui.openResult(forWhat.id)} className="cursor-pointer text-left text-body text-pretty wrap-anywhere md:text-title">
              For: {nameOfBlock(forWhat)}
              <span dir="auto" className="mt-1 block text-label">{forWhat.purpose}</span>
            </button>
          )}
        </Face>
      </div>
      {next && (
        <section aria-labelledby="after" className={`${colorOf(data, next.block.categoryId)} mt-4 flex flex-col items-start gap-1`}>
          <h3 id="after" className="text-label text-muted tabular-nums">
            {next.slot?.start ? `Then, at ${clock(next.slot.start)}` : "After that"}
          </h3>
          <p className="text-heading font-medium tracking-tight text-pretty wrap-anywhere">{nameOfBlock(next.block)}</p>
          <p className="max-w-prose text-body text-pretty wrap-anywhere text-muted">{next.block.purpose}</p>
          <Button variant="secondary" className="mt-3!" onClick={() => onPick(next.block.id)}>
            Look at it now
          </Button>
        </section>
      )}
    </>
  );
}
