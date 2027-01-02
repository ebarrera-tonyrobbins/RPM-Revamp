"use client";

import { useEffect, useRef, useState } from "react";
import { DayRibbon } from "@/components/shared/day-ribbon";
import { Icon } from "@/components/shared/icon";
import { useGlide } from "@/components/shared/motion";
import { ResultRow } from "@/components/shared/result-row";
import { SectionTitle } from "@/components/shared/text";
import { TimeGrid } from "@/components/shared/time-grid";
import { Tip } from "@/components/shared/tip";
import { useUi } from "@/components/shared/ui-context";
import { useMinute } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { dayIn, makeResult } from "@/lib/data/actions";
import { blocksInWeek, blocksOn, colorOf, dayPlan, findBlock, mustsOf, nameOfBlock, slotsOn, weekPlan } from "@/lib/data/select";
import { say, update, useData } from "@/lib/data/store";
import type { Data, Day } from "@/lib/data/types";
import { clock, duration, inSentence, today } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import { Ask } from "./bits";
import { canJoin, findHour, fromEarlier, joinDay, listOf, mustMinutes, openActions } from "./day";
import { CheckIns, Earlier, EarlierMenu, KeptThoughts, WeekThoughts } from "./loose-ends";
import { Moment } from "./moment";
import { PlanRow } from "./plan-row";
import { carryDraft, takeDraft } from "@/components/shared/use-draft";
import { newAction } from "@/lib/data/make";
import { likelyCategory } from "../week/gather/changes";

/** A day holds about 3 to 5 Results. Only when it's clearly more do we say so, as plain information. */
const MANY = 7;
const SUGGESTED = 4;

