"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { achieve } from "@/lib/data/actions";
import { findBlock, findCategory, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Handoff } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { bigText, useKept } from "../today/bits";
import { addHelp, cameDone, checksLeft, goingWell, isBack, isDue, nameOf, needsMe, partDone, questionFor, saidYes, takeBack, whatOf } from "./handoffs";

/**
 * One hand-off on the light: what it is and why it matters, then whatever is next.
 * On a check-in day that's the question to ask and three answers, each one tap.
 */
export function HandoffFace({ handoff, more, early = true, onStay, onWhy }: { handoff: Handoff; /** Other things to do here, after the answers */ more?: ReactNode; /** Offers to check in before the day comes */ early?: boolean; /** Answered, and there is more to do with this one */ onStay?: () => void; /** The why can be changed right here */ onWhy?: (why: string) => void }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  // What's half typed about the help they need is still here after leaving
  const [help, setHelp] = useKept(`help-${handoff.id}`);
  const [helping, setHelping] = useState(Boolean(help));
  const [asking, setAsking] = useState(false);
  const [rest, setRest] = useKept(`left-${handoff.id}`);
  const [parting, setParting] = useState(false);
  const block = findBlock(data, handoff.blockId);
  const name = nameOf(data, handoff.personId);
  const what = whatOf(data, handoff);
  const back = isBack(data, handoff);
  const due = !back && isDue(handoff, now);
  const next = checksLeft(handoff)[0];
  const asked = !back && handoff.status === "asked";
  const small = asked ? `Asking ${name}` : back ? `${name} did it` : due ? `Check in with ${name}` : next ? `With ${name}. Next check-in ${inSentence(next.day)}` : `With ${name}`;

  if (helping && !back)
    return (
      <OneLine
        question={`What does ${name} need from you?`}
        add="Add it to the plan"
        text={help}
        onText={setHelp}
        onAdd={() => {
          update((draft) => addHelp(draft, handoff.id, help), "It's in the plan now");
          setHelp("");
          setHelping(false);
        }}
        onSkip={() => {
          setHelp("");
          setHelping(false);
        }}
      />
    );

  if (parting && !back)
    return (
      <OneLine
        question={`What's left with ${name}?`}
        add="Keep that with them"
        text={rest}
        onText={setRest}
        onAdd={() => {
          update((draft) => partDone(draft, handoff.id, rest), "Part of it is done");
          setRest("");
          setParting(false);
          setAsking(false);
        }}
        onSkip={() => setParting(false)}
      />
    );

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label wrap-anywhere">
        <span className="font-medium">{small}</span>
        <span dir="auto">{findCategory(data, block?.categoryId ?? null)?.name}</span>
      </div>
      <h2 dir="auto" className={bigText(what)}>{what}</h2>
      {handoff.actionId && (
        <p className="text-label text-pretty wrap-anywhere">
          For:{" "}
          <button type="button" onClick={() => block && ui.openResult(block.id)} className="cursor-pointer text-left underline underline-offset-4 max-md:min-h-11">
            {nameOfBlock(block)}
          </button>
        </p>
      )}
      {onWhy ? (
        <InlineText label={`Why it matters, for ${name} too`} placeholder="Why does it matter?" value={handoff.why} onChange={onWhy} className="text-body md:text-title" />
      ) : (
        handoff.why && <p dir="auto" className="text-body text-pretty wrap-anywhere line-clamp-4 md:text-title">{handoff.why}</p>
      )}
      {asked ? (
        <>
          <p className="mt-3 text-title font-medium text-pretty">Ask {name}: “Will you take this on?”</p>
          <div className="mt-1 flex flex-wrap gap-2" role="group" aria-label={`What did ${name} say?`}>
            <Button
              variant={early ? "primary" : "secondary"}
              onClick={() => {
                onStay?.();
                update((draft) => saidYes(draft, handoff.id), `${name} has it now`);
              }}
            >
              They said yes
            </Button>
            <Button variant="ghost" onClick={() => update((draft) => takeBack(draft, handoff.id), "It's yours again")}>
              Not this time
            </Button>
            {more}
          </div>
        </>
      ) : due || (asking && !back) ? (
        <>
          <p className="mt-3 text-title font-medium text-pretty">Ask {name}: “{questionFor(handoff)}”</p>
          <div className="mt-1 flex flex-wrap gap-2" role="group" aria-label={`How is it going with ${name}?`}>
            <Button
              onClick={() => {
                setAsking(false);
                update((draft) => goingWell(draft, handoff.id), `Good. ${name} has it.`);
              }}
            >
              Going well
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                onStay?.();
                setAsking(false);
                update((draft) => needsMe(draft, handoff.id), "You'll check in again tomorrow");
                setHelping(true);
              }}
            >
              Needs me
            </Button>
            {handoff.actionId && (
              <Button
                variant="secondary"
                onClick={() => {
                  onStay?.();
                  setParting(true);
                }}
              >
                Part of it
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => {
                onStay?.();
                update((draft) => cameDone(draft, handoff.id), `${name} did it`);
              }}
            >
              Done
            </Button>
            {more}
          </div>
        </>
      ) : back && !handoff.actionId && block && !block.achievedOn ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            icon={<Icon name="check" />}
            onClick={() => {
              update((draft) => achieve(draft, block.id));
              ui.celebrate(block.id);
            }}
          >
            I got this Result
          </Button>
          {more}
        </div>
      ) : (
        (more || (early && !back)) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {early && !back && (
              <Button variant="secondary" onClick={() => setAsking(true)}>
                Check in now
              </Button>
            )}
            {more}
          </div>
        )
      )}
    </>
  );
}

/** One more thing to say. What they need goes into the plan, so it isn't another thing to remember. */
function OneLine({ question, add: label, text, onText, onAdd, onSkip }: { question: string; add: string; text: string; onText: (text: string) => void; onAdd: () => void; onSkip: () => void }) {
  const add = () => text.trim() && onAdd();
  return (
    <div className="flex flex-col gap-3 [--aui-placeholder:#fff]">
      <InlineText autoFocus label={question} placeholder={question} value={text} onChange={onText} onDone={add} className={bigText(text || question)} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={!text.trim()} onClick={add}>
          {label}
        </Button>
        <Button variant="ghost" onClick={onSkip}>
          Not now
        </Button>
      </div>
    </div>
  );
}
