"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Page } from "@/components/shared/page";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data/store";
import { Day } from "./day";
import { daysOf } from "./entries";
import { Example } from "./example";
import { LookBack } from "./look-back";
import { lightOf, Newest, toldFirst } from "./newest";
import { hasKept, Write } from "./write";

/** The proof that life is being lived: the last good thing on the light, and every other day that had something in it below */
export function JournalScreen() {
  const params = useSearchParams();
  const back = params.get("back");
  if (back) return <LookBack key={`${back}-${params.get("part")}`} span={back} part={params.get("part") ?? ""} />;
  return <Days at={params.get("day")} writing={params.has("write")} />;
}

const STEP = 14;

function Days({ at, writing }: { /** A day to open at */ at: string | null; writing: boolean }) {
  const data = useData();
  const now = useToday();
  const days = useMemo(() => daysOf(data), [data]);
  const [write, setWrite] = useState(() => writing || hasKept());
  const [id, setId] = useState<string | null>(null);
  const start = at ? days.findIndex((day) => day.day === at) : -1;
  const [count, setCount] = useState(Math.max(STEP, start + STEP));
  // Another day was asked for while the page is open, for example from search
  const [was, setWas] = useState(at);
  if (at !== was) {
    setWas(at);
    setCount(Math.max(count, start + STEP));
  }
  const editing = {
    id,
    set: (next: string | null) => {
      setId(next);
      if (id && !next) focusBack(`entry-${id}`);
    },
  };
  const stopWriting = () => {
    setWrite(false);
    focusBack("journal-add");
  };
  useOpenAt(start > 0 ? at : null);

  const [newest] = days;
  const light = write ? undefined : lightOf(days);
  return (
    <Page title="Journal">
      {light ? <Newest day={light} now={now} editing={editing} onWrite={() => setWrite(true)} /> : <Write onDone={newest && stopWriting} />}
      {newest ? (
        <div className="mt-12 flex flex-col gap-12 md:mt-14 md:gap-14">
          {days.slice(0, count).map((day) => (
            <Day key={day.day} day={day} now={now} except={day === light ? toldFirst(day) : undefined} editing={editing} />
          ))}
          {count < days.length && <Earlier key={count} onMore={() => setCount(count + STEP)} />}
        </div>
      ) : (
        <Example />
      )}
    </Page>
  );
}

/** The focus returns to where someone was, unless they already went somewhere else */
const focusBack = (id: string) =>
  requestAnimationFrame(() => {
    if (document.activeElement === document.body) document.getElementById(id)?.focus({ preventScroll: true });
  });

/** Goes to a day from the address, once it's on the page */
function useOpenAt(day: string | null) {
  useEffect(() => {
    if (!day) return;
    const at = document.getElementById(`day-${day}`);
    at?.scrollIntoView();
    at?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  }, [day]);
}

/** More days arrive as someone scrolls toward them, so years of them stay quick */
function Earlier({ onMore }: { onMore: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const more = useRef(onMore);
  useEffect(() => {
    more.current = onMore;
  });
  useEffect(() => {
    const watch = new IntersectionObserver(([seen]) => seen.isIntersecting && more.current(), { rootMargin: "800px" });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={box} className="md:pl-44">
      <Button variant="ghost" className="-ml-3.5!" onClick={onMore}>
        Earlier days
      </Button>
    </div>
  );
}
