"use client";

import { useState } from "react";
import { CategoryLabel } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { Lit } from "@/components/shared/lit";
import { Page } from "@/components/shared/page";
import { SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { colorOf, findBlock, nameOfBlock } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Handoff } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { bigText, QuietLine } from "../today/bits";
import { HandoffFace } from "./face";
import { asideNow, cameBack, isDue, nameOf, outNow, whatOf, whenToCheck } from "./handoffs";
import { PersonMenu } from "./person";
import { HandOver } from "./pick";
import { isStill } from "@/components/shared/motion";

/** Who has what, and who to check in with. The Results stay yours. */
export function LeverageScreen() {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const [picked, setPicked] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const out = outNow(data);
  const back = cameBack(data);
  const aside = asideNow(data);
  const due = out.filter((one) => isDue(one, now));
  // What someone picked, or just answered, stays on the light
  const first = [...out, ...back].find((one) => one.id === picked) ?? due[0] ?? out[0];
  const waiting = due.filter((one) => one !== first);
  const open = (one: Handoff) => ui.openHandoff({ blockId: one.blockId, actionId: one.actionId, handoffId: one.id });
  const pick = (id: string) => {
    setPicked(id);
    window.scrollTo({ top: 0, behavior: isStill() ? "instant" : "smooth" });
  };
  // What's on the light isn't said twice
  const rest = out.filter((one) => one !== first);
  // A whole Result that came back: saying it's reached comes first, then the thank-you
  const toReach = Boolean(first && back.includes(first) && !first.actionId && !findBlock(data, first.blockId)?.achievedOn);
  const thanked = back.filter((one) => one !== first);
  const holding = data.people.filter((person) => rest.some((one) => one.personId === person.id));
  const others = data.people.filter((person) => !holding.includes(person));

  return (
    <Page
      title={
        <>
          With others <Tip id="leverage" />
        </>
      }
      actions={first && <HandOver variant="ghost" />}
    >
      {first ? (
        <div className={colorOf(data, findBlock(data, first.blockId)?.categoryId)}>
          <Lit up={back.includes(first) ? 1 : 0.55} aria-label={whatOf(data, first)} className="flex min-h-[20rem] flex-col justify-end p-6 pt-28 md:min-h-[17.5rem] md:p-9 md:pt-12">
            <div className="flex flex-col gap-3 md:max-w-[62%]" key={first.id}>
              <HandoffFace
                handoff={first}
                onStay={() => setPicked(first.id)}
                more={
                  <>
                    <Button variant={toReach ? "secondary" : back.includes(first) ? "primary" : "ghost"} className={back.includes(first) ? "" : "max-md:-ml-3.5!"} onClick={() => open(first)}>
                      {back.includes(first) ? `Thank ${short(nameOf(data, first.personId))}` : "Open"}
                    </Button>
                    {picked && due.length > 0 && !due.includes(first) && (
                      <Button variant="ghost" onClick={() => setPicked(null)}>
                        Next check-in
                      </Button>
                    )}
                  </>
                }
              />
            </div>
          </Lit>
        </div>
      ) : (
        <Nobody />
      )}

      {waiting.length > 0 && (
        <section aria-labelledby="also" className="mt-10">
          <SectionTitle id="also">Also good to check in on</SectionTitle>
          <div className="mt-1">
            {waiting.slice(0, more ? undefined : 3).map((one) => (
              <QuietLine
                key={one.id}
                actions={
                  <Button size="sm" variant="ghost" aria-label={`Check in with ${nameOf(data, one.personId)} about ${whatOf(data, one)}`} onClick={() => pick(one.id)}>
                    Check in
                  </Button>
                }
              >
                <span className="text-ink">{nameOf(data, one.personId)}</span>, {whatOf(data, one)}
              </QuietLine>
            ))}
          </div>
          {!more && waiting.length > 3 && (
            <Button size="sm" variant="ghost" className="-ml-3! mt-1" onClick={() => setMore(true)}>
              More check-ins
            </Button>
          )}
        </section>
      )}

      {holding.length > 0 && (
        <div className="mt-14 flex flex-col gap-12">
          {holding.map((person) => (
            <section key={person.id} aria-label={`With ${person.name}`} className="grid gap-x-8 gap-y-3 md:grid-cols-[11rem_minmax(0,1fr)]">
              <PersonMenu person={person} holds />
              <ul className="flex flex-col gap-5">
                {rest
                  .filter((one) => one.personId === person.id)
                  .map((one) => (
                    <li key={one.id}>
                      <Row handoff={one} now={now} onOpen={() => open(one)} />
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {aside.length > 0 && (
        <section aria-labelledby="aside" className="mt-14">
          <SectionTitle id="aside">Set aside</SectionTitle>
          <div className="mt-1">
            {aside.map((one) => (
              <QuietLine
                key={one.id}
                actions={
                  <Button size="sm" variant="ghost" aria-label={`Open: ${whatOf(data, one)}, with ${nameOf(data, one.personId)}`} onClick={() => open(one)}>
                    Open
                  </Button>
                }
              >
                <span className="text-ink">{nameOf(data, one.personId)}</span>, {whatOf(data, one)}
              </QuietLine>
            ))}
          </div>
        </section>
      )}

      {thanked.length > 0 && <CameBack list={thanked} onOpen={open} />}

      {others.length > 0 && (
        <section aria-labelledby="others" className="mt-14">
          <SectionTitle id="others">Your people</SectionTitle>
          <ul className="mt-2 flex flex-wrap gap-x-6">
            {others.map((person) => (
              <li key={person.id} className="max-w-full">
                <PersonMenu person={person} holds={data.handoffs.some((one) => one.personId === person.id)} small />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}

const short = (name: string) => (name.length > 18 ? "them" : name);

/** What they have, and why it matters. Pressing it opens the whole hand-off. */
function Row({ handoff, now, onOpen }: { handoff: Handoff; now: string; onOpen: () => void }) {
  const data = useData();
  const block = findBlock(data, handoff.blockId);
  return (
    <button type="button" onClick={onOpen} className={`${colorOf(data, block?.categoryId)} press -m-2 block w-[calc(100%+1rem)] cursor-pointer rounded-control p-2 text-left hover:bg-subtle`}>
      <span dir="auto" className="block text-body font-medium text-pretty wrap-anywhere">{whatOf(data, handoff)}</span>
      <span dir="auto" className="mt-0.5 block text-label text-pretty wrap-anywhere text-muted">{handoff.why || (handoff.actionId ? nameOfBlock(block) : "Why does it matter? Open it and say so.")}</span>
      <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted">
        <CategoryLabel id={block?.categoryId ?? ""} />
        {handoff.due && <span>By {inSentence(handoff.due)}</span>}
        <span>{whenToCheck(handoff, now)}</span>
      </span>
    </button>
  );
}

const SHOWN = 5;
/** Done by someone who took it on. Worth a thank-you. */
function CameBack({ list, onOpen }: { list: Handoff[]; onOpen: (handoff: Handoff) => void }) {
  const data = useData();
  const [all, setAll] = useState(false);
  return (
    <section aria-labelledby="back" className="mt-14">
      <SectionTitle id="back">Came back done</SectionTitle>
      <ul className="mt-1">
        {(all ? list : list.slice(0, SHOWN)).map((one) => {
          const name = nameOf(data, one.personId);
          return (
            <li key={one.id} className={`${colorOf(data, findBlock(data, one.blockId)?.categoryId)} flex items-start gap-2.5 border-b border-line py-2.5 last:border-0`}>
              <Icon name="check" className="mt-1 text-life-ink md:mt-2.5" />
              <p className="min-w-0 flex-1 text-body text-pretty wrap-anywhere md:py-1.5">
                {whatOf(data, one)} <span dir="auto" className="block text-label text-muted">{name}</span>
              </p>
              <Button size="sm" variant="ghost" className="-mr-3! shrink-0" aria-label={`Thank ${name} for: ${whatOf(data, one)}`} onClick={() => onOpen(one)}>
                Say thank you
              </Button>
            </li>
          );
        })}
      </ul>
      {!all && list.length > SHOWN && (
        <Button size="sm" variant="ghost" className="-ml-3! mt-1" onClick={() => setAll(true)}>
          Earlier ones
        </Button>
      )}
    </section>
  );
}

/** Nothing handed over yet: one good question, and a way to start */
function Nobody() {
  const question = "What could someone else do, and do well?";
  return (
    <Lit up={0.45} aria-label={question} className="flex min-h-[20rem] flex-col justify-end p-6 pt-28 md:min-h-[17.5rem] md:p-9 md:pt-12">
      <div className="flex flex-col gap-3 md:max-w-[62%]">
        <h2 className={bigText(question)}>{question}</h2>
        <p className="text-body text-pretty md:text-title">Give them the Result and the why, and check in along the way. It stays yours to look after.</p>
        <div className="mt-3">
          <HandOver variant="primary" />
        </div>
      </div>
    </Lit>
  );
}
