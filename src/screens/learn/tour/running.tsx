"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { getData, useData } from "@/lib/data/store";
import { useAct } from "@/screens/search/use-act";
import { Bubble } from "./bubble";
import { focusable, stage } from "./find";
import { setTour, type On } from "./state";
import { weekShown, type At, type TourPlan } from "./tours";

/** How long a step waits for its thing to show up before it offers a way on */
const PATIENCE = 2500;

export function Running({ tour, on, path }: { tour: TourPlan; on: NonNullable<On>; path: string }) {
  const data = useData();
  const ui = useUi();
  const act = useAct();
  const now = useToday();
  const [needs, setNeeds] = useState(() => (on.at === 0 ? tour.needs(data, now) : null));
  const [target, setTarget] = useState<{ el: HTMLElement; at: number } | null>(null);
  const [lost, setLost] = useState(false);
  const [ready, setReady] = useState(false);
  const [words, setWords] = useState("");
  const was = useRef(data);
  const began = useRef(0);
  const byHand = useRef(true);
  const step = tour.steps[on.at] as TourPlan["steps"][number] | undefined;
  const away = path !== tour.path;

  const look = (): At | null => {
    const root = stage();
    const fresh = getData();
    return root && fresh ? { data: fresh, was: was.current, now, week: weekShown(fresh, now), root } : null;
  };
  const go = (did: boolean) => {
    setReady(false);
    setLost(false);
    was.current = getData() ?? data;
    began.current = performance.now();
    setTour({ ...on, at: on.at + 1, did: on.did || did });
  };
  const leave = () => setTour(null);

  // Looks again and again, because the screen is theirs: they can open, close and change anything meanwhile
  const check = useEffectEvent(() => {
    if (needs) {
      if (!tour.needs(getData() ?? data, now)) {
        setNeeds(null);
        began.current = 0;
      }
      return;
    }
    if (!step || away) return setTarget(null);
    const at = look();
    if (!at) return;
    if (!began.current) {
      began.current = performance.now();
      was.current = at.data;
      if (on.at === 0 && tour.opens) ui.openResult(tour.opens(at.data, now));
      return;
    }
    if (step.skip?.(at)) return go(false);
    if (step.done?.(at)) {
      byHand.current = false;
      return go(true);
    }
    const found = step.find(at);
    setReady(step.enough ? step.enough(at) : !step.done);
    setTarget((before) => (!found ? null : before?.el === found && before.at === on.at ? before : { el: found, at: on.at }));
    setLost(!found && performance.now() - began.current > PATIENCE);
    if (found) setWords(typeof step.say === "string" ? step.say : step.say(at));
  });
  useEffect(() => {
    const soon = window.setTimeout(check);
    const timer = window.setInterval(check, 140);
    return () => {
      window.clearTimeout(soon);
      window.clearInterval(timer);
    };
  }, [on.at]);

  // Someone on a keyboard, or with a screen reader, gets taken to the thing itself
  const arrive = useEffectEvent((el: HTMLElement) => {
    if (byHand.current && (step?.done || step?.enough)) focusable(el)?.focus({ preventScroll: true });
    byHand.current = true;
  });
  const found = target?.at === on.at;
  useEffect(() => {
    if (found && target) arrive(target.el);
    // Only when a step first finds its thing, not when that thing changes while they're using it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on.at, found]);

  const shared = { title: tour.title, onLeave: leave };
  if (needs)
    return (
      <Bubble {...shared} words={needs.say}>
        <Button
          size="sm"
          onClick={() => {
            const { act: next } = needs.todo;
            if (next.do === "go" || next.do === "result") leave();
            act(next);
          }}
        >
          {needs.todo.label}
        </Button>
      </Bubble>
    );
  if (!step)
    return (
      <Bubble {...shared} words={on.did ? tour.end : "That's the idea. It's here whenever you want it."}>
        <Button size="sm" onClick={leave}>
          Done
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            leave();
            ui.go(`/learn/${tour.more}`);
          }}
        >
          Read more
        </Button>
      </Bubble>
    );
  if (away)
    return (
      <Bubble {...shared} words="This goes on at This Week, whenever you like.">
        <Button size="sm" onClick={() => ui.go(tour.path)}>
          Take me there
        </Button>
      </Bubble>
    );
  if (!target)
    return lost ? (
      <Bubble {...shared} words="What comes next isn't on the screen right now.">
        <Button size="sm" onClick={() => go(false)}>
          Go on without it
        </Button>
      </Bubble>
    ) : null;
  const waits = !ready && Boolean(step.done || step.enough);
  return (
    <Bubble {...shared} words={words} target={target.el} above={step.above}>
      {waits ? (
        <Button size="sm" variant="ghost" className="-ml-3!" onClick={() => go(false)}>
          Skip this
        </Button>
      ) : (
        <Button size="sm" onClick={() => go(Boolean(step.enough))}>
          {step.next ?? "Go on"}
        </Button>
      )}
    </Bubble>
  );
}
