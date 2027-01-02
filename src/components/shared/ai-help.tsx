"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ask, offered, useAi } from "@/lib/ai/client";
import { newAction } from "@/lib/data/make";
import { findBlock, findCategory } from "@/lib/data/select";
import { quietly, update, useData } from "@/lib/data/store";
import type { Action, Data } from "@/lib/data/types";
import { duration } from "@/lib/dates";
import { soundsLikeTask } from "@/lib/grouping";
import { AiInvite, LINK, useWait } from "./ai";
import { Icon } from "./icon";
import { IconButton } from "@/components/ui/icon-button";

/** A Result, or a project */
export type About = { id: string; categoryId: string; result: string; purpose: string; actions: Action[] };

const inputOf = (data: Data, { categoryId, result, purpose, actions }: About) => {
  const category = findCategory(data, categoryId);
  return { result, purpose, actions: actions.map((one) => one.text).filter((text) => text.trim()).slice(0, 80), about: category && { category: category.name, vision: category.vision, why: category.purpose } };
};
const wordsIn = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
const FAILED = "That didn't work just now. Your own words are just as good.";

/* ---- The Result ---- */

/** One kind question when a Result sounds like something to do. Claude looks too, if it's on. Nothing is said while they write. */
function useRemark(about: About, writing: boolean) {
  const data = useData();
  const { on } = useAi();
  const text = about.result.trim();
  const [start] = useState(text);
  const [read, setRead] = useState<{ text: string; says: string } | null>(null);
  const changed = text !== start && wordsIn(text) > 1;
  const known = read?.text === text;
  useEffect(() => {
    if (!on || writing || !changed || known) return;
    const stop = new AbortController();
    ask("check", inputOf(data, about), { wait: 9_000, signal: stop.signal }).then((answer) => {
      if (stop.signal.aborted) return;
      const says = answer?.kind === "result" ? "" : offered([answer?.question ?? ""], text)[0];
      setRead({ text, says: says ?? ruleFor(text) });
    });
    return () => stop.abort();
    // Only their words decide when it's read again, not every other change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, writing, text, changed, known]);
  if (writing || !text) return "";
  if (known) return read.says;
  return on && changed ? "" : ruleFor(text);
}
const ruleFor = (text: string) => (soundsLikeTask(text) ? "That sounds like something to do. What would it give you?" : "");

/** Under a Result: a question when it's really a task, and a few ways to say it for who asks. Goes on the light. */
export function ResultHelp({ about, writing, short = "", onUse }: { about: About; writing: boolean; /** What to ask when it's only a word or two */ short?: string; onUse: (result: string) => void }) {
  const data = useData();
  const { on } = useAi();
  const key = `task-${about.id}`;
  const quiet = data.seen.includes(key);
  const remark = useRemark(about, writing);
  const says = quiet ? "" : remark || (!writing && short && about.result.trim() && wordsIn(about.result) < 4 ? short : "");
  const enough = Boolean(about.result.trim() || about.actions.length);
  return (
    <div className="text-label">
      {says && (
        <p className="settle mt-1 flex items-start gap-2">
          <span className="py-1.5 text-pretty">{says}</span>
          {remark && <IconButton size="sm" label="Keep it as it is" title="Keep it as it is" icon={<Icon name="close" size={14} />} onClick={() => quietly((draft) => void draft.seen.push(key))} />}
        </p>
      )}
      {on && enough && (!about.result.trim() || says) && <Drafts key={about.result} about={about} wants="result" label="Show me a few ways to say it" onUse={onUse} />}
    </div>
  );
}

/* ---- The why ---- */

/** The sides a why can come from. Claude asks closer to their own words, when it's on. */
const ASK = ["Who is this for?", "What would it give you?", "How would you feel the day you have it?", "What would it cost you if nothing changed?"];
/** With a why this long, they've found it */
const FOUND = 8;

/** Under a Purpose: questions that draw it out, one at a time. Words only for who asks for them. Goes on the light. */
export function WhyHelp({ about, onUse }: { about: About; onUse: (purpose: string) => void }) {
  const data = useData();
  const { on } = useAi();
  const [at, setAt] = useState<number | null>(null);
  const [mine, setMine] = useState<string[]>([]);
  const { during } = useWait();
  if (data.settings.coaching === "off" && !on) return null;
  if (at === null) {
    if (!about.result.trim() || wordsIn(about.purpose) >= FOUND) return null;
    const open = () => {
      setAt(0);
      // The first question is there right away, and the next ones are about them
      if (on) during(async (signal) => ask("why", inputOf(data, about), { signal })).then((answer) => answer && setMine(offered(answer.questions, JSON.stringify(about))));
    };
    return (
      <button type="button" className={`${LINK} text-label`} onClick={open}>
        Help me find it
      </button>
    );
  }
  const all = [ASK[0], ...(mine.length ? mine : ASK.slice(1))];
  return (
    <div className="settle mt-2 border-t border-white/25 pt-3 text-label">
      <p key={all[at % all.length]} aria-live="polite" className="settle text-title text-pretty">
        {all[at % all.length]}
      </p>
      <div className="flex flex-wrap gap-x-5">
        <button type="button" className={LINK} onClick={() => setAt(at + 1)}>
          Ask me something else
        </button>
        <button type="button" className={`${LINK} font-normal!`} onClick={() => setAt(null)}>
          That&apos;s enough
        </button>
      </div>
      {on && (
        <Drafts
          about={about}
          wants="purpose"
          label="Show me a few ways to say it"
          onUse={(text) => {
            onUse(text);
            setAt(null);
          }}
        />
      )}
    </div>
  );
}

/* ---- Words, only when asked ---- */

function Drafts({ about, wants, label, onUse }: { about: About; wants: "result" | "purpose"; label: string; onUse: (text: string) => void }) {
  const data = useData();
  const [drafts, setDrafts] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const { during } = useWait();
  const find = async () => {
    setBusy(true);
    const answer = await during((signal) => ask("draft", { ...inputOf(data, about), wants }, { wait: 30_000, signal }));
    setDrafts(offered(answer?.drafts ?? [], JSON.stringify(about)).slice(0, 3));
    setBusy(false);
  };
  if (!drafts)
    return (
      <button type="button" disabled={busy} className={`${LINK} disabled:cursor-default disabled:no-underline disabled:opacity-80`} onClick={find}>
        {busy ? "Finding a few ways to say it…" : label}
      </button>
    );
  if (!drafts.length) return <p role="status" className="settle py-2 text-pretty">{FAILED}</p>;
  return (
    <div className="settle mt-2" role="group" aria-label="Ideas from Claude">
      <p>Ideas from Claude. Press one to start from it, then make it yours.</p>
      <ul className="mt-1">
        {drafts.map((text) => (
          <li key={text} className="border-t border-white/25 first:border-0">
            <button
              type="button"
              className="press -mx-3 min-h-11 w-[calc(100%+1.5rem)] cursor-pointer rounded-control px-3 py-2.5 text-left text-body font-medium text-pretty wrap-anywhere hover:bg-black/20"
              onClick={() => {
                onUse(text);
                setDrafts(null);
              }}
            >
              {text}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={`${LINK} font-normal!`} onClick={() => setDrafts(null)}>
        None of these
      </button>
    </div>
  );
}

/* ---- The plan ---- */

/** Under a Massive Action Plan: more ways to get there. Each one only joins when it's pressed. */
export function ActionHelp({ about }: { about: About }) {
  const data = useData();
  const { on } = useAi();
  const [ideas, setIdeas] = useState<{ text: string; minutes: number }[] | null>(null);
  const [busy, setBusy] = useState(false);
  const { during } = useWait();
  if (!on) return <AiInvite className="mt-5" />;
  if (!about.result.trim()) return null;
  const find = async () => {
    setBusy(true);
    const answer = await during((signal) => ask("actions", inputOf(data, about), { signal }));
    const texts = offered(answer?.actions.map((one) => one.text) ?? [], JSON.stringify(about));
    setIdeas((answer?.actions ?? []).filter((one) => texts.includes(one.text.trim())).slice(0, 6));
    setBusy(false);
  };
  const add = (idea: { text: string; minutes: number }) => {
    update((draft) => void findBlock(draft, about.id)?.actions.push(newAction(idea.text.trim(), { minutes: Math.min(Math.max(Math.round(idea.minutes), 5), 480) })), "Part of the plan");
    setIdeas((now) => now?.filter((one) => one !== idea) ?? null);
  };
  if (!ideas)
    return (
      <Button className="mt-3! -ml-2.5!" size="sm" variant="ghost" disabled={busy} onClick={find}>
        {busy ? "Looking for more ways…" : "Show me more ways"}
      </Button>
    );
  if (!ideas.length) return null;
  return (
    <div className="settle mt-6" role="group" aria-label="Ideas from Claude">
      <div className="flex items-center justify-between gap-3 text-label text-muted">
        <p>Ideas from Claude. Add the ones you&apos;d really do.</p>
        <IconButton size="sm" label="Close these ideas" title="Close" icon={<Icon name="close" size={14} />} onClick={() => setIdeas(null)} />
      </div>
      <ul>
        {ideas.map((idea) => (
          <li key={idea.text} className="border-b border-line last:border-0">
            <button type="button" aria-label={`Add to the plan: ${idea.text}, ${duration(idea.minutes)}`} onClick={() => add(idea)} className="press -mx-2 flex min-h-12 w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-control px-2 py-2 text-left text-body hover:bg-subtle">
              <Icon name="plus" className="text-muted" />
              <span dir="auto" className="min-w-0 flex-1 text-pretty wrap-anywhere">{idea.text}</span>
              <span className="shrink-0 text-caption text-muted">{duration(idea.minutes)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