/** Planning a day, in the page itself. It grows into the plan, and people can leave whenever they like. */
export function Planning({ day, onDone }: { day: Day; onDone: () => void }) {
  const data = useData();
  const ui = useUi();
  const minute = useMinute();
  const page = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const [picturing, setPicturing] = useState(false);
  const all = blocksOn(data, day);
  const results = all.filter((block) => !block.achievedOn);
  const reached = all.filter((block) => block.achievedOn);
  const planned = dayPlan(data, day).plannedOn !== null;
  const others = canJoin(data, day);
  const fromWeek = blocksInWeek(data, day).some((block) => others.includes(block));
  const earlier = fromEarlier(data);
  const thrive = weekPlan(data, day).thrive;
  const slots = slotsOn(data, day);
  const mine = slots.filter((slot) => slot.kind === "block" && results.some((block) => block.id === slot.blockId));
  const loose = mine.filter((slot) => slot.start === null);
  const [hours, setHours] = useState(() => loose.length > 0);
  const when = inSentence(day);
  const meetings = slots.filter((slot) => slot.kind === "appointment" && slot.start !== null && (day !== today() || slot.start + slot.length > minute));
  useGlide(page, [...results, ...others].map((block) => block.id).join());

  useEffect(() => carryDraft("result-", day), [day]);

  const nameIt = (draft: Data, text: string) => joinDay(draft, makeResult(draft, [], { result: text, categoryId: likelyCategory(draft, text) }), day);
  const name = (text: string) => update((draft) => nameIt(draft, text));
  /** The next step takes along what's still in the lines */
  const settle = () => {
    const wanted = takeDraft(`result-${day}`);
    const ways = results.flatMap((block) => {
      const text = takeDraft(`action-${block.id}`);
      return text ? [{ id: block.id, text }] : [];
    });
    if (!wanted && !ways.length) return;
    update((draft) => {
      ways.forEach(({ id, text }) => findBlock(draft, id)?.actions.push(newAction(text)));
      if (wanted) nameIt(draft, wanted);
    });
  };
  const picture = () => {
    settle();
    setPicturing(true);
  };
  const findAll = () => {
    let left = 0;
    // The first one they chose gets the first free hour
    const order = dayPlan(data, day).blockIds;
    const queue = [...loose].sort((a, b) => order.indexOf(a.blockId!) - order.indexOf(b.blockId!));
    update((draft) => void (left = queue.filter((slot) => !findHour(draft, slot.id, day)).length));
    if (left) say(left === 1 ? "One didn't fit. It waits at the top of the day." : `${left} didn't fit. They wait at the top of the day.`);
  };
  const finish = () => {
    settle();
    update((draft) => void (dayIn(draft, day).plannedOn ??= today()));
    setPicturing(false);
    onDone();
    window.scrollTo({ top: 0 });
  };

  const minutes = mine.reduce((sum, slot) => sum + slot.length, 0);
  const musts = mustMinutes(results);
  const asks = results.find((block) => openActions(block).length > 0 && !mustsOf(block).length);
  const back = (
    <Button size="lg" onClick={finish}>
      {planned ? `Back to ${when}` : "See the day"}
    </Button>
  );
  const week = others.length > 0 && (
    <section aria-labelledby="week">
      <SectionTitle id="week">
        {!fromWeek ? "Still open" : all.length ? "More from this week" : "From this week"} <Tip id="thrive" />
      </SectionTitle>
      <ul className="mt-3 flex flex-col gap-5">
        {(more ? others : others.slice(0, SUGGESTED)).map((block) => {
          const before = earlier.find((slot) => slot.blockId === block.id);
          return (
            <li key={block.id} data-glide={block.id}>
              <ResultRow
                block={block}
                aside={
                  <>
                    {before && <EarlierMenu slot={before} />}
                    <Button size="sm" variant="secondary" icon={<Icon name="plus" size={14} />} aria-label={`Add to ${when}: ${nameOfBlock(block)}`} onClick={() => update((draft) => joinDay(draft, block.id, day))}>
                      Add
                    </Button>
                  </>
                }
              >
                {thrive.includes(block.id) && <span>3 to Thrive</span>}
                {before && <span>{duration(before.length)} waiting for a day</span>}
              </ResultRow>
            </li>
          );
        })}
      </ul>
      {!more && others.length > SUGGESTED && (
        <Button variant="ghost" size="sm" className="mt-4! -ml-3.5!" onClick={() => setMore(true)}>
          {`${others.length - SUGGESTED} more`}
        </Button>
      )}
    </section>
  );

  return (
    <div ref={page} className="flex flex-col gap-10">
      <Ask
        name={`result-${day}`}
        small={hello(data.settings.name, day, minute)}
        ready={day === today() && !all.length}
        more={all.length ? "What else?" : undefined}
        question={all.length ? `What else do you want from ${when}?` : day === today() && minute > 14 * 60 ? "What do you want from the rest of today?" : `What do you want from ${when}?`}
        up={Math.min(0.15 + results.length * 0.14, 0.85)}
        answers={[{ label: `Add it to ${when}`, add: name }]}
        foot={meetings.length === 0 ? !all.length && "A few words are enough." : `Already set: ${listOf(meetings.slice(0, 4).map((slot) => `${slot.title || "an appointment"} at ${clock(slot.start!)}`))}${meetings.length > 4 ? `, and ${meetings.length - 4} more` : ""}.`}
        next={
          results.length > 0 &&
          !loose.length &&
          !planned && (
            <span className="flex items-center gap-1">
              <Button variant="secondary" onClick={picture}>
                Picture it done
              </Button>
              <Tip id="picture" />
            </span>
          )
        }
      />

      {all.length > 0 && (
        <section aria-labelledby="results">
          <SectionTitle id="results">
            Your Results <Tip id="result" />
          </SectionTitle>
          <ul>
            {results.map((block) => (
              <PlanRow key={block.id} block={block} day={day} tip={block === asks} />
            ))}
            {reached.map((block) => (
              <li key={block.id} data-glide={block.id} className="border-b border-line py-5 last:border-0">
                <ResultRow block={block}>
                  <span className="inline-flex items-center gap-1">
                    <Icon name="check" size={12} /> Got it
                  </span>
                </ResultRow>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* With nothing chosen yet, choosing is the next thing to do */}
      {!all.length && week}

      <KeptThoughts day={day} results={results} onPlan />
      <WeekThoughts day={day} results={results} />
      <div className="empty:hidden">
        <Earlier day={day} except={others.map((block) => block.id)} />
        {day === today() && <CheckIns day={day} />}
      </div>

      {all.length > 0 && week}

      {!all.length && !others.length && (
        <section className="flex flex-col items-start gap-4">
          <p className="max-w-prose text-title text-pretty text-muted">Say one thing you really want from {when}. It&apos;s easier to choose when the week is planned first.</p>
          <Button variant="secondary" onClick={() => ui.go("/week/plan")}>
            Plan the week
          </Button>
        </section>
      )}

      {all.length > 0 && (
        <section aria-labelledby="hours">
          <SectionTitle
            id="hours"
            action={
              loose.length > 1 && (
                <Button size="sm" variant="secondary" onClick={findAll}>
                  {`Find times for all ${loose.length}`}
                </Button>
              )
            }
          >
            Your hours <Tip id="blockTime" />
          </SectionTitle>
          <div className="mt-2">
            <DayRibbon day={day} open={hours} onOpen={() => setHours(!hours)} />
          </div>
          {hours && <TimeGrid days={[day]} className="mt-3 h-[27rem]" />}
        </section>
      )}

      <footer className="flex flex-col items-start gap-5 border-t border-line pt-8">
        {results.length > 0 ? (
          <>
            <p className="max-w-prose text-title text-pretty">
              {results.length === 1 ? "One Result" : `${results.length} Results`}, {loose.length ? `about ${duration(minutes)}` : `${duration(minutes)} of Block Time`}.
              <span className="text-muted">
                {musts > 0 && (
                  <>
                    {" "}
                    Your musts take {duration(musts)}. <Tip id="musts" />
                  </>
                )}
                {results.length > MANY && " Most days hold 3 to 5 Results."}
                {minutes > CHOICES.fullDayMinutes && " That's a very full day."}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {planned && back}
              <Button size="lg" variant={planned ? "ghost" : "primary"} onClick={picture}>
                Picture it done
              </Button>
            </div>
          </>
        ) : planned || reached.length ? (
          <>
            {reached.length > 0 && <p className="text-title text-pretty">You got everything you planned.</p>}
            {back}
          </>
        ) : (
          <Button variant="ghost" className="-ml-4!" onClick={finish}>
            {`No plan ${when}`}
          </Button>
        )}
      </footer>

      {picturing && (
        <Moment
          label="Picture it done"
          small={day === today() ? "Close your eyes. It's tonight, and you have these." : "Close your eyes. It's tomorrow night, and you have these."}
          action={planned ? "Keep going" : day === today() ? "Start the day" : "It's ready"}
          onAction={finish}
          onLeave={() => setPicturing(false)}
        >
          <ul className="settle-list flex flex-col gap-5">
            {results.map((block) => (
              <li key={block.id} className={colorOf(data, block.categoryId)}>
                <p dir="auto" className={`${results.length > 5 ? "text-title" : "text-heading md:text-result"} font-medium tracking-tight text-pretty wrap-anywhere`}>{nameOfBlock(block)}</p>
                {block.purpose && <p dir="auto" className="mt-1 max-w-prose text-label text-pretty wrap-anywhere opacity-90 md:text-body">{block.purpose}</p>}
              </li>
            ))}
          </ul>
        </Moment>
      )}
    </div>
  );
}

const hello = (name: string, day: Day, minute: number) => {
  if (day !== today()) return "The hours can wait until the morning.";
  const time = minute < 12 * 60 ? "Good morning" : minute < 18 * 60 ? "Good afternoon" : "Good evening";
  return name ? `${time}, ${name}.` : `${time}.`;
};
