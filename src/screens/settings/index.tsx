"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Page } from "@/components/shared/page";
import { useUi } from "@/components/shared/ui-context";
import { useData } from "@/lib/data/store";
import { Ai } from "./ai";
import { Coaching } from "./coaching";
import { Look } from "./look";
import { leaveBy, useReturn } from "./own-page";
import { Part, PartLink } from "./part";
import { Reminders } from "./reminders";
import { Saved } from "./saved";
import { TakeACopy } from "./take-a-copy";
import { TryIt } from "./try-it";
import { COACHING, lookOf, REMINDERS } from "./words";
import { You } from "./you";

/**
 * Settings. Small things open in place, one at a time, and every row says how things are now, so most visits end without opening any.
 * aiStatus is the one line about the AI, like "There's no key on this computer, so simple rules do this for now."
 */
export function SettingsScreen({ aiStatus }: { aiStatus?: ReactNode }) {
  const { settings } = useData();
  const ui = useUi();
  const [open, onOpen] = useOpenPart();
  useReturn();
  const go = (id: string) => {
    leaveBy(id);
    ui.go(`/settings/${id}`);
  };
  const part = (id: string) => ({ id, open: open === id, onOpen });
  const wanted = REMINDERS.filter(({ id }) => settings.reminders[id]).map(({ short }) => short);
  return (
    <Page title="Settings">
      <You />
      <Group name="While you plan">
        <Part {...part("coaching")} name="Coaching" now={COACHING[settings.coaching].name}>
          <Coaching />
        </Part>
        <Part {...part("ai")} name="AI" now={settings.ai ? "When you ask" : "Off"}>
          <Ai status={aiStatus} />
        </Part>
        <Part {...part("reminders")} name="Reminders" now={wanted.length ? capital(`${new Intl.ListFormat("en-US").format(wanted)}, once in your calendar`) : "None"}>
          <Reminders />
        </Part>
        <PartLink id="calendars" name="Calendars" now="Not possible yet" onGo={go} />
        <Part {...part("look")} name="How it looks" now={lookOf(settings)}>
          <Look />
        </Part>
      </Group>
      <Group name="Your plans">
        <Part {...part("saved")} name="Where they’re saved" now="Only in this browser">
          <Saved />
        </Part>
        <Part {...part("copy")} name="Take a copy, or bring plans in">
          <TakeACopy />
        </Part>
        <PartLink id="account" name="Account" now="Not possible yet" onGo={go} />
        <PartLink id="delete" name="Delete everything" onGo={go} />
      </Group>
      <TryIt />
    </Page>
  );
}

const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

const Group = ({ name, children }: { name: string; children: ReactNode }) => (
  <section aria-label={name} className="mt-12 md:mt-14">
    <h2 className="text-label text-muted">{name}</h2>
    <ul className="mt-1">{children}</ul>
  </section>
);

/** Which part is open. The address remembers it for a reload and for links, without adding steps to Back. */
function useOpenPart() {
  const asked = useSearchParams().get("open") ?? "";
  const [open, setOpen] = useState(asked);
  // Someone followed a link to one of them
  useEffect(() => {
    if (asked && window.scrollY === 0) document.getElementById(`row-${asked}`)?.scrollIntoView({ block: "center", behavior: "instant" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const held = useRef<{ id: string; top: number } | null>(null);
  // One above may have closed. The row that was pressed stays under the finger.
  useLayoutEffect(() => {
    if (!held.current) return;
    const { id, top } = held.current;
    held.current = null;
    const now = document.getElementById(`row-${id}`)?.getBoundingClientRect().top ?? top;
    window.scrollBy({ top: now - top, behavior: "instant" });
  }, [open]);
  const toggle = (id: string) => {
    const next = open === id ? "" : id;
    held.current = { id, top: document.getElementById(`row-${id}`)?.getBoundingClientRect().top ?? 0 };
    setOpen(next);
    window.history.replaceState(null, "", next ? `?open=${next}` : window.location.pathname);
  };
  return [open, toggle] as const;
}
