"use client";

import { useDraft as useTyped } from "@/components/shared/use-draft";
import { useId, useState } from "react";
import { ActionList } from "@/components/shared/action-list";
import { Icon } from "@/components/shared/icon";
import { Lit } from "@/components/shared/lit";
import { Sheet } from "@/components/shared/sheet";
import { InlineText, SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { colorOf, findBlock, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day, Handoff } from "@/lib/data/types";
import { duration, today } from "@/lib/dates";
import { bigText, MenuWord } from "../today/bits";
import { HandoffFace } from "./face";
import { checksLeft, firstCheck, freeOrKeep, handOver, isBack, messageFor, nameOf, notYet, personNamed, takeBack, thanksFor, timeAhead, whatOf } from "./handoffs";
import { copy, Message, messageOf } from "./message";
import { Detail, When } from "./when";
import { knownAs, Who } from "./who";

export type HandoffSheetProps = { blockId: string; actionId: string | null; handoffId?: string; onClose: () => void };

const ROUND = "press float absolute top-4 right-4 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-subtle md:top-5 md:right-5 md:size-9";

/** Giving someone a Result and its why, while it stays yours to look after */
export function HandoffSheet({ blockId, actionId, handoffId, onClose }: HandoffSheetProps) {
  const data = useData();
  const block = findBlock(data, blockId);
  const handoff = data.handoffs.find((one) => one.id === handoffId) ?? data.handoffs.find((one) => one.blockId === blockId && one.actionId === actionId);
  if (!block) return null;
  return handoff ? <Given key={handoff.id} block={block} handoff={handoff} onClose={onClose} /> : <Giving block={block} actionId={actionId} onClose={onClose} />;
}

/* ---- Handing it over ---- */

type Draft = { name: string; why: string; due: Day | null; /** null: the day we suggest */ days: Day[] | null };

/** What's being filled in survives closing the sheet and reloading */
function useDraft(key: string, blank: Draft) {
  const name = `rpm-typing-${key}`;
  const [draft, setDraft] = useState<Draft>(() => {
    try {
      return { ...blank, ...JSON.parse(sessionStorage.getItem(name) ?? "{}") };
    } catch {
      return blank;
    }
  });
  const change = (next: Partial<Draft>) => {
    const all = { ...draft, ...next };
    setDraft(all);
    try {
      sessionStorage.setItem(name, JSON.stringify(all));
    } catch {
      // Without a place to keep it, a reload starts again
    }
  };
  return [draft, change] as const;
}

function Giving({ block, actionId, onClose }: { block: Block; actionId: string | null; onClose: () => void }) {
  const data = useData();
  const field = useId();
  const what = whatOf(data, { blockId: block.id, actionId });
  const [draft, change] = useDraft(`hand-${block.id}-${actionId}`, { name: "", why: block.purpose, due: block.by, days: null });
  const { why, due } = draft;
  const [typed, setTyped] = useTyped(`who-${block.id}-${actionId}`);
  // A name that's typed but not added yet counts too
  const name = draft.name || knownAs(data.people.map((person) => person.name.trim()), typed.trim());
  // Before it's needed: the day it's due, or else the next time that's planned for it
  const planned = data.slots.flatMap((slot) => (slot.blockId === block.id && slot.day && slot.day >= today() ? [slot.day] : [])).sort()[0] ?? null;
  const days = draft.days ?? [firstCheck(due ?? planned, !actionId)];
  // The draft stays, so Undo and taking it back bring these words back too
  const give = () => {
    change({ name });
    setTyped("");
    update((data) => void handOver(data, { personId: personNamed(data, name), blockId: block.id, actionId, why: why.trim(), due, days }), `Ready to ask ${name}`);
  };
  return (
    <Sheet
      label={`Hand over: ${what}`}
      onClose={onClose}
      focus={data.people.length ? undefined : field}
      className={colorOf(data, block.categoryId)}
      footer={
        <>
          <p className="text-label text-pretty text-muted">{name ? "Nothing gets sent. Next, you get a message to copy." : "Choose who first. Nothing gets sent."}</p>
          <Button size="lg" className="shrink-0" disabled={!name} onClick={give}>
            {name ? <span className="max-w-[9rem] truncate md:max-w-[14rem]">Hand it to {name}</span> : "Hand it over"}
          </Button>
        </>
      }
    >
      <Close onClose={onClose} />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Lit up={0.5} className="flex flex-col gap-3 rounded-none px-5 pt-28 pb-7 md:px-10 md:pt-14 md:pb-10">
          <div className="flex flex-col gap-3 md:max-w-[62%]">
            <p className="text-label font-medium">{actionId ? "Hand over" : "Hand over the whole Result"}</p>
            <h2 dir="auto" className={bigText(what)}>{what}</h2>
            {actionId && <p className="text-label text-pretty wrap-anywhere">For: {nameOfBlock(block)}</p>}
          </div>
        </Lit>
        <div className="flex flex-col gap-9 px-5 py-7 md:px-10 md:py-9">
          <section className="flex flex-col gap-3">
            <SectionTitle>
              Who could take this on? <Tip id="leverage" />
            </SectionTitle>
            <Who id={field} chosen={draft.name} onChoose={(name) => change({ name })} text={typed} onText={setTyped} />
          </section>
          <Why name={name} value={why} onChange={(why) => change({ why })} />
          <section aria-label="When">
            <When due={due} days={days} onDue={(due) => change({ due })} onDays={(days) => change({ days })} />
          </section>
        </div>
      </div>
    </Sheet>
  );
}

const Close = ({ onClose }: { onClose: () => void }) => (
  <button type="button" aria-label="Close" title="Close" onClick={onClose} className={ROUND}>
    <Icon name="close" size={18} />
  </button>
);

function Why({ name, value, onChange }: { name: string; value: string; onChange: (why: string) => void }) {
  return (
    <section>
      <SectionTitle>Why does it matter?</SectionTitle>
      <p className="text-label text-pretty text-muted">{name ? `In words that mean something to ${name} too.` : "In words that mean something to them too."}</p>
      <InlineText label="Why does it matter?" placeholder="It matters because" value={value} onChange={onChange} className="mt-2 text-title" />
    </section>
  );
}

/* ---- Once it's with someone ---- */

function Given({ block, handoff, onClose }: { block: Block; handoff: Handoff; onClose: () => void }) {
  const data = useData();
  const name = nameOf(data, handoff.personId);
  const now = useToday();
  const back = isBack(data, handoff);
  const ask = messageOf(handoff, "message", messageFor(data, handoff));
  const thanks = messageOf(handoff, "thanks", thanksFor(data, handoff));
  const message = back ? thanks : ask;
  const change = (next: Partial<Handoff>, merge?: string) =>
    update(
      (draft) => {
        const found = draft.handoffs.find((one) => one.id === handoff.id);
        if (found) Object.assign(found, next);
      },
      { merge: merge && `${merge}-${handoff.id}` },
    );
  const words = <Message title={back ? `Tell ${name} what it meant` : `Your message to ${name}`} message={message} />;
  const fresh = handoff.status === "asked";
  const time = timeAhead(data, handoff);
  const length = time.reduce((sum, slot) => sum + slot.length, 0);

  return (
    <Sheet
      label={`${whatOf(data, handoff)}, with ${name}`}
      onClose={onClose}
      className={colorOf(data, block.categoryId)}
      footer={
        <>
          <p className="text-label text-pretty text-muted">Nothing gets sent from here.</p>
          <Button size="lg" variant={fresh || back ? "primary" : "secondary"} className="shrink-0" onClick={() => copy(message.text, name)}>
            {back ? "Copy the thank-you" : "Copy the message"}
          </Button>
        </>
      }
    >
      <Close onClose={onClose} />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Lit up={back ? 1 : 0.6} className="rounded-none px-5 pt-28 pb-7 md:px-10 md:pt-14 md:pb-10">
          <div className="flex flex-col gap-3 md:max-w-[62%]">
            <HandoffFace handoff={handoff} early={!fresh || handoff.createdOn !== now} onWhy={(why) => change({ why }, "why")} />
          </div>
        </Lit>
        <div className="flex flex-col gap-9 px-5 py-7 md:px-10 md:py-9">
          {(fresh || back) && words}
          {!back && time.length > 0 && !handoff.freed && !handoff.keepsTime && (
            <section className="settle">
              <p className="text-body text-pretty">
                {length > 0 ? `${duration(length)} of Block Time is` : "Its Block Time is"} still yours. Do you want it back?
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => update((draft) => freeOrKeep(draft, handoff.id, true), "That time is free")}>
                  Free that time
                </Button>
                <Button variant="ghost" onClick={() => update((draft) => freeOrKeep(draft, handoff.id, false))}>
                  Keep it
                </Button>
              </div>
            </section>
          )}
          {!back && (
            <>
              <section aria-label="Details">
                <Detail name="With">
                  <DropdownMenu
                    align="end"
                    title="Who has it?"
                    items={data.people.map((person) => ({ label: person.name, checked: person.id === handoff.personId, onSelect: () => change({ personId: person.id }) }))}
                    trigger={({ triggerProps }) => (
                      <MenuWord {...triggerProps} aria-label={`With ${name}. Change`}>
                        <span dir="auto" className="block max-w-[12rem] truncate">{name}</span>
                      </MenuWord>
                    )}
                  />
                </Detail>
                <When
                  due={handoff.due}
                  days={checksLeft(handoff).map((check) => check.day)}
                  onDue={(due) => change({ due })}
                  onDays={(days) =>
                    change({
                      checkIns: [...handoff.checkIns.filter((check) => check.done || days.includes(check.day)), ...days.filter((day) => !checksLeft(handoff).some((check) => check.day === day)).map((day) => ({ id: `${handoff.id}-${day}-${handoff.checkIns.length}`, day, done: false }))],
                    })
                  }
                />
              </section>
              {!handoff.actionId && !fresh && (
                <section>
                  <SectionTitle>Where it stands</SectionTitle>
                  <ActionList block={block} />
                </section>
              )}
              {!fresh && words}
            </>
          )}
          <div className="-mt-3 -ml-3.5 flex flex-wrap">
            {!back ? (
              <Button
                variant="ghost"
                className="text-muted!"
                onClick={() => {
                  onClose();
                  update((draft) => takeBack(draft, handoff.id), "It's yours again");
                }}
              >
                Take it back
              </Button>
            ) : (
              handoff.status === "done" &&
              !block.achievedOn && (
                <Button variant="ghost" className="text-muted!" onClick={() => update((draft) => notYet(draft, handoff.id), `With ${name} again`)}>
                  It isn&apos;t done yet
                </Button>
              )
            )}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
