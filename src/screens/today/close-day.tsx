"use client";

import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { addWin, dayIn } from "@/lib/data/actions";
import { blocksOn, colorOf, dayPlan } from "@/lib/data/select";
import { say, update, useData } from "@/lib/data/store";
import type { Day, Win } from "@/lib/data/types";
import { inSentence, today } from "@/lib/dates";
import { Ask, Pill } from "./bits";
import { capital, closeDay } from "./day";
import { Moment } from "./moment";
import { Settle } from "./settle";
import { takeDraft } from "@/components/shared/use-draft";

export type CloseDayProps = { day: string; onClose: () => void };

/** Ending a day: celebrate first, then give everything that's left a place, then let it go */
export function CloseDay({ day, onClose }: CloseDayProps) {
  const data = useData();
  const [goes, setGoes] = useState<Record<string, Day | null>>({});
  const [ending, setEnding] = useState(false);
  const plan = dayPlan(data, day);
  const wins = data.wins.filter((win) => win.day === day);
  const now = day === today();
  const name = inSentence(day);
  const again = plan.closedOn !== null;
  const write = (key: "learned" | "who", text: string) => update((draft) => void (dayIn(draft, day)[key] = text), { merge: `${key}-${day}` });
  const add = (kind: Win["kind"]) => (text: string) => update((draft) => addWin(draft, text, kind, { day }));

  const leave = () => {
    say(`${capital(name)} is closed`, true);
    onClose();
  };

  if (ending)
    return (
      <Moment label={`${capital(name)} is closed`} small={`${capital(name)} is closed. Nothing has to follow you to bed.`} action={now ? "Good night" : "Done"} onAction={leave} onLeave={leave}>
        <p className="settle text-result font-medium tracking-tight text-balance wrap-anywhere md:text-display" style={{ animationDelay: "500ms" }}>
          {wins[0]?.text || (data.settings.name ? `Rest well, ${data.settings.name}.` : "Rest well.")}
        </p>
        {plan.who && (
          <p className="settle mt-5 text-title wrap-anywhere" style={{ animationDelay: "800ms" }}>
            Who you were: {plan.who}
          </p>
        )}
      </Moment>
    );

  return (
    <Dialog
      open
      size="lg"
      width={680}
      title={now ? "Close the day" : `Close ${name}`}
      onOpenChange={(open) => !open && onClose()}
      footer={
        <Button
          size="lg"
          onClick={() => {
            // What's still in the line counts too
            const great = takeDraft(`win-${day}`);
            update((draft) => {
              if (great) addWin(draft, great, "win", { day });
              closeDay(draft, day, goes);
            });
            setEnding(true);
          }}
        >
          {again ? "Close it again" : "Close the day"}
        </Button>
      }
    >
      <div className="flex flex-col gap-10 pb-3 text-body text-ink">
        <section aria-label="Celebrate">
          <div data-autofocus tabIndex={-1} className="outline-none">
            <Ask
              name={`win-${day}`}
              question={`What was great ${name === "today" || name === "yesterday" ? name : "that day"}?`}
              up={Math.min(0.35 + wins.length * 0.12, 0.95)}
              answers={[
                { label: "A win", add: add("win") },
                { label: "A magic moment", add: add("moment") },
              ]}
              foot="A win, or a moment you want to remember."
              className="min-h-[15rem]! pt-20! md:pt-10!"
            />
          </div>
          <ul className="mt-3">
            {wins.map((win) => (
              <WinLine key={win.id} win={win} />
            ))}
          </ul>
          <Finished day={day} />
          <Who day={day} value={plan.who ?? ""} onChange={(text) => write("who", text)} />
          <div className="mt-6">
            <h3 className="text-label text-muted">What did you learn?</h3>
            <InlineText label="What did you learn?" placeholder="Something to take with you" value={plan.learned} onChange={(text) => write("learned", text)} className="mt-1 text-title" />
          </div>
        </section>

        <Settle day={day} goes={goes} onGo={(id, to) => setGoes({ ...goes, [id]: to })} />
      </div>
    </Dialog>
  );
}

function WinLine({ win }: { win: Win }) {
  const data = useData();
  return (
    <li className={`${colorOf(data, win.categoryId)} settle flex items-start gap-3 border-b border-line py-1.5 last:border-0`}>
      <span className="mt-2.5 text-life-ink">
        <Icon name={win.kind === "win" ? "check" : "spark"} />
      </span>
      <span className="min-w-0 flex-1 py-1.5">
        {win.blockId ? (
          <span dir="auto" className="wrap-anywhere">{win.text}</span>
        ) : (
          <InlineText
            label={win.kind === "win" ? "Win" : "Magic moment"}
            value={win.text}
            onChange={(text) =>
              update(
                (draft) => {
                  const found = draft.wins.find((one) => one.id === win.id);
                  if (found) found.text = text;
                },
                { merge: `win-${win.id}` },
              )
            }
          />
        )}
      </span>
      {!win.blockId && <IconButton size="sm" className="mt-1!" label={`Remove ${win.text}`} icon={<Icon name="close" size={14} />} onClick={() => update((draft) => void (draft.wins = draft.wins.filter((one) => one.id !== win.id)), "Removed")} />}
    </li>
  );
}

/** What got done today can be a win too, in one tap. */
function Finished({ day }: { day: Day }) {
  const data = useData();
  const said = new Set(data.wins.map((win) => win.text));
  const done = data.blocks.flatMap((block) => block.actions.filter((action) => action.status === "done" && action.doneOn === day && action.text && !said.has(action.text)).map((action) => ({ action, block })));
  if (!done.length) return null;
  return (
    <div className="mt-4">
      <h3 className="text-label text-muted">You finished these. Was one of them great?</h3>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {done.slice(0, 8).map(({ action, block }) => (
          <li key={action.id} className={`${colorOf(data, block.categoryId)} max-w-full`}>
            <Pill onClick={() => update((draft) => addWin(draft, action.text, "win", { day, categoryId: block.categoryId }))}>
              <Icon name="check" size={14} className="text-life-ink" />
              <span dir="auto" className="min-w-0">{action.text}</span>
            </Pill>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The course asks who you were, not only what you did. The day's own roles are one tap away. */
function Who({ day, value, onChange }: { day: Day; value: string; onChange: (text: string) => void }) {
  const data = useData();
  const roles = [...new Set(blocksOn(data, day).map((block) => block.role.trim()))].filter((role) => role && !value.toLowerCase().includes(role.toLowerCase()));
  return (
    <div className="mt-6">
      <h3 className="flex items-center gap-1 text-label text-muted">
        Who were you {day === today() ? "today" : "that day"}? <Tip id="roles" />
      </h3>
      <InlineText label="Who were you?" placeholder="In words that lift you" value={value} onChange={onChange} className="text-title" />
      {roles.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {roles.map((role) => (
            <li key={role} className="max-w-full">
<Pill onClick={() => onChange(value.trim() ? `${value.trim()}, ${role}` : role)}>{role}</Pill>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
