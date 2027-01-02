"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { Lit } from "@/components/shared/lit";
import { InlineText } from "@/components/shared/text";
import { Icon } from "@/components/shared/icon";
import { useDictation } from "@/components/shared/use-dictation";
import { Button } from "@/components/ui/button";
import { DropdownMenu, type DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import type { Day } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { capital, nextDays } from "./day";

/** The light at the top of Today. In every state it says the one thing that matters, and the one next step. */
export function Face({ small, children, up = 0.35, actions, className = "", label }: { small?: ReactNode; children: ReactNode; up?: number; actions?: ReactNode; className?: string; label: string }) {
  return (
    <Lit up={up} aria-label={label} className={`flex min-h-[20rem] flex-col justify-end gap-3 p-6 pt-28 md:min-h-[17.5rem] md:p-9 md:pt-12 ${className}`}>
      {small && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label md:max-w-[62%]">{small}</div>}
      <div className="flex flex-col gap-3 md:max-w-[62%]">{children}</div>
      {actions && <div className="mt-3 flex flex-wrap items-center gap-2 [&_.ui-button[data-variant=ghost]]:[--px:14px]">{actions}</div>}
    </Lit>
  );
}

/** Big words that still fit when somebody writes a lot */
export const bigText = (text: string) => `${text.length > 90 ? "text-heading" : "text-result"} font-medium tracking-tight text-pretty wrap-anywhere`;

/** What's being typed is kept through a reload, until it's added */
export function useKept(key: string) {
  const name = `rpm-typing-${key}`;
  const [text, setText] = useState(() => sessionStorage.getItem(name) ?? "");
  const keep = (next: string) => {
    setText(next);
    if (next) sessionStorage.setItem(name, next);
    else sessionStorage.removeItem(name);
  };
  return [text, keep] as const;
}

/** A keyboard is at hand, so a cursor can wait somewhere without covering half a phone */
const hasKeyboard = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
export const focusOn = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus());

type AskProps = {
  /** Keeps what's typed apart from other questions */
  name: string;
  small?: ReactNode;
  question: string;
  /** The same question in a few words, once there are answers. Then the answers are what's big. */
  more?: string;
  up?: number;
  /** The first one is what Enter does */
  answers: { label: string; add: (text: string) => void }[];
  foot?: ReactNode;
  /** The next step, once the question is answered */
  next?: ReactNode;
  /** With a keyboard, the cursor is there from the start */
  ready?: boolean;
  className?: string;
};

/** A question on the light, answered right where it's asked, by typing or talking. The cursor stays for the next answer. */
export function Ask({ name, small, question, more, up, answers, foot, next, ready = false, className = "" }: AskProps) {
  const id = useId();
  const [text, setText] = useKept(name);
  const talk = useDictation((heard) => setText(text ? `${text} ${heard}` : capital(heard)));
  const [first] = useState(ready);
  useEffect(() => {
    if (first && hasKeyboard()) document.getElementById(id)?.focus({ preventScroll: true });
  }, [first, id]);
  const give = (add: (text: string) => void) => {
    if (!text.trim()) return;
    add(text.trim());
    setText("");
    if (hasKeyboard()) focusOn(id);
  };
  const size = more ? "text-title font-medium" : bigText(text || question);
  return (
    <Face small={small} up={up} label={question} className={`${more ? "min-h-[10rem]! pt-16! md:min-h-0! md:pt-8!" : ""} ${className}`} actions={!text.trim() && next}>
      {/* A line to write on, not a field: the cursor and the brighter line show where you are */}
      <div className={`flex gap-1 border-b border-white/45 pb-2 transition-[border-color,box-shadow] duration-150 focus-within:border-white focus-within:shadow-[0_1px_0_#fff] [&_.inline-text]:bg-transparent! [&_.inline-text]:shadow-none! ${more ? "items-center" : "items-start"}`}>
        <div className={`group relative min-w-0 flex-1 ${size}`}>
          {!text && <span aria-hidden="true" className="absolute top-[calc(0.5lh+2px)] -left-1.5 h-[0.9em] w-0.5 -translate-y-1/2 animate-pulse rounded-full bg-white group-focus-within:hidden" />}
          <InlineText id={id} stay label={question} placeholder={more ?? question} value={text} onChange={setText} onDone={() => give(answers[0].add)} />
        </div>
        {talk.can && <IconButton variant="ghost" className="shrink-0" aria-pressed={talk.on} label={talk.on ? "Stop listening" : "Say it instead"} icon={<Icon name={talk.on ? "stop" : "mic"} size={18} />} onClick={talk.toggle} />}
      </div>
      {(talk.on || talk.problem) && (
        <p role="status" className="text-label">
          {talk.problem || talk.saying || "Listening"}
        </p>
      )}
      {text.trim() ? (
        <div className="flex flex-wrap gap-2">
          {answers.map((answer) => (
            <Button key={answer.label} variant="secondary" onClick={() => give(answer.add)}>
              {answer.label}
            </Button>
          ))}
        </div>
      ) : (
        foot && <div className="text-label text-pretty">{foot}</div>
      )}
    </Face>
  );
}

/** A quiet line with something to do about it. Never late, never urgent. */
export function QuietLine({ children, actions }: { children: ReactNode; actions: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line py-2.5 last:border-0">
      <p className="min-w-[55%] flex-1 text-label text-pretty wrap-anywhere text-muted">{children}</p>
      <div className="-mr-[13px] flex flex-wrap items-center max-md:-ml-[13px]">{actions}</div>
    </div>
  );
}

/** Days to move something to, and a way to let it wait */
export const dayItems = (from: Day, pick: (day: Day | null) => void, now?: Day | null): DropdownMenuItem[] => [
  ...nextDays(from).map((day) => ({ label: capital(inSentence(day)), checked: now === undefined ? undefined : now === day, onSelect: () => pick(day) })),
  { label: "Decide the day later", checked: now === undefined ? undefined : now === null, divider: true, onSelect: () => pick(null) },
];

/** One of a few plain choices. on is what happens if nobody chooses, or what was chosen. */
export function Pill({ on, children, ...rest }: { on?: boolean } & React.ComponentPropsWithoutRef<"button">) {
  return (
    <button
      type="button"
      {...rest}
      className={`press inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-[22px] px-3.5 py-1.5 text-left text-label wrap-anywhere md:min-h-9 md:rounded-[18px] md:px-3 ${on ? "bg-life-soft font-medium text-ink" : "text-muted shadow-[inset_0_0_0_1px_var(--aui-border)] hover:text-ink"}`}
    >
      {children}
    </button>
  );
}

/** Did they get it? That, or where it goes instead. */
export function GotIt({ name, where, items, onGot, children }: { name: string; where: string; items: DropdownMenuItem[]; onGot: () => void; children?: ReactNode }) {
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-2">
      <Pill aria-label={`I got it: ${name}`} onClick={onGot}>
        <span className="font-medium text-ink">I got it</span>
      </Pill>
      <DropdownMenu
        title="With its whole plan"
        items={items}
        trigger={({ triggerProps }) => (
          <Pill on {...triggerProps} aria-label={`${where}: ${name}. Change`}>
            {where} <Icon name="down" size={12} />
          </Pill>
        )}
      />
      {children}
    </div>
  );
}

/** Words that open a menu */
export function MenuWord({ children, className = "", ...rest }: { children: ReactNode; className?: string } & React.ComponentPropsWithoutRef<"button">) {
  return (
    <button type="button" {...rest} className={`press -mx-2 inline-flex min-h-11 max-w-full cursor-pointer items-center gap-1.5 rounded-small px-2 text-left text-label tabular-nums md:min-h-9 ${className}`}>
      <span className="whitespace-nowrap">{children}</span>
      <Icon name="down" size={12} />
    </button>
  );
}
