"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { Page } from "@/components/shared/page";
import { useUi } from "@/components/shared/ui-context";
import { useMinute, useToday } from "@/components/shared/use-now";
import { blocksOn, dayPlan } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { addDays, daysBetween, format, fromDay, nameOf, toDay } from "@/lib/dates";
import { WholeDay } from "./whole-day";
import { Closed, Evening, Past, Ready } from "./faces";
import { Follow } from "./follow";
import { Planning } from "./planning";

/** A real day from the address, or today */
const readDay = (text: string | null, now: Day) => (text && /^\d{4}-\d\d-\d\d$/.test(text) && toDay(fromDay(text)) === text ? text : now);

export function TodayScreen() {
  const now = useToday();
  const day = readDay(useSearchParams().get("day"), now);
  return (
    <Page title={nameOf(day)} sub={<DaySwitch day={day} now={now} />}>
      <OneDay key={day} day={day} now={now} />
    </Page>
  );
}

/** Each moment of a day has its own face: planning it, following it, closing it, and after */
function OneDay({ day, now }: { day: Day; now: Day }) {
  const data = useData();
  const ui = useUi();
  const minute = useMinute();
  const [changing, setChanging] = useState(false);
  const plan = dayPlan(data, day);
  const change = () => {
    setChanging(true);
    window.scrollTo({ top: 0 });
  };

  if (day < now) return <Past day={day} />;
  if (changing) return <Planning day={day} onDone={() => setChanging(false)} />;
  if (day > now)
    return plan.plannedOn ? (
      <div className="flex flex-col gap-5">
        <Ready day={day} onPlan={change} />
        <WholeDayAhead day={day} />
      </div>
    ) : (
      <Planning day={day} onDone={() => {}} />
    );
  if (plan.closedOn) return <Closed day={day} />;
  if (plan.plannedOn) return <Follow day={day} onPlan={change} />;
  // A day nobody planned still deserves a good ending
  if (minute >= data.settings.eveningTime) return <Evening day={day} left={blocksOn(data, day).filter((block) => !block.achievedOn)} onPick={ui.openResult} next={addDays(day, 1)} />;
  return <Planning day={day} onDone={() => {}} />;
}

function WholeDayAhead({ day }: { day: Day }) {
  const ui = useUi();
  const [open, setOpen] = useState(true);
  return <WholeDay day={day} open={open} onOpen={() => setOpen(!open)} onPick={ui.openResult} />;
}

/** The date, with yesterday and tomorrow on either side */
function DaySwitch({ day, now }: { day: Day; now: Day }) {
  const ui = useUi();
  const go = (to: Day) => ui.go(to === now ? "/today" : `/today?day=${to}`);
  const near = Math.abs(daysBetween(now, day)) < 2;
  return (
    <div className="-mt-1 -ml-3.5 flex items-center md:-ml-2.5">
      <Step to={addDays(day, -1)} icon="left" onGo={go} />
      <span className="whitespace-nowrap">{format(day, { weekday: near ? "long" : undefined, month: "long", day: "numeric" })}</span>
      <Step to={addDays(day, 1)} icon="right" onGo={go} />
    </div>
  );
}

function Step({ to, icon, onGo }: { to: Day; icon: "left" | "right"; onGo: (day: Day) => void }) {
  return (
    <button type="button" aria-label={`Go to ${nameOf(to)}`} title={nameOf(to)} onClick={() => onGo(to)} className="press flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-subtle hover:text-ink md:size-8">
      <Icon name={icon} size={14} />
    </button>
  );
}
